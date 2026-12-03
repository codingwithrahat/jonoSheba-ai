lucide.createIcons();

const PENDING_QUERY_KEY = "jonosheba_pending_query";
const LANG_KEY = "jonosheba_lang";

const chatForm = document.getElementById("chat-form");
const promptInput = document.getElementById("prompt-input");
const newChatBtn = document.getElementById("new-chat-btn");
const brandReset = document.getElementById("brand-reset");
const btnBn = document.getElementById("btn-bn");
const btnEn = document.getElementById("btn-en");

const i18n = {
  bn: {
    navServices: "আমাদের সেবা",
    navSources: "তথ্যসূত্র",
    newChatBtn: "নতুন চ্যাট",
    heroBadge: "বাংলাদেশ সরকারি সেবা তথ্য সহায়ক",
    heroTitle: '<span class="text-bdred">সরকারি সেবার</span> সকল তথ্য এখন <span class="text-bdgreen">এক ক্লিকেই</span>',
    heroSubtitle: "পাসপোর্ট, এনআইডি, জন্ম নিবন্ধন বা অন্যান্য সরকারি সেবা—যেকোনো প্রশ্ন করুন সহজ বাংলায় বা ইংরেজিতে।",
    privacyNote: "দয়া করে ব্যক্তিগত NID বা পাসপোর্ট নম্বর লিখবেন না।",
    placeholder: "যেমন: জাতীয় পরিচয়পত্র হারিয়ে গেলে বা নষ্ট হলে কী করব?",
    sendBtn: "জিজ্ঞাসা করুন",
    quickPromptLabel: "জনপ্রিয় প্রশ্নসমূহ (ক্লিক করে উত্তর দেখুন)",
    chip1: "এনআইডি সংশোধন ও হারানো কার্ড",
    chip2: "নতুন এনআইডি নিবন্ধন",
    chip3: "স্মার্ট কার্ড ও ফি হিসাব",
    catEyebrow: "সেবা ক্যাটাগরি",
    catTitle: "আমাদের সেবা",
    catSubtitle: "যেকোনো ক্যাটাগরিতে ক্লিক করে বিস্তারিত তথ্য জানুন",
    card1Title: "পাসপোর্ট ও ভিসা",
    card1Desc: "নতুন ই-পাসপোর্ট আবেদন, নবায়ন, ফি তালিকা এবং পুলিশ ভেরিফিকেশন তথ্য।",
    card2Title: "জাতীয় পরিচয়পত্র (NID)",
    card2Desc: "নতুন ভোটার নিবন্ধন, এনআইডি কার্ড সংশোধন, হারানো কার্ড উত্তোলন ও স্মার্ট কার্ড।",
    card3Title: "ভূমি ও নামজারি সেবা",
    card3Desc: "ই-নামজারি আবেদন, খতিয়ান/পর্চা যাচাই এবং অনলাইনে ভূমি উন্নয়ন কর পরিশোধ।",
    card4Title: "জন্ম ও মৃত্যু নিবন্ধন",
    card4Desc: "অনলাইনে নতুন জন্ম নিবন্ধন আবেদন, তথ্য সংশোধন ও সনদ যাচাই প্রক্রিয়া।",
    card5Title: "আয়কর ও ভ্যাট (e-TIN)",
    card5Desc: "ই-টিন সার্টিফিকেট তৈরি, অনলাইন আয়কর রিটার্ন (e-Return) দাখিলের নিয়মাবলি।",
    card6Title: "পুলিশ ক্লিয়ারেন্স ও জিডি",
    card6Desc: "অনলাইন পুলিশ ক্লিয়ারেন্স সার্টিফিকেট আবেদন, চালান ফি এবং অনলাইন জিডি।",
    trustTitle: "যাচাইকৃত সরকারি তথ্যের উৎস (Verified Sources)",
    trustDesc: "JonoSheba AI-এর সকল তথ্য বাংলাদেশ জাতীয় তথ্য বাতায়ন (bangladesh.gov.bd), ই-পাসপোর্ট পোর্টাল, নির্বাচন কমিশন এবং সংশ্লিষ্ট সরকারি ওয়েবসাইট থেকে সংগৃহীত।",
    disclaimerText: "বিশেষ দ্রষ্টব্য (Disclaimer): JonoSheba AI একটি কৃত্রিম বুদ্ধিমত্তা (AI) ভিত্তিক তথ্য সহায়ক প্ল্যাটফর্ম; এটি কোনো সরাসরি সরকারি প্রতিষ্ঠান নয়। ফি ও প্রক্রিয়া পরিবর্তন হতে পারে—চূড়ান্ত আবেদন ও ফি পরিশোধের জন্য সর্বদা সংশ্লিষ্ট সরকারি ওয়েবসাইটে যাচাই করুন।",
    footerTagline: "নাগরিক সেবায় প্রযুক্তির ছোঁয়া",
  },
  en: {
    navServices: "Services",
    navSources: "Sources",
    newChatBtn: "New Chat",
    heroBadge: "Bangladesh Government Service AI Assistant",
    heroTitle: 'All <span class="text-bdred">Government Service</span> Info Now <span class="text-bdgreen">In One Click</span>',
    heroSubtitle: "Passport, NID, Birth Registration, or other citizen services—ask anything in Bangla or English.",
    privacyNote: "Please do not enter personal NID or passport numbers.",
    placeholder: "e.g., What should I do if my NID card is lost or damaged?",
    sendBtn: "Ask AI",
    quickPromptLabel: "Popular Questions (Click to ask)",
    chip1: "NID Correction & Lost Card",
    chip2: "New NID Registration",
    chip3: "Smart Card & Fees",
    catEyebrow: "Service Categories",
    catTitle: "Our Services",
    catSubtitle: "Click on any category to ask about that service",
    card1Title: "Passport & Visa",
    card1Desc: "New e-Passport application, renewal, fee structure, and police verification details.",
    card2Title: "National ID (NID)",
    card2Desc: "New voter registration, NID correction, lost card reissue, and Smart Card status.",
    card3Title: "Land & Mutation",
    card3Desc: "e-Mutation application, Khatian/Porcha verification, and online land development tax.",
    card4Title: "Birth & Death Registration",
    card4Desc: "Online birth registration application, correction, and certificate verification.",
    card5Title: "Income Tax & VAT (e-TIN)",
    card5Desc: "e-TIN certificate generation and online income tax return (e-Return) guidelines.",
    card6Title: "Police Clearance & GD",
    card6Desc: "Online police clearance certificate application, challan fees, and online GD.",
    trustTitle: "Verified Government Sources",
    trustDesc: "All information on JonoSheba AI is collected from official portals such as Bangladesh Election Commission (nidw.gov.bd), BDRIS, and e-Passport.",
    disclaimerText: "Disclaimer: JonoSheba AI is an AI-based information assistant and not an official government entity. Fees and processes may change—always confirm on official government portals.",
    footerTagline: "Empowering Citizens with AI",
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
    btnBn.className = "px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-bdgreen text-white transition-all cursor-pointer";
    btnEn.className = "px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg text-slate-600 hover:text-slate-900 transition-all cursor-pointer";
  } else {
    btnEn.className = "px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-bdgreen text-white transition-all cursor-pointer";
    btnBn.className = "px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg text-slate-600 hover:text-slate-900 transition-all cursor-pointer";
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (i18n[lang][key]) {
      el.innerHTML = i18n[lang][key];
    }
  });

  promptInput.placeholder = i18n[lang].placeholder;
}

// Forward user's question to dedicated /chat.html page
function goToChat(queryText) {
  const cleanText = (queryText || "").trim();
  if (!cleanText) {
    promptInput.focus();
    return;
  }

  try {
    sessionStorage.setItem(PENDING_QUERY_KEY, cleanText);
    window.location.href = "/chat.html";
  } catch (err) {
    window.location.href = `/chat.html?q=${encodeURIComponent(cleanText)}`;
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  goToChat(promptInput.value);
});

promptInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    goToChat(promptInput.value);
  }
});

document.querySelectorAll(".topic-btn, .service-card").forEach((el) => {
  el.addEventListener("click", () => {
    const query = currentLang === "bn" ? el.dataset.queryBn : el.dataset.queryEn;
    if (query) {
      goToChat(query);
    }
  });
});

newChatBtn.addEventListener("click", () => {
  window.location.href = "/chat.html";
});

brandReset.addEventListener("click", (e) => {
  e.preventDefault();
  promptInput.value = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

btnBn.addEventListener("click", () => setLanguage("bn"));
btnEn.addEventListener("click", () => setLanguage("en"));

setLanguage(currentLang);
