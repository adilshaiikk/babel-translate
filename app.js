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
const GLOSSARY_KEY = "babel_translate_glossary_v1";
const MAX_HISTORY = 25;

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function loadGlossary(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return [];
  try {
    const parsed = JSON.parse(storage.getItem(GLOSSARY_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGlossary(glossary, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(GLOSSARY_KEY, JSON.stringify(glossary.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

function applyGlossary(text, glossary = []) {
  let result = String(text || "");
  if (!result || !Array.isArray(glossary) || !glossary.length) return result;
  const sorted = [...glossary]
    .filter((entry) => entry && String(entry.source || "").trim())
    .sort((a, b) => String(b.source).length - String(a.source).length);
  for (const entry of sorted) {
    const src = String(entry.source).trim();
    const tgt = String(entry.target || "").trim() || src;
    const isWord = /^[A-Za-z0-9_ ]+$/.test(src);
    const pattern = isWord ? `\\b${escapeRegExp(src)}\\b` : escapeRegExp(src);
    result = result.replace(new RegExp(pattern, "gi"), tgt);
  }
  return result;
}

if (typeof document !== "undefined") {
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
  const exportHistoryBtn = document.getElementById("export-history-btn");
  const clearHistoryBtn = document.getElementById("clear-history-btn");
  const charCountEl = document.getElementById("char-count");
  const statusEl = document.getElementById("status-msg") || document.getElementById("translation-status");
  const latencyBadgeEl = document.getElementById("latency-badge");

  // Media upload elements
  const mediaUploadEl = document.getElementById("media-upload");
  const mediaUploadBtn = document.getElementById("media-upload-btn");
  const mediaPreviewEl = document.getElementById("media-preview");
  const mediaFileNameEl = document.getElementById("media-file-name");
  const mediaPlayerWrapEl = document.getElementById("media-player-wrap");
  const mediaClearBtn = document.getElementById("media-clear-btn");

  // Language palette elements
  const paletteTrigger = document.getElementById("palette-trigger");
  const langPaletteEl = document.getElementById("lang-palette");
  const paletteCloseBtn = document.getElementById("palette-close");
  const paletteSearchEl = document.getElementById("palette-search");
  const paletteListEl = document.getElementById("palette-list");
  const paletteModeSourceBtn = document.getElementById("palette-mode-source");
  const paletteModeTargetBtn = document.getElementById("palette-mode-target");

  let debounceTimer = null;
  let recognition = null;
  let isListening = false;
  let activeMediaUrl = null;
  let paletteMode = "source";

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

  let activeController = null;
  let latestRequestId = 0;

  async function translateText() {
    if (!sourceTextEl || !targetTextEl || !sourceLangEl || !targetLangEl) return;
    const requestId = ++latestRequestId;
    if (activeController) {
      activeController.abort();
      activeController = null;
    }

    const text = sourceTextEl.value.trim();
    if (!text) {
      targetTextEl.value = "";
      setStatus("READY");
      if (latencyBadgeEl) latencyBadgeEl.textContent = "0ms";
      return;
    }

    const src = sourceLangEl.value;
    const tgt = targetLangEl.value;

    if (src === tgt) {
      targetTextEl.value = text;
      setStatus("Source and target languages are identical.");
      if (latencyBadgeEl) latencyBadgeEl.textContent = "0ms";
      return;
    }

    const controller = new AbortController();
    activeController = controller;
    setStatus("Translating...");
    const startTime = performance.now();
    try {
      const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(src)}&tl=${encodeURIComponent(tgt)}&dt=t&q=${encodeURIComponent(text)}`;
      const gRes = await fetch(googleUrl, { signal: controller.signal });
      if (!gRes.ok) throw new Error(`HTTP ${gRes.status}`);
      const gData = await gRes.json();
      if (requestId !== latestRequestId || controller.signal.aborted) return;

      if (Array.isArray(gData) && Array.isArray(gData[0])) {
        const rawTranslated = gData[0].map((chunk) => (Array.isArray(chunk) && chunk[0] ? chunk[0] : "")).join("");
        if (rawTranslated) {
          const translated = applyGlossary(rawTranslated, loadGlossary());
          targetTextEl.value = translated;
          setStatus("Source: Google GTX (High confidence)");
          if (latencyBadgeEl) latencyBadgeEl.textContent = `${Math.round(performance.now() - startTime)}ms`;
          saveHistory({ src, tgt, source: text, target: translated, engine: "Google GTX", ts: Date.now() });
          return;
        }
      }
      throw new Error("Invalid Google Translate response");
    } catch (err) {
      if ((err && err.name === "AbortError") || requestId !== latestRequestId || controller.signal.aborted) return;
      try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(src)}|${encodeURIComponent(tgt)}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (requestId !== latestRequestId || controller.signal.aborted) return;

        if (data && data.responseData && data.responseData.translatedText) {
          const translated = applyGlossary(data.responseData.translatedText, loadGlossary());
          targetTextEl.value = translated;
          setStatus("Source: MyMemory (Standard confidence)");
          if (latencyBadgeEl) latencyBadgeEl.textContent = `${Math.round(performance.now() - startTime)}ms`;
          saveHistory({ src, tgt, source: text, target: translated, engine: "MyMemory", ts: Date.now() });
          return;
        }
        throw new Error("Invalid MyMemory response");
      } catch (fallbackErr) {
        if ((fallbackErr && fallbackErr.name === "AbortError") || requestId !== latestRequestId || controller.signal.aborted) return;
        const fallback = applyGlossary(offlineFallback(text, src, tgt), loadGlossary());
        targetTextEl.value = fallback;
        setStatus("Source: Offline Fallback (Phrasebook / Low confidence)");
        if (latencyBadgeEl) latencyBadgeEl.textContent = `${Math.round(performance.now() - startTime)}ms`;
      }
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
          try {
            recognition.start();
            isListening = true;
            micBtn.classList.add("listening");
            setStatus("Listening...");
          } catch {
            setStatus("Could not start voice input.");
          }
        }
      });
    }
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (sourceTextEl) sourceTextEl.value = "";
      if (targetTextEl) targetTextEl.value = "";
      updateCharCount();
      setStatus("READY");
      if (latencyBadgeEl) latencyBadgeEl.textContent = "0ms";
    });
  }

  // --- Media Upload (.txt, .md, .srt, .vtt, .json, audio/*, video/*) ---
  function clearMediaPreview() {
    if (activeMediaUrl) {
      URL.revokeObjectURL(activeMediaUrl);
      activeMediaUrl = null;
    }
    if (mediaPlayerWrapEl) mediaPlayerWrapEl.innerHTML = "";
    if (mediaFileNameEl) mediaFileNameEl.textContent = "";
    if (mediaPreviewEl) mediaPreviewEl.classList.add("hidden");
    if (mediaUploadEl) mediaUploadEl.value = "";
    if (sourceTextEl) {
      sourceTextEl.placeholder = "Enter text or activate neural voice input...";
    }
  }

  function extractSubtitles(raw) {
    return raw
      .replace(/\r\n/g, "\n")
      .split("\n")
      .filter((line) => {
        const trimmed = line.trim();
        if (!trimmed) return false;
        if (/^WEBVTT/i.test(trimmed)) return false;
        if (/^NOTE\b/i.test(trimmed)) return false;
        if (/^\d+$/.test(trimmed)) return false;
        if (/-->/.test(trimmed)) return false;
        return true;
      })
      .map((line) => line.replace(/<[^>]+>/g, "").trim())
      .filter(Boolean)
      .join("\n");
  }

  function extractJsonText(raw) {
    try {
      const parsed = JSON.parse(raw);
      const strings = [];
      const walk = (node) => {
        if (typeof node === "string") {
          const t = node.trim();
          if (t) strings.push(t);
        } else if (Array.isArray(node)) {
          node.forEach(walk);
        } else if (node && typeof node === "object") {
          Object.values(node).forEach(walk);
        }
      };
      walk(parsed);
      return strings.length > 0 ? strings.join("\n") : JSON.stringify(parsed, null, 2);
    } catch {
      return raw;
    }
  }

  async function handleMediaFile(file) {
    if (!file) return;
    clearMediaPreview();

    const name = file.name || "media";
    const ext = name.split(".").pop().toLowerCase();
    const isAudio = file.type.startsWith("audio/");
    const isVideo = file.type.startsWith("video/");

    if (isAudio || isVideo) {
      activeMediaUrl = URL.createObjectURL(file);
      if (mediaFileNameEl) mediaFileNameEl.textContent = `${isAudio ? "AUDIO" : "VIDEO"} // ${name}`;
      if (mediaPlayerWrapEl) {
        const player = document.createElement(isAudio ? "audio" : "video");
        player.controls = true;
        player.src = activeMediaUrl;
        mediaPlayerWrapEl.appendChild(player);
      }
      if (mediaPreviewEl) mediaPreviewEl.classList.remove("hidden");
      if (sourceTextEl) {
        sourceTextEl.placeholder = "Enter or paste transcript for this media to translate...";
        sourceTextEl.focus();
      }
      setStatus(`Loaded ${name} — enter transcript to translate`);
      return;
    }

    if (["txt", "md", "srt", "vtt", "json"].includes(ext) || file.type.startsWith("text/")) {
      const raw = await file.text();
      let extracted = raw;
      if (ext === "srt" || ext === "vtt") {
        extracted = extractSubtitles(raw);
      } else if (ext === "json") {
        extracted = extractJsonText(raw);
      }
      if (sourceTextEl) {
        sourceTextEl.value = extracted.slice(0, 5000);
        updateCharCount();
        translateText();
      }
      setStatus(`Loaded ${name}`);
      return;
    }

    setStatus(`Unsupported file type: .${ext}`);
  }

  if (mediaUploadBtn && mediaUploadEl) {
    mediaUploadBtn.addEventListener("click", () => mediaUploadEl.click());
    mediaUploadEl.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleMediaFile(file);
    });
  }

  if (mediaClearBtn) {
    mediaClearBtn.addEventListener("click", clearMediaPreview);
  }

  // --- Language Palette (Ctrl+K) ---
  function renderPaletteList(query = "") {
    if (!paletteListEl) return;
    const q = query.trim().toLowerCase();
    const filtered = LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.native.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
    paletteListEl.innerHTML = "";
    filtered.forEach((lang) => {
      const li = document.createElement("li");
      li.className = "palette-item";
      li.setAttribute("role", "option");
      li.innerHTML = `<span>${escapeHtml(lang.name)} <small>(${escapeHtml(lang.native)})</small></span><code>${escapeHtml(lang.code)}</code>`;
      li.addEventListener("click", () => {
        if (paletteMode === "source" && sourceLangEl) {
          sourceLangEl.value = lang.code;
        } else if (paletteMode === "target" && targetLangEl) {
          targetLangEl.value = lang.code;
        }
        closePalette();
        translateText();
      });
      paletteListEl.appendChild(li);
    });
  }

  function openPalette() {
    if (!langPaletteEl) return;
    langPaletteEl.classList.remove("hidden");
    if (paletteSearchEl) {
      paletteSearchEl.value = "";
      renderPaletteList("");
      paletteSearchEl.focus();
    }
  }

  function closePalette() {
    if (!langPaletteEl) return;
    langPaletteEl.classList.add("hidden");
  }

  if (paletteTrigger) paletteTrigger.addEventListener("click", openPalette);
  if (paletteCloseBtn) paletteCloseBtn.addEventListener("click", closePalette);
  if (langPaletteEl) {
    langPaletteEl.addEventListener("click", (e) => {
      if (e.target === langPaletteEl) closePalette();
    });
  }
  if (paletteSearchEl) {
    paletteSearchEl.addEventListener("input", (e) => renderPaletteList(e.target.value));
  }
  if (paletteModeSourceBtn && paletteModeTargetBtn) {
    paletteModeSourceBtn.addEventListener("click", () => {
      paletteMode = "source";
      paletteModeSourceBtn.classList.add("active");
      paletteModeTargetBtn.classList.remove("active");
    });
    paletteModeTargetBtn.addEventListener("click", () => {
      paletteMode = "target";
      paletteModeTargetBtn.classList.add("active");
      paletteModeSourceBtn.classList.remove("active");
    });
  }
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (langPaletteEl && langPaletteEl.classList.contains("hidden")) {
        openPalette();
      } else {
        closePalette();
      }
    } else if (e.key === "Escape" && langPaletteEl && !langPaletteEl.classList.contains("hidden")) {
      closePalette();
    }
  });

  if (exportHistoryBtn) {
    exportHistoryBtn.addEventListener("click", () => {
      const history = getHistory();
      const blob = new Blob([JSON.stringify(history, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "babel-translate-history.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatus("Exported translation history as JSON");
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
      localStorage.removeItem(HISTORY_KEY);
      renderHistory();
    });
  }

  const glossaryListEl = document.getElementById("glossary-list");
  const glossarySourceEl = document.getElementById("glossary-source-input");
  const glossaryTargetEl = document.getElementById("glossary-target-input");
  const addGlossaryBtn = document.getElementById("add-glossary-btn");

  function renderGlossary() {
    if (!glossaryListEl) return;
    const glossary = loadGlossary();
    if (!glossary.length) {
      glossaryListEl.innerHTML = `<li class="history-empty">No glossary terms defined yet.</li>`;
      return;
    }
    glossaryListEl.innerHTML = "";
    glossary.forEach((entry, idx) => {
      const li = document.createElement("li");
      li.className = "history-item";
      const targetLabel = entry.target && entry.target !== entry.source ? entry.target : `${entry.source} (protected)`;
      li.innerHTML = `<span><strong>${entry.source}</strong> → ${targetLabel}</span>`;
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn-ghost btn-sm";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        const next = loadGlossary().filter((_, i) => i !== idx);
        saveGlossary(next);
        renderGlossary();
      });
      li.appendChild(removeBtn);
      glossaryListEl.appendChild(li);
    });
  }

  if (addGlossaryBtn) {
    addGlossaryBtn.addEventListener("click", () => {
      const source = String(glossarySourceEl ? glossarySourceEl.value : "").trim();
      const target = String(glossaryTargetEl ? glossaryTargetEl.value : "").trim() || source;
      if (!source) return;
      const glossary = loadGlossary().filter((item) => item.source.toLowerCase() !== source.toLowerCase());
      glossary.unshift({ source, target });
      saveGlossary(glossary);
      if (glossarySourceEl) glossarySourceEl.value = "";
      if (glossaryTargetEl) glossaryTargetEl.value = "";
      renderGlossary();
    });
  }

  populateLanguages();
  updateCharCount();
  renderHistory();
  renderGlossary();
});
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { applyGlossary, loadGlossary, saveGlossary };
}
