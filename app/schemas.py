from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Response model for the health check endpoint."""

    status: str


class ChatRequest(BaseModel):
    """Request body for sending a chat message."""

    session_id: str = Field(..., min_length=8, max_length=64)
    message: str = Field(..., min_length=1, max_length=1000)


class ChatResponse(BaseModel):
    """Response body containing the bot answer and source URLs."""

    answer: str
    sources: list[str]

