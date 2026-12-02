from fastapi import FastAPI

from app.schemas import HealthResponse

app = FastAPI(
    title="JonoSheba AI",
    description="Official Bangladesh government service guide (NID, Birth Certificate, Passport)",
    version="0.1.0",
)


@app.get("/health", response_model=HealthResponse)
def health_check():
    """Simple health check endpoint for local testing and Render."""
    return HealthResponse(status="ok")

