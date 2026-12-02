lucide.createIcons();

const SESSION_KEY = "jonosheba_session_id";
const PENDING_QUERY_KEY = "jonosheba_pending_query";
const LANG_KEY = "jonosheba_lang";

const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const newChatBtn = document.getElementById("new-chat-btn");
const messagesEl = document.getElementById("messages");
const btnBn = document.getElementById("btn-bn");
const btnEn = document.getElementById("btn-en");

const i18n = {
  bn: {
    homeBtn: "হোম",
    newChatBtn: "নতুন চ্যাট",
    privacyNote: "দয়া করে ব্যক্তিগত NID বা পাসপোর্ট নম্বর লিখবেন না।",
    placeholder: "আপনার প্রশ্ন লিখুন...",
    sendBtn: "জিজ্ঞাসা করুন",
    disclaimerText: "ফি ও প্রক্রিয়া পরিবর্তন হতে পারে। চূড়ান্ত তথ্যের জন্য সরকারি ওয়েবসাইটে যাচাই করুন।",
  },
  en: {
    homeBtn: "Home",
    newChatBtn: "New Chat",
    privacyNote: "Please do not enter personal NID or passport numbers.",
    placeholder: "Type your question...",
    sendBtn: "Ask AI",
    disclaimerText: "Fees and processes may change. Always confirm on official government portals.",
  },
};

function getInitialLang() {
  try {
    return localStorage.getItem(LANG_KEY) === "en" ? "en" : "bn";
  } catch (err) {
    return "bn";
  }
}

let currentLang = getInitialLang();

function setLanguage(lang) {
  currentLang = lang;
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch (err) {
    // Ignore storage errors
  }

  if (lang === "bn") {
    btnBn.className = "px-2.5 py-1 text-xs font-semibold rounded-lg bg-bdgreen text-white transition-all cursor-pointer";
    btnEn.className = "px-2.5 py-1 text-xs font-semibold rounded-lg text-slate-600 hover:text-slate-900 transition-all cursor-pointer";
  } else {
    btnEn.className = "px-2.5 py-1 text-xs font-semibold rounded-lg bg-bdgreen text-white transition-all cursor-pointer";
    btnBn.className = "px-2.5 py-1 text-xs font-semibold rounded-lg text-slate-600 hover:text-slate-900 transition-all cursor-pointer";
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (i18n[lang][key]) {
      el.textContent = i18n[lang][key];
    }
  });

  messageInput.placeholder = i18n[lang].placeholder;
}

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

  if (role === "user") {
    bubble.className = "self-end max-w-[85%] px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-sm sm:text-base text-left chat-answer-text";
  } else if (isError) {
    bubble.className = "self-start max-w-[88%] px-4 py-3 rounded-xl bg-white border border-bdred text-bdred-dark text-sm sm:text-base text-left font-medium chat-answer-text";
  } else {
    bubble.className = "self-start max-w-[88%] px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm sm:text-base text-left";
  }

  // Use textContent (never innerHTML) to prevent XSS
  const textNode = document.createElement("div");
  textNode.className = "chat-answer-text";
  textNode.textContent = text;
  bubble.appendChild(textNode);

  if (sources && sources.length > 0) {
    const srcWrap = document.createElement("div");
    srcWrap.className = "mt-3 pt-2.5 border-t border-slate-100 flex flex-col gap-1";

    const label = document.createElement("span");
    label.className = "text-xs font-semibold text-slate-500";
    label.textContent = currentLang === "bn" ? "সরকারি তথ্যসূত্র:" : "Official Source:";
    srcWrap.appendChild(label);

    sources.forEach((url) => {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "text-xs sm:text-sm font-medium text-bdgreen underline break-all";
      link.textContent = url;
      srcWrap.appendChild(link);
    });

    bubble.appendChild(srcWrap);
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

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(messageInput.value);
  }
});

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

btnBn.addEventListener("click", () => setLanguage("bn"));
btnEn.addEventListener("click", () => setLanguage("en"));

setLanguage(currentLang);

// Auto-send pending query forwarded from landing page
function consumePendingQuery() {
  let pending = "";
  try {
    pending = sessionStorage.getItem(PENDING_QUERY_KEY) || "";
    sessionStorage.removeItem(PENDING_QUERY_KEY);
  } catch (err) {
    pending = "";
  }

  if (!pending) {
    const params = new URLSearchParams(window.location.search);
    pending = params.get("q") || "";
    if (pending) {
      window.history.replaceState({}, "", "/chat.html");
    }
  }

  if (pending.trim()) {
    sendMessage(pending);
  } else {
    messageInput.focus();
  }
}

consumePendingQuery();
