const { useState, useEffect, useRef } = React;

const SESSION_KEY = "jonosheba_session_id";
const LANG_KEY = "jonosheba_lang";

// Bilingual text dictionary (Bangla & English)
const TEXT = {
  bn: {
    navServices: "আমাদের সেবা",
    navSources: "তথ্যসূত্র",
    homeBtn: "হোম",
    newChatBtn: "নতুন চ্যাট",
    heroBadge: "বাংলাদেশ সরকারি সেবা তথ্য সহায়ক",
    heroTitlePrefix: "সরকারি সেবার",
    heroTitleMid: "সকল তথ্য এখন",
    heroTitleEnd: "এক ক্লিকেই",
    heroSubtitle: "পাসপোর্ট, এনআইডি, জন্ম নিবন্ধন বা অন্যান্য সরকারি সেবা—যেকোনো প্রশ্ন করুন সহজ বাংলায় বা ইংরেজিতে।",
    privacyNote: "দয়া করে ব্যক্তিগত NID বা পাসপোর্ট নম্বর লিখবেন না।",
    placeholderHome: "যেমন: জাতীয় পরিচয়পত্র হারিয়ে গেলে বা নষ্ট হলে কী করব?",
    placeholderChat: "আপনার প্রশ্ন লিখুন...",
    sendBtn: "জিজ্ঞাসা করুন",
    quickLabel: "জনপ্রিয় প্রশ্নসমূহ (ক্লিক করে উত্তর দেখুন)",
    catEyebrow: "সেবা ক্যাটাগরি",
    catTitle: "আমাদের সেবা",
    catSubtitle: "যেকোনো ক্যাটাগরিতে ক্লিক করে বিস্তারিত তথ্য জানুন",
    trustTitle: "যাচাইকৃত সরকারি তথ্যের উৎস (Verified Sources)",
    trustDesc: "JonoSheba AI-এর সকল তথ্য বাংলাদেশ জাতীয় তথ্য বাতায়ন (bangladesh.gov.bd), ই-পাসপোর্ট পোর্টাল, নির্বাচন কমিশন এবং সংশ্লিষ্ট সরকারি ওয়েবসাইট থেকে সংগৃহীত।",
    disclaimerFull: "বিশেষ দ্রষ্টব্য (Disclaimer): JonoSheba AI একটি কৃত্রিম বুদ্ধিমত্তা (AI) ভিত্তিক তথ্য সহায়ক প্ল্যাটফর্ম; এটি কোনো সরাসরি সরকারি প্রতিষ্ঠান নয়। ফি ও প্রক্রিয়া পরিবর্তন হতে পারে—চূড়ান্ত আবেদন ও ফি পরিশোধের জন্য সর্বদা সংশ্লিষ্ট সরকারি ওয়েবসাইটে যাচাই করুন।",
    disclaimerShort: "ফি ও প্রক্রিয়া পরিবর্তন হতে পারে। চূড়ান্ত তথ্যের জন্য সরকারি ওয়েবসাইটে যাচাই করুন।",
    footerTagline: "নাগরিক সেবায় প্রযুক্তির ছোঁয়া",
    youLabel: "আপনি",
    sourceLabel: "সরকারি তথ্যসূত্র:",
    loadingText: "উত্তর খুঁজছি...",
    errorText: "আবার চেষ্টা করুন।",
  },
  en: {
    navServices: "Services",
    navSources: "Sources",
    homeBtn: "Home",
    newChatBtn: "New Chat",
    heroBadge: "Bangladesh Government Service AI Assistant",
    heroTitlePrefix: "Government Service",
    heroTitleMid: "All Info Now",
    heroTitleEnd: "In One Click",
    heroSubtitle: "Passport, NID, Birth Registration, or other citizen services—ask anything in Bangla or English.",
    privacyNote: "Please do not enter personal NID or passport numbers.",
    placeholderHome: "e.g., What should I do if my NID card is lost or damaged?",
    placeholderChat: "Type your question...",
    sendBtn: "Ask AI",
    quickLabel: "Popular Questions (Click to ask)",
    catEyebrow: "Service Categories",
    catTitle: "Our Services",
    catSubtitle: "Click on any category to ask about that service",
    trustTitle: "Verified Government Sources",
    trustDesc: "All information on JonoSheba AI is collected from official portals such as Bangladesh Election Commission (nidw.gov.bd), BDRIS, and e-Passport.",
    disclaimerFull: "Disclaimer: JonoSheba AI is an AI-based information assistant and not an official government entity. Fees and processes may change—always confirm on official government portals.",
    disclaimerShort: "Fees and processes may change. Always confirm on official government portals.",
    footerTagline: "Empowering Citizens with AI",
    youLabel: "You",
    sourceLabel: "Official Source:",
    loadingText: "Thinking...",
    errorText: "Please try again.",
  },
};

const QUICK_CHIPS = [
  {
    icon: "🪪",
    labelBn: "এনআইডি সংশোধন ও হারানো কার্ড",
    labelEn: "NID Correction & Lost Card",
    queryBn: "জাতীয় পরিচয়পত্র হারিয়ে গেলে বা সংশোধন করতে কী করব?",
    queryEn: "What should I do if my NID card is lost or needs correction?",
  },
  {
    icon: "📝",
    labelBn: "নতুন এনআইডি নিবন্ধন",
    labelEn: "New NID Registration",
    queryBn: "নতুন ভোটার বা এনআইডি নিবন্ধনের জন্য কোথায় ও কীভাবে আবেদন করব?",
    queryEn: "How do I register for a new NID / voter card?",
  },
  {
    icon: "💳",
    labelBn: "স্মার্ট কার্ড ও ফি হিসাব",
    labelEn: "Smart Card & Fees",
    queryBn: "স্মার্ট কার্ডের স্ট্যাটাস বা ফি হিসাব কোথায় দেখব?",
    queryEn: "Where can I check Smart Card status or NID fees?",
  },
];

const SERVICES = [
  {
    titleBn: "পাসপোর্ট ও ভিসা",
    titleEn: "Passport & Visa",
    descBn: "নতুন ই-পাসপোর্ট আবেদন, নবায়ন, ফি তালিকা এবং পুলিশ ভেরিফিকেশন তথ্য।",
    descEn: "New e-Passport application, renewal, fee structure, and police verification details.",
    queryBn: "নতুন ই-পাসপোর্ট করতে কী কী কাগজপত্র ও ফি লাগে?",
    queryEn: "What documents and fees are required for a new e-Passport?",
  },
  {
    titleBn: "জাতীয় পরিচয়পত্র (NID)",
    titleEn: "National ID (NID)",
    descBn: "নতুন ভোটার নিবন্ধন, এনআইডি কার্ড সংশোধন, হারানো কার্ড উত্তোলন ও স্মার্ট কার্ড।",
    descEn: "New voter registration, NID correction, lost card reissue, and Smart Card status.",
    queryBn: "জাতীয় পরিচয়পত্র (NID) সংশোধন ও হারানো কার্ড উত্তোলনের নিয়ম কী?",
    queryEn: "How do I correct or reissue a lost National ID (NID) card?",
  },
  {
    titleBn: "ভূমি ও নামজারি সেবা",
    titleEn: "Land & Mutation",
    descBn: "ই-নামজারি আবেদন, খতিয়ান/পর্চা যাচাই এবং অনলাইনে ভূমি উন্নয়ন কর পরিশোধ।",
    descEn: "e-Mutation application, Khatian/Porcha verification, and online land development tax.",
    queryBn: "অনলাইনে ই-নামজারি (e-Mutation) আবেদন কীভাবে করব?",
    queryEn: "How to apply for online land e-Mutation?",
  },
  {
    titleBn: "জন্ম ও মৃত্যু নিবন্ধন",
    titleEn: "Birth & Death Registration",
    descBn: "অনলাইনে নতুন জন্ম নিবন্ধন আবেদন, তথ্য সংশোধন ও সনদ যাচাই প্রক্রিয়া।",
    descEn: "Online birth registration application, correction, and certificate verification.",
    queryBn: "অনলাইনে জন্ম নিবন্ধন আবেদন ও সংশোধন প্রক্রিয়া কী?",
    queryEn: "How to apply for or correct a Birth Registration certificate online?",
  },
  {
    titleBn: "আয়কর ও ভ্যাট (e-TIN)",
    titleEn: "Income Tax & VAT (e-TIN)",
    descBn: "ই-টিন সার্টিফিকেট তৈরি, অনলাইন আয়কর রিটার্ন (e-Return) দাখিলের নিয়মাবলি।",
    descEn: "e-TIN certificate generation and online income tax return (e-Return) guidelines.",
    queryBn: "অনলাইনে ই-টিন (e-TIN) ও আয়কর রিটার্ন জমা দেওয়ার নিয়ম কী?",
    queryEn: "How to register for e-TIN and submit online tax return?",
  },
  {
    titleBn: "পুলিশ ক্লিয়ারেন্স ও জিডি",
    titleEn: "Police Clearance & GD",
    descBn: "অনলাইন পুলিশ ক্লিয়ারেন্স সার্টিফিকেট আবেদন, চালান ফি এবং অনলাইন জিডি।",
    descEn: "Online police clearance certificate application, challan fees, and online GD.",
    queryBn: "অনলাইনে পুলিশ ক্লিয়ারেন্স সার্টিফিকেট আবেদন করার উপায় কী?",
    queryEn: "How to apply for Police Clearance Certificate online?",
  },
];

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

function getInitialLang() {
  try {
    return localStorage.getItem(LANG_KEY) === "en" ? "en" : "bn";
  } catch (err) {
    return "bn";
  }
}

// Top Header Component
function Header({ page, lang, onChangeLang, onGoHome, onNewChat }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = TEXT[lang];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between relative">
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            onGoHome();
          }}
          className="flex items-start gap-1.5 focus:outline-none cursor-pointer"
        >
          <span className="font-['Space_Grotesk',sans-serif] text-2xl sm:text-[28px] leading-none tracking-[-0.04em]">
            <span className="font-bold text-bdgreen">Jono</span>
            <span className="font-medium text-bdred">Sheba</span>
          </span>
          <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] leading-none bg-bdgreen/15 text-bdgreen border border-bdgreen/30 backdrop-blur-sm rounded">
            AI
          </span>
        </button>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            {page === "home" ? (
              <>
                <a
                  href="#categories"
                  className="text-sm font-medium text-slate-600 hover:text-bdgreen transition-colors"
                >
                  {t.navServices}
                </a>
                <a
                  href="#trust-section"
                  className="text-sm font-medium text-slate-600 hover:text-bdgreen transition-colors"
                >
                  {t.navSources}
                </a>
              </>
            ) : (
              <button
                type="button"
                onClick={onGoHome}
                className="text-sm font-medium text-slate-600 hover:text-bdgreen transition-colors cursor-pointer"
              >
                {t.homeBtn}
              </button>
            )}

            <button
              type="button"
              onClick={onNewChat}
              className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 text-bdgreen hover:bg-bdgreen-tint transition-colors cursor-pointer"
            >
              {t.newChatBtn}
            </button>
          </div>

          {/* Language Switch (Always visible, outside 3-dot menu) */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => onChangeLang("bn")}
              className={`px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                lang === "bn" ? "bg-bdgreen text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => onChangeLang("en")}
              className={`px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                lang === "en" ? "bg-bdgreen text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              English
            </button>
          </div>

          {/* Mobile 3-dot Menu Button */}
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xl font-bold leading-none cursor-pointer"
          >
            ⋮
          </button>
        </div>

        {/* Mobile 3-dot Dropdown Menu */}
        {menuOpen && (
          <div className="md:hidden absolute right-4 top-16 mt-1 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-2 z-50 flex flex-col">
            {page === "home" ? (
              <>
                <a
                  href="#categories"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-bdgreen-tint hover:text-bdgreen"
                >
                  {t.navServices}
                </a>
                <a
                  href="#trust-section"
                  onClick={() => setMenuOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-bdgreen-tint hover:text-bdgreen"
                >
                  {t.navSources}
                </a>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onGoHome();
                }}
                className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-bdgreen-tint hover:text-bdgreen cursor-pointer"
              >
                {t.homeBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNewChat();
              }}
              className="text-left px-4 py-2.5 text-sm font-semibold text-bdgreen hover:bg-bdgreen-tint border-t border-slate-100 cursor-pointer"
            >
              {t.newChatBtn}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

// Home / Landing Page Component
function HomePage({ lang, onStartChat }) {
  const [inputText, setInputText] = useState("");
  const t = TEXT[lang];

  function handleSubmit(e) {
    e.preventDefault();
    if (!inputText.trim()) return;
    onStartChat(inputText);
    setInputText("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <main className="flex-grow">
      {/* Hero & Prompt Box */}
      <section className="pt-10 pb-8 sm:pt-14 sm:pb-12 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-bdgreen-tint border border-bdgreen/20 text-bdgreen text-xs sm:text-sm font-medium mb-5">
            <span className="w-2 h-2 rounded-full bg-bdred"></span>
            <span>{t.heroBadge}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 leading-tight mb-3">
            {lang === "en" && "All "}
            <span className="text-bdred">{t.heroTitlePrefix}</span>{" "}
            {t.heroTitleMid}{" "}
            <span className="text-bdgreen">{t.heroTitleEnd}</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto mb-2 leading-relaxed">
            {t.heroSubtitle}
          </p>
          <p className="text-xs sm:text-sm text-slate-500 mb-7">{t.privacyNote}</p>

          <div className="bg-white rounded-2xl border-2 border-bdgreen shadow-lg shadow-bdgreen/5 focus-within:shadow-xl focus-within:shadow-bdgreen/10 transition-all p-2.5 sm:p-3 text-left">
            <form onSubmit={handleSubmit} className="flex flex-col gap-2">
              <textarea
                rows="2"
                maxLength={1000}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full resize-none border-0 bg-transparent px-2.5 py-1.5 text-slate-800 placeholder-slate-400 text-base sm:text-lg focus:outline-none focus:ring-0"
                placeholder={t.placeholderHome}
              />

              <div className="flex items-center justify-end pt-2 border-t border-slate-100 px-1">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-bdgreen hover:bg-bdgreen-dark text-white font-semibold text-sm sm:text-base flex items-center gap-2 transition-all cursor-pointer"
                >
                  <span>{t.sendBtn}</span>
                  <span>→</span>
                </button>
              </div>
            </form>
          </div>

          {/* Quick Chips */}
          <div className="mt-5">
            <p className="text-xs font-medium text-slate-400 mb-2.5 uppercase tracking-wider">
              {t.quickLabel}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {QUICK_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onStartChat(lang === "bn" ? chip.queryBn : chip.queryEn)}
                  className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-bdgreen hover:bg-bdgreen-light/60 text-slate-700 hover:text-bdgreen text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{chip.icon}</span>
                  <span>{lang === "bn" ? chip.labelBn : chip.labelEn}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Service Categories Grid (আমাদের সেবা) */}
      <section id="categories" className="py-10 sm:py-14 px-4 sm:px-6 bg-slate-50/70 border-y border-slate-100">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-bdred"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-bdgreen">
                  {t.catEyebrow}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.catTitle}</h2>
            </div>
            <p className="text-sm text-slate-500">{t.catSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {SERVICES.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onStartChat(lang === "bn" ? item.queryBn : item.queryEn)}
                className="text-left group bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-bdgreen hover:shadow-md transition-all cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-bdgreen-tint group-hover:bg-bdgreen text-bdgreen group-hover:text-white flex items-center justify-center shrink-0 font-bold text-sm transition-colors relative">
                  0{idx + 1}
                  <span className="w-2.5 h-2.5 rounded-full bg-bdred absolute -top-1 -right-1 border-2 border-white"></span>
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-800 group-hover:text-bdgreen transition-colors">
                    {lang === "bn" ? item.titleBn : item.titleEn}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                    {lang === "bn" ? item.descBn : item.descEn}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Sources Section */}
      <section id="trust-section" className="py-10 px-4 sm:px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-2xl border border-bdgreen/25 bg-bdgreen-tint/60 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-bdgreen font-bold text-base sm:text-lg">{t.trustTitle}</div>
              <p className="text-sm text-slate-600 leading-relaxed">{t.trustDesc}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <span className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">
                services.nidw.gov.bd
              </span>
              <span className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">
                bdris.gov.bd
              </span>
              <span className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">
                epassport.gov.bd
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-5">
          <div className="p-3.5 rounded-xl bg-bdred-light/50 border border-bdred/20">
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{t.disclaimerFull}</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <span className="font-bold text-bdgreen">JonoSheba AI</span>
              <span>•</span>
              <span>{t.footerTagline}</span>
            </div>
            <div>&copy; ২০২৬ JonoSheba AI. সর্বস্বত্ব সংরক্ষিত।</div>
          </div>
        </div>
      </footer>
    </main>
  );
}

// Safely render **bold** and * bullets as React elements (no innerHTML / XSS safe)
function renderFormattedText(text) {
  return text.split("\n").map((line, lineIdx) => {
    const cleanLine = line.replace(/^\*\s+/, "• ");
    const parts = cleanLine.split(/(\*\*[^*]+\*\*)/g);

    return (
      <div key={lineIdx} className={cleanLine.trim() === "" ? "h-2" : ""}>
        {parts.map((part, partIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return <strong key={partIdx}>{part.slice(2, -2)}</strong>;
          }
          return <span key={partIdx}>{part}</span>;
        })}
      </div>
    );
  });
}

// Dedicated Chat Page Component
function ChatPage({ lang, messages, isLoading, onSendMessage }) {
  const [inputText, setInputText] = useState("");
  const bottomRef = useRef(null);
  const t = TEXT[lang];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <main className="flex-grow w-full max-w-3xl mx-auto px-4 pt-5 pb-40">
      <p className="text-xs sm:text-sm text-slate-500 mb-4">{t.privacyNote}</p>

      <div className="flex flex-col gap-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={
              msg.role === "user"
                ? "self-end max-w-[85%] px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-sm sm:text-base chat-answer-text"
                : msg.isError
                ? "self-start max-w-[88%] px-4 py-3 rounded-xl bg-white border border-bdred text-bdred-dark text-sm sm:text-base font-medium chat-answer-text"
                : "self-start max-w-[88%] px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm sm:text-base"
            }
          >
            <div className="chat-answer-text">
              {msg.role === "bot" ? renderFormattedText(msg.text) : msg.text}
            </div>

            {msg.sources && msg.sources.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-500">{t.sourceLabel}</span>
                {msg.sources.map((url, sIdx) => (
                  <a
                    key={sIdx}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-medium text-bdgreen underline break-all"
                  >
                    {url}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="self-start max-w-[88%] px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-500 text-sm sm:text-base">
            {t.loadingText}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Fixed Bottom Composer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 z-40">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <form onSubmit={handleSubmit} className="flex gap-2 items-end">
            <textarea
              rows="1"
              maxLength={1000}
              disabled={isLoading}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 min-h-[44px] max-h-32 px-3 py-2.5 text-base text-slate-800 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-bdgreen resize-none disabled:opacity-60"
              placeholder={t.placeholderChat}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-bdgreen hover:bg-bdgreen-dark text-white font-semibold text-sm sm:text-base flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{t.sendBtn}</span>
              <span>→</span>
            </button>
          </form>
          <p className="mt-2 text-xs text-slate-500">{t.disclaimerShort}</p>
        </div>
      </footer>
    </main>
  );
}

// Main App Component
function App() {
  const [page, setPage] = useState("home");
  const [lang, setLang] = useState(getInitialLang);
  const [sessionId, setSessionId] = useState(getOrCreateSessionId);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  function handleChangeLang(newLang) {
    setLang(newLang);
    try {
      localStorage.setItem(LANG_KEY, newLang);
    } catch (err) {
      // Ignore storage errors
    }
  }

  async function sendMessage(text) {
    const cleanText = text.trim();
    if (!cleanText) return;

    // Add user message and switch to chat page
    setMessages((prev) => [...prev, { role: "user", text: cleanText }]);
    setPage("chat");
    setIsLoading(true);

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
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.answer, sources: data.sources || [] },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: TEXT[lang].errorText, isError: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleNewChat() {
    const newId = crypto.randomUUID();
    setSessionId(newId);
    try {
      localStorage.setItem(SESSION_KEY, newId);
    } catch (err) {
      // Ignore storage errors
    }
    setMessages([]);
    setPage("chat");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        page={page}
        lang={lang}
        onChangeLang={handleChangeLang}
        onGoHome={() => setPage("home")}
        onNewChat={handleNewChat}
      />

      {page === "home" ? (
        <HomePage lang={lang} onStartChat={sendMessage} />
      ) : (
        <ChatPage
          lang={lang}
          messages={messages}
          isLoading={isLoading}
          onSendMessage={sendMessage}
        />
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
