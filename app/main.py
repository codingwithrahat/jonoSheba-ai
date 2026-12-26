from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings

from app.config import settings
from app.ingest import run_ingest
from app.memory import add_turn, get_history
from app.rag import ask_question
from app.schemas import ChatRequest, ChatResponse, HealthResponse

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Ensure ChromaDB is populated on startup (needed on hosts like Azure)."""
    try:
        embeddings = GoogleGenerativeAIEmbeddings(model=settings.EMBEDDING_MODEL)
        vectorstore = Chroma(
            embedding_function=embeddings,
            persist_directory=str(BASE_DIR / settings.CHROMA_DIR),
            collection_name="jonosheba",
        )
        if vectorstore._collection.count() == 0:
            print("ChromaDB is empty — running ingest on startup...")
            run_ingest()
    except Exception as e:
        print("Startup Chroma check failed:", type(e).__name__, str(e))
    yield


app = FastAPI(
    title="JonoSheba AI",
    description="Official Bangladesh government service guide (NID, Birth Certificate, Passport, Police Clearance)",
    version="0.1.0",
    lifespan=lifespan,
)


@app.get("/health", response_model=HealthResponse)
def health_check():
    """Simple health check endpoint for local testing, Render, and Azure."""
    return HealthResponse(status="ok")


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    """Answer a user question using RAG + session chat history."""
    try:
        history = get_history(request.session_id)
        answer, sources = ask_question(request.message, history)
        add_turn(request.session_id, request.message, answer)
        return ChatResponse(answer=answer, sources=sources)
    except Exception as e:
        print("Chat error:", type(e).__name__, str(e))
        raise HTTPException(
            status_code=502,
            detail="Abar chesta korun. Provider error.",
        )


# Serve frontend/ as static files at "/" (must come after API routes)
if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
