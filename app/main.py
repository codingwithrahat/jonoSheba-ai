from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles

from app.memory import add_turn, get_history
from app.rag import ask_question
from app.schemas import ChatRequest, ChatResponse, HealthResponse

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title="JonoSheba AI",
    description="Official Bangladesh government service guide (NID, Birth Certificate, Passport)",
    version="0.1.0",
)


@app.get("/health", response_model=HealthResponse)
def health_check():
    """Simple health check endpoint for local testing and Render."""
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
