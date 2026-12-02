const SESSION_KEY = "jonosheba_session_id";

const messagesEl = document.getElementById("messages");
const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const newChatBtn = document.getElementById("new-chat-btn");
const topicBtns = document.querySelectorAll(".topic-btn");

function getOrCreateSessionId() {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id || id.length < 8) {
      id = crypto.randomUUID();
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch (err) {
    return crypto.randomUUID();
  }
}

let sessionId = getOrCreateSessionId();

function appendMessage(role, text, sources = [], isError = false) {
  const bubble = document.createElement("div");
  bubble.className = `msg ${role === "user" ? "msg-user" : "msg-bot"}`;
  if (isError) {
    bubble.classList.add("msg-error");
  }

  // Always use textContent (never innerHTML) to prevent XSS
  const textNode = document.createElement("div");
  textNode.textContent = text;
  bubble.appendChild(textNode);

  if (sources && sources.length > 0) {
    const sourcesWrap = document.createElement("div");
    sourcesWrap.className = "sources-list";

    sources.forEach((url) => {
      const link = document.createElement("a");
      link.className = "source-link";
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = url;
      sourcesWrap.appendChild(link);
    });

    bubble.appendChild(sourcesWrap);
  }

  messagesEl.appendChild(bubble);
  bubble.scrollIntoView({ behavior: "auto", block: "end" });
  return bubble;
}

function setLoading(isLoading) {
  messageInput.disabled = isLoading;
  sendBtn.disabled = isLoading;
}

async function sendMessage(text) {
  const cleanText = text.trim();
  if (!cleanText) return;

  appendMessage("user", cleanText);
  messageInput.value = "";
  setLoading(true);

  const loadingBubble = appendMessage("bot", "Likhchi...");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        message: cleanText,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    loadingBubble.remove();
    appendMessage("bot", data.answer, data.sources || []);
  } catch (err) {
    loadingBubble.remove();
    appendMessage("bot", "Abar chesta korun.", [], true);
  } finally {
    setLoading(false);
    messageInput.focus();
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage(messageInput.value);
});

// Enter sends message, Shift+Enter adds a new line
messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(messageInput.value);
  }
});

// Topic buttons fill a sample question into the input box
topicBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    messageInput.value = btn.dataset.sample || "";
    messageInput.focus();
  });
});

// Start a fresh session
newChatBtn.addEventListener("click", () => {
  sessionId = crypto.randomUUID();
  try {
    localStorage.setItem(SESSION_KEY, sessionId);
  } catch (err) {
    // Ignore storage errors
  }
  messagesEl.textContent = "";
  messageInput.value = "";
  messageInput.focus();
});
