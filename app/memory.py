from langchain_core.messages import AIMessage, BaseMessage, HumanMessage

# Store chat history in memory: session_id -> list of messages
# Note: Resets when the server restarts (Phase 1 MVP)
_chat_sessions: dict[str, list[BaseMessage]] = {}

# Keep last 6 turns (6 user + 6 bot = 12 messages)
MAX_MESSAGES = 12


def get_history(session_id: str) -> list[BaseMessage]:
    """Return the saved chat messages for a session."""
    return _chat_sessions.get(session_id, [])


def add_turn(session_id: str, user_message: str, bot_answer: str) -> None:
    """Save one user + bot turn and keep only the last 6 turns."""
    history = _chat_sessions.get(session_id, [])
    history.append(HumanMessage(content=user_message))
    history.append(AIMessage(content=bot_answer))

    # Keep only the latest 12 messages
    _chat_sessions[session_id] = history[-MAX_MESSAGES:]
