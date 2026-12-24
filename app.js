/**
 * Babel Translate - Client-side Translation Engine
 * Supports 100+ world languages, MyMemory API with offline fallback,
 * Web Speech API (TTS & Voice Input), and localStorage history.
 */

const LANGUAGES = [
  { code: "af", name: "Afrikaans", native: "Afrikaans" },
  { code: "sq", name: "Albanian", native: "Shqip" },
  { code: "am", name: "Amharic", native: "አማርኛ" },
  { code: "ar", name: "Arabic", native: "العربية" },
  { code: "hy", name: "Armenian", native: "Հայերեն" },
  { code: "az", name: "Azerbaijani", native: "Azərbaycan" },
  { code: "eu", name: "Basque", native: "Euskara" },
  { code: "be", name: "Belarusian", native: "Беларуская" },
  { code: "bn", name: "Bengali", native: "বাংলা" },
  { code: "bs", name: "Bosnian", native: "Bosanski" },
  { code: "bg", name: "Bulgarian", native: "Български" },
  { code: "my", name: "Burmese", native: "မြန်မာစာ" },
  { code: "ca", name: "Catalan", native: "Català" },
  { code: "ceb", name: "Cebuano", native: "Cebuano" },
  { code: "ny", name: "Chichewa", native: "Chichewa" },
  { code: "zh-CN", name: "Chinese (Simplified)", native: "简体中文" },
  { code: "zh-TW", name: "Chinese (Traditional)", native: "繁體中文" },
  { code: "co", name: "Corsican", native: "Corsu" },
  { code: "hr", name: "Croatian", native: "Hrvatski" },
  { code: "cs", name: "Czech", native: "Čeština" },
  { code: "da", name: "Danish", native: "Dansk" },
  { code: "nl", name: "Dutch", native: "Nederlands" },
  { code: "en", name: "English", native: "English" },
  { code: "eo", name: "Esperanto", native: "Esperanto" },
  { code: "et", name: "Estonian", native: "Eesti" },
  { code: "tl", name: "Filipino", native: "Filipino" },
  { code: "fi", name: "Finnish", native: "Suomi" },
  { code: "fr", name: "French", native: "Français" },
  { code: "fy", name: "Frisian", native: "Frysk" },
  { code: "gl", name: "Galician", native: "Galego" },
  { code: "ka", name: "Georgian", native: "ქართული" },
  { code: "de", name: "German", native: "Deutsch" },
  { code: "el", name: "Greek", native: "Ελληνικά" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી" },
  { code: "ht", name: "Haitian Creole", native: "Kreyòl Ayisyen" },
  { code: "ha", name: "Hausa", native: "Hausa" },
  { code: "haw", name: "Hawaiian", native: "ʻŌlelo Hawaiʻi" },
  { code: "he", name: "Hebrew", native: "עברית" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "hmn", name: "Hmong", native: "Hmoob" },
  { code: "hu", name: "Hungarian", native: "Magyar" },
  { code: "is", name: "Icelandic", native: "Íslenska" },
  { code: "ig", name: "Igbo", native: "Igbo" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia" },
  { code: "ga", name: "Irish", native: "Gaeilge" },
  { code: "it", name: "Italian", native: "Italiano" },
  { code: "ja", name: "Japanese", native: "日本語" },
  { code: "jw", name: "Javanese", native: "Basa Jawa" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
  { code: "kk", name: "Kazakh", native: "Қазақша" },
  { code: "km", name: "Khmer", native: "ខ្មែរ" },
  { code: "rw", name: "Kinyarwanda", native: "Ikinyarwanda" },
  { code: "ko", name: "Korean", native: "한국어" },
  { code: "ku", name: "Kurdish", native: "Kurdî" },
  { code: "ky", name: "Kyrgyz", native: "Кыргызча" },
  { code: "lo", name: "Lao", native: "ລາວ" },
  { code: "la", name: "Latin", native: "Latina" },
  { code: "lv", name: "Latvian", native: "Latviešu" },
  { code: "lt", name: "Lithuanian", native: "Lietuvių" },
  { code: "lb", name: "Luxembourgish", native: "Lëtzebuergesch" },
  { code: "mk", name: "Macedonian", native: "Македонски" },
  { code: "mg", name: "Malagasy", native: "Malagasy" },
  { code: "ms", name: "Malay", native: "Bahasa Melayu" },
  { code: "ml", name: "Malayalam", native: "മലയാളം" },
  { code: "mt", name: "Maltese", native: "Malti" },
  { code: "mi", name: "Maori", native: "Māori" },
  { code: "mr", name: "Marathi", native: "मराठी" },
  { code: "mn", name: "Mongolian", native: "Монгол" },
  { code: "ne", name: "Nepali", native: "नेपाली" },
  { code: "no", name: "Norwegian", native: "Norsk" },
  { code: "or", name: "Odia", native: "ଓଡ଼ିଆ" },
  { code: "ps", name: "Pashto", native: "پښتو" },
  { code: "fa", name: "Persian", native: "فارسی" },
  { code: "pl", name: "Polish", native: "Polski" },
  { code: "pt", name: "Portuguese", native: "Português" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { code: "ro", name: "Romanian", native: "Română" },
  { code: "ru", name: "Russian", native: "Русский" },
  { code: "sm", name: "Samoan", native: "Gagana Samoa" },
  { code: "gd", name: "Scots Gaelic", native: "Gàidhlig" },
  { code: "sr", name: "Serbian", native: "Српски" },
  { code: "st", name: "Sesotho", native: "Sesotho" },
  { code: "sn", name: "Shona", native: "chiShona" },
  { code: "sd", name: "Sindhi", native: "سنڌي" },
  { code: "si", name: "Sinhala", native: "සිංහල" },
  { code: "sk", name: "Slovak", native: "Slovenčina" },
  { code: "sl", name: "Slovenian", native: "Slovenščina" },
  { code: "so", name: "Somali", native: "Soomaali" },
  { code: "es", name: "Spanish", native: "Español" },
  { code: "su", name: "Sundanese", native: "Basa Sunda" },
  { code: "sw", name: "Swahili", native: "Kiswahili" },
  { code: "sv", name: "Swedish", native: "Svenska" },
  { code: "tg", name: "Tajik", native: "Тоҷикӣ" },
  { code: "ta", name: "Tamil", native: "தமிழ்" },
  { code: "tt", name: "Tatar", native: "Татарча" },
  { code: "te", name: "Telugu", native: "తెలుగు" },
  { code: "th", name: "Thai", native: "ไทย" },
  { code: "tr", name: "Turkish", native: "Türkçe" },
  { code: "tk", name: "Turkmen", native: "Türkmençe" },
  { code: "uk", name: "Ukrainian", native: "Українська" },
  { code: "ur", name: "Urdu", native: "اردو" },
  { code: "ug", name: "Uyghur", native: "ئۇيغۇرچە" },
  { code: "uz", name: "Uzbek", native: "Oʻzbekcha" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt" },
  { code: "cy", name: "Welsh", native: "Cymraeg" },
  { code: "xh", name: "Xhosa", native: "isiXhosa" },
  { code: "yi", name: "Yiddish", native: "ייִדיש" },
  { code: "yo", name: "Yoruba", native: "Yorùbá" },
  { code: "zu", name: "Zulu", native: "isiZulu" }
];

const OFFLINE_PHRASEBOOK = {
  "en|es": { hello: "hola", "thank you": "gracias", goodbye: "adiós", please: "por favor", yes: "sí", no: "no" },
  "en|fr": { hello: "bonjour", "thank you": "merci", goodbye: "au revoir", please: "s'il vous plaît", yes: "oui", no: "non" },
  "en|de": { hello: "hallo", "thank you": "danke", goodbye: "auf wiedersehen", please: "bitte", yes: "ja", no: "nein" },
  "en|it": { hello: "ciao", "thank you": "grazie", goodbye: "arrivederci", please: "per favore", yes: "sì", no: "no" },
  "en|pt": { hello: "olá", "thank you": "obrigado", goodbye: "adeus", please: "por favor", yes: "sim", no: "não" },
  "en|ja": { hello: "こんにちは", "thank you": "ありがとう", goodbye: "さようなら", please: "お願いします", yes: "はい", no: "いいえ" }
};

const HISTORY_KEY = "babel_translate_history_v1";
const MAX_HISTORY = 25;

document.addEventListener("DOMContentLoaded", () => {
  const sourceLangEl = document.getElementById("source-lang");
  const targetLangEl = document.getElementById("target-lang");
  const sourceTextEl = document.getElementById("source-text");
  const targetTextEl = document.getElementById("target-text");
  const swapBtn = document.getElementById("swap-btn");
  const copyBtn = document.getElementById("copy-btn");
  const speakBtn = document.getElementById("speak-btn");
  const micBtn = document.getElementById("mic-btn");
  const clearBtn = document.getElementById("clear-btn");
  const historyListEl = document.getElementById("history-list");
  const clearHistoryBtn = document.getElementById("clear-history-btn");
  const charCountEl = document.getElementById("char-count");
  const statusEl = document.getElementById("status-msg") || document.getElementById("translation-status");

  let debounceTimer = null;
  let recognition = null;
  let isListening = false;

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
  }

  function populateLanguages() {
    if (!sourceLangEl || !targetLangEl) return;
    const fragSource = document.createDocumentFragment();
    const fragTarget = document.createDocumentFragment();

    LANGUAGES.forEach(({ code, name, native }) => {
      const label = `${name} (${native})`;
      const opt1 = new Option(label, code);
      const opt2 = new Option(label, code);
      fragSource.appendChild(opt1);
      fragTarget.appendChild(opt2);
    });

    sourceLangEl.innerHTML = "";
    targetLangEl.innerHTML = "";
    sourceLangEl.appendChild(fragSource);
    targetLangEl.appendChild(fragTarget);

    sourceLangEl.value = "en";
    targetLangEl.value = "es";
  }

  function offlineFallback(text, src, tgt) {
    const pair = `${src}|${tgt}`;
    const lower = text.trim().toLowerCase();
    if (OFFLINE_PHRASEBOOK[pair] && OFFLINE_PHRASEBOOK[pair][lower]) {
      return OFFLINE_PHRASEBOOK[pair][lower];
    }
    return `[Offline] ${text}`;
  }

  async function translateText() {
    if (!sourceTextEl || !targetTextEl || !sourceLangEl || !targetLangEl) return;
    const text = sourceTextEl.value.trim();
    if (!text) {
      targetTextEl.value = "";
      setStatus("");
      return;
    }

    const src = sourceLangEl.value;
    const tgt = targetLangEl.value;

    if (src === tgt) {
      targetTextEl.value = text;
      setStatus("Source and target languages are identical.");
      return;
    }

    setStatus("Translating...");
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(src)}|${encodeURIComponent(tgt)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data && data.responseData && data.responseData.translatedText) {
        const translated = data.responseData.translatedText;
        targetTextEl.value = translated;
        setStatus("Translated via MyMemory");
        saveHistory({ src, tgt, source: text, target: translated, ts: Date.now() });
      } else {
        throw new Error("Invalid API response");
      }
    } catch (err) {
      const fallback = offlineFallback(text, src, tgt);
      targetTextEl.value = fallback;
      setStatus("Offline fallback used (network unavailable)");
    }
  }

  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveHistory(entry) {
    const history = getHistory();
    if (history.length > 0 && history[0].source === entry.source && history[0].tgt === entry.tgt) {
      return;
    }
    history.unshift(entry);
    if (history.length > MAX_HISTORY) history.length = MAX_HISTORY;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
    renderHistory();
  }

  function renderHistory() {
    if (!historyListEl) return;
    const history = getHistory();
    historyListEl.innerHTML = "";
    if (history.length === 0) {
      const empty = document.createElement("li");
      empty.className = "history-empty";
      empty.textContent = "No translation history yet.";
      historyListEl.appendChild(empty);
      return;
    }

    history.forEach((item) => {
      const li = document.createElement("li");
      li.className = "history-item";
      li.innerHTML = `
        <span class="history-langs">${item.src.toUpperCase()} → ${item.tgt.toUpperCase()}</span>
        <span class="history-text">${escapeHtml(item.source)} → ${escapeHtml(item.target)}</span>
      `;
      li.addEventListener("click", () => {
        if (sourceLangEl) sourceLangEl.value = item.src;
        if (targetLangEl) targetLangEl.value = item.tgt;
        if (sourceTextEl) sourceTextEl.value = item.source;
        if (targetTextEl) targetTextEl.value = item.target;
        updateCharCount();
      });
      historyListEl.appendChild(li);
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));
  }

  function updateCharCount() {
    if (charCountEl && sourceTextEl) {
      charCountEl.textContent = `${sourceTextEl.value.length} / 5000`;
    }
  }

  if (sourceTextEl) {
    sourceTextEl.addEventListener("input", () => {
      updateCharCount();
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(translateText, 450);
    });
  }

  if (sourceLangEl) sourceLangEl.addEventListener("change", translateText);
  if (targetLangEl) targetLangEl.addEventListener("change", translateText);

  if (swapBtn) {
    swapBtn.addEventListener("click", () => {
      if (!sourceLangEl || !targetLangEl) return;
      const tmpLang = sourceLangEl.value;
      sourceLangEl.value = targetLangEl.value;
      targetLangEl.value = tmpLang;

      if (sourceTextEl && targetTextEl && targetTextEl.value) {
        const tmpText = sourceTextEl.value;
        sourceTextEl.value = targetTextEl.value;
        targetTextEl.value = tmpText;
        updateCharCount();
      }
      translateText();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!targetTextEl || !targetTextEl.value) return;
      try {
        await navigator.clipboard.writeText(targetTextEl.value);
        setStatus("Copied to clipboard!");
      } catch {
        targetTextEl.select();
        document.execCommand("copy");
        setStatus("Copied to clipboard!");
      }
    });
  }

  if (speakBtn) {
    speakBtn.addEventListener("click", () => {
      if (!targetTextEl || !targetTextEl.value) return;
      if (!("speechSynthesis" in window)) {
        setStatus("Text-to-speech not supported in this browser.");
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(targetTextEl.value);
      if (targetLangEl) utterance.lang = targetLangEl.value;
      window.speechSynthesis.speak(utterance);
      setStatus("Speaking...");
    });
  }

  if (micBtn) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      micBtn.disabled = true;
      micBtn.title = "Voice input not supported in this browser";
    } else {
      recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (sourceTextEl) {
          sourceTextEl.value = transcript;
          updateCharCount();
          translateText();
        }
      };

      recognition.onend = () => {
        isListening = false;
        micBtn.classList.remove("listening");
      };

      recognition.onerror = () => {
        isListening = false;
        micBtn.classList.remove("listening");
        setStatus("Voice input error.");
      };

      micBtn.addEventListener("click", () => {
        if (isListening) {
          recognition.stop();
        } else {
          if (sourceLangEl) recognition.lang = sourceLangEl.value;
          recognition.start();
          isListening = true;
          micBtn.classList.add("listening");
          setStatus("Listening...");
        }
      });
    }
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (sourceTextEl) sourceTextEl.value = "";
      if (targetTextEl) targetTextEl.value = "";
      updateCharCount();
      setStatus("");
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
      localStorage.removeItem(HISTORY_KEY);
      renderHistory();
    });
  }

  populateLanguages();
  updateCharCount();
  renderHistory();
});
