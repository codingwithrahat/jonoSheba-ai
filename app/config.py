import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY")
    CHAT_MODEL_1: str = os.getenv("CHAT_MODEL_1")
    CHAT_MODEL_2: str = os.getenv("CHAT_MODEL_2")
    EMBEDDING_MODEL: str = os.getenv("EMBEDDING_MODEL")
    CHROMA_DIR: str = os.getenv("CHROMA_DIR")


settings = Settings()

