from datetime import date
from pathlib import Path
from langchain_community.document_loaders import WebBaseLoader

# Project root folder (works regardless of where you run the script from)
BASE_DIR = Path(__file__).resolve().parent.parent

# Official NID FAQ URL
url = "https://services.nidw.gov.bd/nid-pub/faq"

# Load web page using WebBaseLoader
loader = WebBaseLoader(url)
docs = loader.load()

# Clean extra empty lines from the loaded text
lines = [line.strip() for line in docs[0].page_content.splitlines() if line.strip()]
clean_text = "\n".join(lines)

# Save to data/nid/ folder
output_dir = BASE_DIR / "data" / "nid"
output_dir.mkdir(parents=True, exist_ok=True)
file_path = output_dir / "nid_faq_bn.txt"

with open(file_path, "w", encoding="utf-8") as f:
    f.write(f"source_url: {url}\n")
    f.write(f"fetched_at: {date.today().isoformat()}\n")
    f.write("service: nid\n\n")
    f.write(clean_text + "\n")

print("Saved:", file_path)
print("Total lines:", len(lines))
