import hashlib
import json
import time
from pathlib import Path
from langchain_chroma import Chroma
from langchain_community.document_loaders import JSONLoader, PyPDFLoader, TextLoader
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import settings

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
SOURCES_FILE = DATA_DIR / "sources.json"


def extract_link_metadata(record: dict, metadata: dict) -> dict:
    metadata["service"] = record.get("service", "")
    metadata["source_url"] = record.get("url", "")
    metadata["case"] = record.get("case", "")
    return metadata


def run_ingest() -> int:
    """Load all data files, split into chunks, and save into ChromaDB."""
    # 1. Load metadata from sources.json (service, source_url, fetched_at)
    sources_meta = {}
    if SOURCES_FILE.exists():
        with open(SOURCES_FILE, "r", encoding="utf-8") as f:
            sources_meta = json.load(f)

    # 2. Load all .txt and .pdf files from data/
    documents = []

    for file_path in sorted(DATA_DIR.rglob("*.txt")):
        loader = TextLoader(str(file_path), encoding="utf-8")
        docs = loader.load()

        rel_path = file_path.relative_to(DATA_DIR).as_posix()
        meta = sources_meta.get(rel_path, {})

        for doc in docs:
            doc.metadata["service"] = meta.get("service", file_path.parent.name)
            doc.metadata["source_url"] = meta.get("source_url", "")
            doc.metadata["fetched_at"] = meta.get("fetched_at", "")
            documents.append(doc)

    for file_path in sorted(DATA_DIR.rglob("*.pdf")):
        loader = PyPDFLoader(str(file_path))
        docs = loader.load()

        rel_path = file_path.relative_to(DATA_DIR).as_posix()
        meta = sources_meta.get(rel_path, {})

        for doc in docs:
            doc.metadata["service"] = meta.get("service", file_path.parent.name)
            doc.metadata["source_url"] = meta.get("source_url", "")
            doc.metadata["fetched_at"] = meta.get("fetched_at", "")
            documents.append(doc)

    # 3. Split .txt and .pdf documents into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=100,
    )
    chunks = splitter.split_documents(documents)

    # 4. Load *_links.json using JSONLoader (without splitting)
    link_docs = []
    for file_path in sorted(DATA_DIR.rglob("*_links.json")):
        loader = JSONLoader(
            file_path=str(file_path),
            jq_schema=".[]",
            text_content=False,
            metadata_func=extract_link_metadata,
        )
        link_docs.extend(loader.load())

    all_chunks = chunks + link_docs

    # 5. Create stable content-hash IDs so re-running does not create duplicates
    ids = []
    unique_chunks = []
    seen_ids = set()

    for doc in all_chunks:
        doc_id = hashlib.sha256(doc.page_content.encode("utf-8")).hexdigest()[:16]
        if doc_id not in seen_ids:
            seen_ids.add(doc_id)
            ids.append(doc_id)
            unique_chunks.append(doc)

    # 6. Embed and save to Chroma vector store
    vectorstore = Chroma(
        embedding_function=GoogleGenerativeAIEmbeddings(
            model=settings.EMBEDDING_MODEL
        ),
        persist_directory=str(BASE_DIR / settings.CHROMA_DIR),
        collection_name="jonosheba",
    )

    vectorstore.reset_collection()

    # Add chunks in small batches to stay within Gemini Free Tier (30k tokens/min)
    batch_size = 25
    for start in range(0, len(unique_chunks), batch_size):
        batch_docs = unique_chunks[start : start + batch_size]
        batch_ids = ids[start : start + batch_size]

        try:
            vectorstore.add_documents(documents=batch_docs, ids=batch_ids)
        except Exception as e:
            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                print("Rate limit hit, waiting 50 seconds...")
                time.sleep(50)
                vectorstore.add_documents(documents=batch_docs, ids=batch_ids)
            else:
                raise

        print(f"Saved batch {start // batch_size + 1} ({min(start + batch_size, len(unique_chunks))}/{len(unique_chunks)})")
        if start + batch_size < len(unique_chunks):
            time.sleep(20)

    cnt = vectorstore._collection.count()
    print(f"Number of documents in the vector store: {cnt}")
    return cnt


if __name__ == "__main__":
    run_ingest()
