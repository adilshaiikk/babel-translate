/**
 * Babel Translate - Client-side Translation Engine
 * Supports 100+ world languages, Google GTX & MyMemory APIs with timeout/retry,
 * placeholder-based glossary preservation, chunked long-document translation,
 * timestamp-preserving SRT/VTT subtitles, Web Speech API, and localStorage history.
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
const HISTORY_ENABLED_KEY = "babel_translate_history_enabled_v1";
const MIGRATED_FLAG_KEY = "babel_translate_cloud_migrated_v1";
const MAX_HISTORY = 25;

function isHistoryEnabled(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return true;
  try {
    return storage.getItem(HISTORY_ENABLED_KEY) !== "false";
  } catch {
    return true;
  }
}

function setHistoryEnabled(enabled, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return;
  try {
    storage.setItem(HISTORY_ENABLED_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors
  }
}

function getNvmIdentityApi() {
  if (typeof window !== "undefined" && window.NvmIdentity) return window.NvmIdentity;
  if (typeof globalThis !== "undefined" && globalThis.NvmIdentity) return globalThis.NvmIdentity;
  if (typeof require === "function") {
    try {
      return require("./identityClient.js");
    } catch {
      return null;
    }
  }
  return null;
}
const LONG_DOC_WARNING_CHARS = 5000;
const GOOGLE_CHUNK_SIZE = 1500;
const MYMEMORY_CHUNK_SIZE = 450;

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function formatGlossaryItemHtml(entry) {
  const source = String(entry?.source || "");
  const target = String(entry?.target || "");
  const targetLabel = target && target !== source ? target : `${source} (protected)`;
  return `<span><strong>${escapeHtml(source)}</strong> → ${escapeHtml(targetLabel)}</span>`;
}

function formatHistoryItemHtml(item) {
  const src = String(item?.src || "").toUpperCase();
  const tgt = String(item?.tgt || "").toUpperCase();
  return `
    <span class="history-langs">${escapeHtml(src)} → ${escapeHtml(tgt)}</span>
    <span class="history-text">${escapeHtml(item?.source || "")} → ${escapeHtml(item?.target || "")}</span>
  `;
}

function loadGlossary(storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return [];
  try {
    const parsed = JSON.parse(storage.getItem(GLOSSARY_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item === "object" && !Array.isArray(item) && typeof item.source === "string")
      : [];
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

// Placeholder-based pre/post-translation glossary preservation
function protectWithGlossary(text, glossary = []) {
  const input = String(text || "");
  if (!input) return { maskedText: "", tokens: [] };

  const tokens = [];
  const validEntries = Array.isArray(glossary)
    ? glossary
        .filter((entry) => entry && String(entry.source || "").trim())
        .sort((a, b) => String(b.source).length - String(a.source).length)
    : [];

  if (!validEntries.length) {
    return { maskedText: input, tokens };
  }

  const termMap = new Map();
  const patterns = ["__BABEL_TERM_\\d+__"];

  for (const entry of validEntries) {
    const src = String(entry.source).trim();
    const tgt = String(entry.target || "").trim() || src;
    const key = src.toLowerCase();
    if (!termMap.has(key)) {
      termMap.set(key, tgt);
      const needsLeftBoundary = /^[\p{L}\p{N}_]/u.test(src);
      const needsRightBoundary = /[\p{L}\p{N}_]$/u.test(src);
      const escaped = escapeRegExp(src);
      patterns.push(`${needsLeftBoundary ? "(?<![\\p{L}\\p{N}_])" : ""}${escaped}${needsRightBoundary ? "(?![\\p{L}\\p{N}_])" : ""}`);
    }
  }

  const combinedRegex = new RegExp(patterns.join("|"), "giu");
  const maskedText = input.replace(combinedRegex, (match) => {
    const idx = tokens.length;
    const placeholder = `__BABEL_TERM_${idx}__`;
    const isUserPlaceholder = /^__BABEL_TERM_\d+__$/i.test(match);
    const target = isUserPlaceholder ? match : (termMap.get(match.toLowerCase()) || match);
    tokens.push({ index: idx, placeholder, target, isUserPlaceholder });
    return placeholder;
  });

  return { maskedText, tokens };
}

function restoreGlossaryWithReport(translatedText, tokens = []) {
  let result = String(translatedText || "");
  const missingTokens = [];
  if (!result || !Array.isArray(tokens) || !tokens.length) {
    return { text: result, missingTokens };
  }
  for (const token of tokens) {
    const pattern = new RegExp(`_{1,2}\\s*BABEL_TERM_${token.index}\\s*_{1,2}`, "gi");
    let matched = false;
    result = result.replace(pattern, () => {
      matched = true;
      return token.target;
    });
    if (!matched && !token.isUserPlaceholder) {
      missingTokens.push(token);
    }
  }
  return { text: result, missingTokens };
}

function restoreGlossary(translatedText, tokens = []) {
  return restoreGlossaryWithReport(translatedText, tokens).text;
}

function applyGlossary(text, glossary = []) {
  const { maskedText, tokens } = protectWithGlossary(text, glossary);
  return restoreGlossary(maskedText, tokens);
}

// Language Auto-Detect Guards
function canSwapLanguages(src, tgt) {
  if (src === "auto") {
    return { ok: false, reason: "Cannot swap languages while Source Language is Auto-Detect. Select a specific source language first." };
  }
  if (!src || !tgt) {
    return { ok: false, reason: "Source and target languages must be selected." };
  }
  return { ok: true };
}

function resolveVoiceInputLang(src, fallbackLocale = "en-US") {
  if (src === "auto") {
    return {
      lang: fallbackLocale || "en-US",
      warning: `Voice input using browser locale (${fallbackLocale || "en-US"}); Auto-Detect is not supported by Web Speech API.`
    };
  }
  return { lang: src, warning: null };
}

function offlineFallback(text, src, tgt) {
  if (src === "auto") return null;
  const pair = `${src}|${tgt}`;
  const lower = String(text || "").trim().toLowerCase();
  if (OFFLINE_PHRASEBOOK[pair] && OFFLINE_PHRASEBOOK[pair][lower]) {
    return OFFLINE_PHRASEBOOK[pair][lower];
  }
  return null;
}

const GRAPHEME_SEGMENTER = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;

function splitGraphemes(str) {
  if (!str) return [];
  if (GRAPHEME_SEGMENTER) {
    return Array.from(GRAPHEME_SEGMENTER.segment(str), (s) => s.segment);
  }
  return Array.from(str);
}

// Chunked batching using encodeURIComponent byte budgets while preserving grapheme clusters & surrogate pairs
function chunkText(text, maxEncodedBytes = GOOGLE_CHUNK_SIZE) {
  const input = String(text || "");
  if (!input) return [];
  if (encodeURIComponent(input).length <= maxEncodedBytes) return [input];

  const graphemes = splitGraphemes(input);
  const chunks = [];
  let current = "";

  const flushWithBoundary = (buf) => {
    if (!buf) return "";
    // Try natural boundary if buf is large enough
    const paraIdx = buf.lastIndexOf("\n\n");
    const lineIdx = buf.lastIndexOf("\n");
    const sentMatch = [...buf.matchAll(/[.!?]\s+/g)].pop();
    const sentIdx = sentMatch ? sentMatch.index + sentMatch[0].length : -1;
    const spaceIdx = buf.lastIndexOf(" ");

    let splitIdx = -1;
    if (paraIdx > buf.length * 0.3) splitIdx = paraIdx + 2;
    else if (lineIdx > buf.length * 0.3) splitIdx = lineIdx + 1;
    else if (sentIdx > buf.length * 0.3) splitIdx = sentIdx;
    else if (spaceIdx > buf.length * 0.3) splitIdx = spaceIdx + 1;

    if (splitIdx > 0 && splitIdx < buf.length) {
      // Never split inside __BABEL_TERM_N__
      for (const m of buf.matchAll(/__BABEL_TERM_\d+__/g)) {
        if (splitIdx > m.index && splitIdx < m.index + m[0].length) {
          splitIdx = m.index > 0 ? m.index : -1;
          break;
        }
      }
    }

    if (splitIdx > 0 && splitIdx < buf.length) {
      chunks.push(buf.slice(0, splitIdx));
      return buf.slice(splitIdx);
    }
    chunks.push(buf);
    return "";
  };

  for (let i = 0; i < graphemes.length; i++) {
    const seg = graphemes[i];
    const candidate = current + seg;
    if (encodeURIComponent(candidate).length <= maxEncodedBytes) {
      current = candidate;
    } else if (current) {
      const remainder = flushWithBoundary(current);
      if (remainder && encodeURIComponent(remainder + seg).length <= maxEncodedBytes) {
        current = remainder + seg;
      } else {
        if (remainder) chunks.push(remainder);
        current = seg;
      }
    } else {
      // Single grapheme exceeds budget: push as-is to avoid infinite loop
      chunks.push(seg);
      current = "";
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

// Timestamp-preserving SRT / VTT parser and exporter
const TIMESTAMP_LINE_RE = /^(\d{1,3}:\d{2}:\d{2}[.,]\d{3}|\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{1,3}:\d{2}:\d{2}[.,]\d{3}|\d{2}:\d{2}\.\d{3})(?:\s+(.*))?$/;

function parseSubtitles(raw, formatHint = "") {
  const normalized = String(raw || "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/^\n+/, "")
    .replace(/\n+$/, "");
  const lines = normalized.split("\n");
  const firstNonEmpty = lines.find((l) => l.trim() !== "") || "";
  const isVtt = formatHint.toLowerCase() === "vtt" || /^WEBVTT\b/i.test(firstNonEmpty);
  const format = isVtt ? "vtt" : "srt";

  const blocks = normalized.split(/\n{2,}/);
  let header = isVtt ? "WEBVTT" : "";
  const cues = [];

  blocks.forEach((block, blockIdx) => {
    const blockLines = block.split("\n").map((l) => l.replace(/\s+$/, ""));
    const nonEmpty = blockLines.filter((l) => l.trim() !== "");
    if (nonEmpty.length === 0) return;

    if (blockIdx === 0 && isVtt && /^WEBVTT\b/i.test(nonEmpty[0])) {
      header = block.trimEnd();
      return;
    }

    if (isVtt && (/^NOTE\b/i.test(nonEmpty[0]) || /^STYLE\b/i.test(nonEmpty[0]))) {
      return;
    }

    // Handle tight SRT/VTT cues without blank separator lines
    const tsIndices = [];
    blockLines.forEach((line, idx) => {
      if (TIMESTAMP_LINE_RE.test(line.trim())) tsIndices.push(idx);
    });
    if (tsIndices.length === 0) return;

    for (let t = 0; t < tsIndices.length; t++) {
      const tsLineIdx = tsIndices[t];
      const prevTsIdx = t > 0 ? tsIndices[t - 1] : -1;
      const nextTsIdx = t + 1 < tsIndices.length ? tsIndices[t + 1] : blockLines.length;

      const match = blockLines[tsLineIdx].trim().match(TIMESTAMP_LINE_RE);
      let id = null;
      if (t === 0) {
        const idLines = blockLines.slice(0, tsLineIdx).map((l) => l.trim()).filter(Boolean);
        id = idLines.length > 0 ? idLines[idLines.length - 1] : null;
      } else {
        // Check if the line immediately before this timestamp is a numeric cue ID
        const candidateIdx = tsLineIdx - 1;
        if (candidateIdx > prevTsIdx && /^\d+$/.test(blockLines[candidateIdx].trim())) {
          id = blockLines[candidateIdx].trim();
        }
      }

      let textEndIdx = nextTsIdx;
      if (t + 1 < tsIndices.length && tsIndices[t + 1] - 1 > tsLineIdx && /^\d+$/.test(blockLines[tsIndices[t + 1] - 1].trim())) {
        textEndIdx = tsIndices[t + 1] - 1;
      }
      const textLines = blockLines.slice(tsLineIdx + 1, textEndIdx);

      cues.push({
        id,
        start: match[1],
        end: match[2],
        settings: match[3] ? match[3].trim() : "",
        text: textLines.join("\n")
      });
    }
  });

  if (cues.length === 0) {
    throw new Error("No valid subtitle cues found");
  }

  return { format, header, cues };
}

function exportSubtitles(parsedDoc, translatedCueTexts = null) {
  if (!parsedDoc || !Array.isArray(parsedDoc.cues)) return "";
  const format = parsedDoc.format === "vtt" ? "vtt" : "srt";
  const parts = [];

  if (format === "vtt") {
    parts.push(parsedDoc.header || "WEBVTT");
  }

  parsedDoc.cues.forEach((cue, idx) => {
    const cueLines = [];
    if (cue.id !== null && cue.id !== undefined && cue.id !== "") {
      cueLines.push(String(cue.id));
    } else if (format === "srt") {
      cueLines.push(String(idx + 1));
    }
    const timeLine = cue.settings
      ? `${cue.start} --> ${cue.end} ${cue.settings}`
      : `${cue.start} --> ${cue.end}`;
    cueLines.push(timeLine);
    const text = Array.isArray(translatedCueTexts) && translatedCueTexts[idx] !== undefined
      ? translatedCueTexts[idx]
      : cue.text;
    cueLines.push(String(text || ""));
    parts.push(cueLines.join("\n"));
  });

  return parts.join("\n\n") + "\n";
}

// Fetch with AbortController timeout and bounded retries
function parseRetryAfterMs(res) {
  if (!res || !res.headers || typeof res.headers.get !== "function") return 0;
  const raw = res.headers.get("retry-after");
  if (!raw) return 0;
  const sec = Number(raw);
  if (Number.isFinite(sec) && sec >= 0) {
    return Math.min(sec * 1000, 10000);
  }
  const dateMs = Date.parse(raw);
  if (Number.isFinite(dateMs)) {
    return Math.min(Math.max(0, dateMs - Date.now()), 10000);
  }
  return 0;
}

async function fetchWithTimeoutAndRetry(url, {
  signal,
  timeoutMs = 8000,
  maxRetries = 2,
  retryDelayMs = 250,
  parseJson = false,
  fetchImpl = typeof fetch !== "undefined" ? fetch : null,
  sleepImpl = (ms) => new Promise((r) => setTimeout(r, ms))
} = {}) {
  if (!fetchImpl) throw new Error("Fetch API is unavailable");

  let lastError = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (signal && signal.aborted) {
      const abortErr = new Error("Aborted");
      abortErr.name = "AbortError";
      throw abortErr;
    }

    const attemptController = new AbortController();
    let onOuterAbort = null;
    if (signal) {
      onOuterAbort = () => attemptController.abort();
      signal.addEventListener("abort", onOuterAbort, { once: true });
    }

    let retryAfterMs = 0;
    const timer = setTimeout(() => attemptController.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, { signal: attemptController.signal });
      if (res.ok) {
        if (parseJson) {
          const data = await res.json();
          return { res, data };
        }
        return res;
      }

      const transient = res.status === 429 || (res.status >= 500 && res.status <= 599);
      if (!transient || attempt === maxRetries) {
        if (parseJson) {
          return { res, data: null };
        }
        return res;
      }
      retryAfterMs = parseRetryAfterMs(res);
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      if (signal && signal.aborted) {
        throw err;
      }
      if (err && err.name === "AbortError") {
        lastError = new Error(`Request timed out after ${timeoutMs}ms`);
        lastError.name = "TimeoutError";
      } else {
        lastError = err;
      }
      if (attempt === maxRetries) {
        throw lastError;
      }
    } finally {
      clearTimeout(timer);
      if (signal && onOuterAbort) {
        signal.removeEventListener("abort", onOuterAbort);
      }
    }

    const waitMs = retryAfterMs > 0 ? retryAfterMs : (retryDelayMs > 0 ? retryDelayMs * (attempt + 1) : 0);
    if (waitMs > 0) {
      await sleepImpl(waitMs);
    }
  }

  throw lastError || new Error("Request failed");
}

const NON_LATIN_TARGET_LANGS = new Set([
  "am", "ar", "be", "bg", "bn", "el", "fa", "gu", "he", "hi", "hy",
  "ja", "ka", "kk", "km", "kn", "ko", "ky", "lo", "mk", "ml", "mn",
  "mr", "my", "ne", "or", "pa", "ps", "ru", "sd", "si", "sr", "ta",
  "te", "tg", "th", "tt", "ug", "uk", "ur", "yi", "zh"
]);

function stripUrlsAndEmails(text) {
  return String(text || "")
    .replace(/https?:\/\/\S+|www\.\S+/gi, " ")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, " ");
}

function countNonNumericNonUrlWords(text) {
  const cleaned = stripUrlsAndEmails(text);
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  let count = 0;
  for (const tok of tokens) {
    const core = tok.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (core && /\p{L}/u.test(core)) {
      count++;
    }
  }
  return count;
}

function isPurelyBrandNumberUrlOrTechTokens(text) {
  const cleaned = stripUrlsAndEmails(text).trim();
  if (!cleaned) return true;
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  for (const rawTok of tokens) {
    const core = rawTok.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (!core) continue;
    if (!/[A-Za-z]/.test(core)) continue;
    if (/^[A-Z0-9][A-Z0-9._+-]{0,11}$/.test(core)) continue;
    if (/^[A-Za-z][A-Za-z0-9._+-]*[A-Z0-9][A-Za-z0-9._+-]*$/.test(core)) continue;
    if (tokens.length <= 3 && /^[A-Z][a-zA-Z0-9._-]{1,}$/.test(core)) continue;
    return false;
  }
  return true;
}

/**
 * Conservative heuristic translation quality guard.
 * Note: Character/script heuristics cannot reliably determine semantic accuracy.
 */
function validateTranslationQuality(source, translated, sourceLang, targetLang, provider) {
  const reasons = [];
  const srcText = String(source ?? "").trim();

  if (typeof translated !== "string" || !translated.trim()) {
    return {
      outcome: "REJECT",
      reasons: ["Translation response is empty or whitespace-only."]
    };
  }

  const tgtText = translated.trim();

  if (
    /^[\uFFFD\u0000-\u001F\u007F]+$/u.test(tgtText) ||
    /^MYMEMORY WARNING:/i.test(tgtText) ||
    /^QUERY LENGTH LIMIT EXCEEDED/i.test(tgtText) ||
    (/^\[object\s+[^\]]+\]$/i.test(tgtText) && !/^\[object\s+[^\]]+\]$/i.test(srcText)) ||
    (/^(?:\[object\s+[^\]]+\]\s*)+$/i.test(tgtText) && !/^(?:\[object\s+[^\]]+\]\s*)+$/i.test(srcText)) ||
    (/^<!doctype\s+html\b|^<html[\s>]/i.test(tgtText) && !/^<!doctype\s+html\b|^<html[\s>]/i.test(srcText))
  ) {
    return {
      outcome: "REJECT",
      reasons: ["Translation response appears malformed or contains a provider error payload."]
    };
  }

  const prov = String(provider || "").trim();
  if (/mymemory/i.test(prov)) {
    reasons.push("Fallback provider MyMemory was used; verify output carefully.");
  }

  const srcLang = String(sourceLang || "").trim().toLowerCase();
  const tgtLang = String(targetLang || "").trim().toLowerCase();
  const tgtBase = tgtLang.split(/[-_]/)[0];

  if (srcLang && tgtLang && srcLang !== tgtLang && srcText && tgtText === srcText) {
    if (countNonNumericNonUrlWords(srcText) >= 2 && !isPurelyBrandNumberUrlOrTechTokens(srcText)) {
      reasons.push("Output is identical to source text despite differing source and target languages.");
    }
  }

  if (NON_LATIN_TARGET_LANGS.has(tgtBase) && /^[\x00-\x7F]+$/.test(tgtText)) {
    if (!isPurelyBrandNumberUrlOrTechTokens(tgtText)) {
      reasons.push(`Target language (${targetLang}) typically uses non-Latin script, but output is ASCII-only.`);
    }
  }

  return {
    outcome: reasons.length > 0 ? "WARN" : "ACCEPT",
    reasons
  };
}

function createTranslator({
  fetchImpl = typeof fetch !== "undefined" ? fetch : null,
  timeoutMs = 8000,
  maxRetries = 2,
  retryDelayMs = 250,
  sleepImpl = (ms) => new Promise((r) => setTimeout(r, ms))
} = {}) {
  let activeController = null;
  let latestRequestId = 0;
  const tmCache = new Map();

  function cancel() {
    latestRequestId++;
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
  }

  async function translateChunkGoogle(chunk, src, tgt, signal) {
    const cacheKey = `google:${src}:${tgt}:${chunk}`;
    if (tmCache.has(cacheKey)) return tmCache.get(cacheKey);
    const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(src)}&tl=${encodeURIComponent(tgt)}&dt=t&q=${encodeURIComponent(chunk)}`;
    const { res: gRes, data: gData } = await fetchWithTimeoutAndRetry(googleUrl, {
      signal, timeoutMs, maxRetries, retryDelayMs, parseJson: true, fetchImpl, sleepImpl
    });
    if (!gRes.ok) throw new Error(`Google GTX HTTP ${gRes.status}`);
    if (!Array.isArray(gData) || !Array.isArray(gData[0])) {
      throw new Error("Invalid Google GTX response");
    }
    const translated = gData[0].map((part) => (Array.isArray(part) && part[0] ? part[0] : "")).join("");
    if (!translated) throw new Error("Empty Google GTX translation");
    const detectedLang = typeof gData[2] === "string" ? gData[2] : null;
    const out = { translated, detectedLang };
    tmCache.set(cacheKey, out);
    return out;
  }

  async function translateChunkMyMemory(chunk, src, tgt, signal) {
    if (src === "auto") {
      throw new Error("MyMemory does not support Auto-Detect");
    }
    const cacheKey = `mymemory:${src}:${tgt}:${chunk}`;
    if (tmCache.has(cacheKey)) return tmCache.get(cacheKey);
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(src)}|${encodeURIComponent(tgt)}`;
    const { res, data } = await fetchWithTimeoutAndRetry(url, {
      signal, timeoutMs, maxRetries, retryDelayMs, parseJson: true, fetchImpl, sleepImpl
    });
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    if (
      !data ||
      Number(data.responseStatus) !== 200 ||
      !data.responseData ||
      typeof data.responseData.translatedText !== "string" ||
      !data.responseData.translatedText.trim()
    ) {
      const detail = data && data.responseDetails ? data.responseDetails : `status ${data?.responseStatus ?? "unknown"}`;
      throw new Error(`MyMemory rejected request (${detail})`);
    }
    tmCache.set(cacheKey, data.responseData.translatedText);
    return data.responseData.translatedText;
  }

  function preserveChunkBoundaryWhitespace(sourceChunk, translatedChunk, hasNextChunk) {
    if (!hasNextChunk) return translatedChunk;
    const trailingMatch = sourceChunk.match(/(\s+)$/);
    if (!trailingMatch) return translatedChunk;
    if (/\s$/.test(translatedChunk)) return translatedChunk;
    return translatedChunk + trailingMatch[1];
  }

  async function translate({ text, src, tgt, glossary = [] }) {
    const requestId = ++latestRequestId;
    if (activeController) {
      activeController.abort();
      activeController = null;
    }

    const trimmed = String(text || "").trim();
    if (!trimmed) {
      return { status: "empty", text: "", engine: null, aborted: false };
    }

    if (src === tgt) {
      return { status: "identical", text: trimmed, engine: "None", detectedLang: src, aborted: false };
    }

    const controller = new AbortController();
    activeController = controller;

    const { maskedText, tokens } = protectWithGlossary(trimmed, glossary);

    const runProvider = async (provider) => {
      const maxChars = provider === "mymemory" ? MYMEMORY_CHUNK_SIZE : GOOGLE_CHUNK_SIZE;
      const chunks = chunkText(maskedText, maxChars);
      const outputs = [];
      let detectedLang = null;

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const hasNextChunk = i < chunks.length - 1;
        if (requestId !== latestRequestId || controller.signal.aborted) {
          return { aborted: true };
        }
        try {
          const providerLabel = provider === "google" ? "Google GTX" : "MyMemory";
          let translatedPiece = "";
          if (provider === "google") {
            const res = await translateChunkGoogle(chunk, src, tgt, controller.signal);
            translatedPiece = res.translated;
            if (!detectedLang && res.detectedLang) detectedLang = res.detectedLang;
          } else {
            translatedPiece = await translateChunkMyMemory(chunk, src, tgt, controller.signal);
          }
          const chunkQuality = validateTranslationQuality(chunk, translatedPiece, src, tgt, providerLabel);
          if (chunkQuality.outcome === "REJECT") {
            const rejectErr = new Error(chunkQuality.reasons.join(" "));
            rejectErr.rejectedQuality = chunkQuality;
            throw rejectErr;
          }
          outputs.push(preserveChunkBoundaryWhitespace(chunk, translatedPiece, hasNextChunk));
        } catch (chunkErr) {
          if (outputs.length > 0 && !chunkErr.rejectedQuality) {
            chunkErr.partialText = restoreGlossaryWithReport(outputs.join(""), tokens).text;
            chunkErr.completedChunks = outputs.length;
            chunkErr.totalChunks = chunks.length;
          }
          throw chunkErr;
        }
      }

      if (requestId !== latestRequestId || controller.signal.aborted) {
        return { aborted: true };
      }

      const restored = restoreGlossaryWithReport(outputs.join(""), tokens);
      return {
        aborted: false,
        text: restored.text,
        glossaryWarnings: restored.missingTokens.length > 0 ? restored.missingTokens.map((t) => t.placeholder) : [],
        detectedLang,
        chunkCount: chunks.length
      };
    };

    let googleRejectedQuality = null;
    try {
      const gOut = await runProvider("google");
      if (gOut.aborted) return { status: "aborted", aborted: true };
      const effectiveSrc = (src === "auto" && gOut.detectedLang) ? gOut.detectedLang : src;
      const gQuality = validateTranslationQuality(trimmed, gOut.text, effectiveSrc, tgt, "Google GTX");
      if (gQuality.outcome === "REJECT") {
        googleRejectedQuality = gQuality;
        throw new Error(gQuality.reasons.join(" "));
      }
      return {
        status: "ok",
        text: gOut.text,
        glossaryWarnings: gOut.glossaryWarnings || [],
        engine: "Google GTX",
        quality: gQuality,
        detectedLang: gOut.detectedLang,
        chunkCount: gOut.chunkCount,
        aborted: false
      };
    } catch (googleErr) {
      if ((googleErr && googleErr.name === "AbortError") || requestId !== latestRequestId || controller.signal.aborted) {
        return { status: "aborted", aborted: true };
      }
      if (!googleRejectedQuality && googleErr && googleErr.rejectedQuality) {
        googleRejectedQuality = googleErr.rejectedQuality;
      }

      if (src === "auto") {
        if (googleRejectedQuality) {
          return {
            status: "rejected",
            text: "",
            engine: "Google GTX",
            quality: googleRejectedQuality,
            error: googleRejectedQuality.reasons.join(" "),
            aborted: false
          };
        }
        return {
          status: googleErr.partialText ? "partial" : "unavailable",
          text: googleErr.partialText || "",
          engine: googleErr.partialText ? "Google GTX (Partial)" : null,
          error: `Google GTX failed (${googleErr.message}) and MyMemory does not support Auto-Detect. Select a specific source language.`,
          aborted: false
        };
      }

      try {
        const mOut = await runProvider("mymemory");
        if (mOut.aborted) return { status: "aborted", aborted: true };
        const mQuality = validateTranslationQuality(trimmed, mOut.text, src, tgt, "MyMemory");
        if (mQuality.outcome === "REJECT") {
          return {
            status: "rejected",
            text: "",
            engine: "MyMemory",
            quality: mQuality,
            error: mQuality.reasons.join(" "),
            aborted: false
          };
        }
        return {
          status: "ok",
          text: mOut.text,
          glossaryWarnings: mOut.glossaryWarnings || [],
          engine: "MyMemory",
          quality: mQuality,
          detectedLang: null,
          chunkCount: mOut.chunkCount,
          aborted: false
        };
      } catch (mmErr) {
        if ((mmErr && mmErr.name === "AbortError") || requestId !== latestRequestId || controller.signal.aborted) {
          return { status: "aborted", aborted: true };
        }
        if (mmErr && mmErr.rejectedQuality) {
          return {
            status: "rejected",
            text: "",
            engine: "MyMemory",
            quality: mmErr.rejectedQuality,
            error: mmErr.rejectedQuality.reasons.join(" "),
            aborted: false
          };
        }
        const phraseMatch = offlineFallback(trimmed, src, tgt);
        if (phraseMatch !== null) {
          const phraseText = applyGlossary(phraseMatch, glossary);
          const phraseQuality = validateTranslationQuality(trimmed, phraseText, src, tgt, "Offline Phrasebook");
          return {
            status: "phrasebook",
            text: phraseText,
            engine: "Offline Phrasebook",
            quality: phraseQuality,
            aborted: false
          };
        }
        if (googleRejectedQuality) {
          return {
            status: "rejected",
            text: "",
            engine: "Google GTX",
            quality: googleRejectedQuality,
            error: googleRejectedQuality.reasons.join(" "),
            aborted: false
          };
        }
        const partialText = mmErr.partialText || googleErr.partialText || "";
        return {
          status: partialText ? "partial" : "unavailable",
          text: partialText,
          engine: partialText ? "Partial Translation" : null,
          error: `Translation unavailable (${mmErr.message}).`,
          aborted: false
        };
      }
    }
  }

  return { translate, cancel, getLatestRequestId: () => latestRequestId };
}

// ============================================================================
// Browser DOM Wiring
// ============================================================================
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const sourceLangEl = document.getElementById("source-lang");
    const targetLangEl = document.getElementById("target-lang");
    const sourceTextEl = document.getElementById("source-text");
    const targetTextEl = document.getElementById("target-text");
    const detectedLangEl = document.getElementById("detected-lang");
    const swapBtn = document.getElementById("swap-btn");
    const copyBtn = document.getElementById("copy-btn");
    const speakBtn = document.getElementById("speak-btn");
    const micBtn = document.getElementById("mic-btn");
    const clearBtn = document.getElementById("clear-btn");
    const exportSubtitlesBtn = document.getElementById("export-subtitles-btn");
    const historyListEl = document.getElementById("history-list");
    const exportHistoryBtn = document.getElementById("export-history-btn");
    const clearHistoryBtn = document.getElementById("clear-history-btn");
    const charCountEl = document.getElementById("char-count");
    const statusBannerEl = document.getElementById("status-banner");
    const statusMsgEl = document.getElementById("status-msg");
    const providerBadgeEl = document.getElementById("provider-badge");
    const translationBadgeEl = document.getElementById("translation-status");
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

    const translator = createTranslator();

    let debounceTimer = null;
    let recognition = null;
    let isListening = false;
    let activeMediaUrl = null;
    let paletteMode = "source";
    let activeSubtitleDoc = null;
    let activeSubtitleFileName = "";
    let activeTranslatedCues = null;
    let activeSubtitleRunId = 0;
    let historyEnabled = isHistoryEnabled();
    let currentAvatarPath = null;

    const identityApi = getNvmIdentityApi();
    const identity = identityApi && typeof identityApi.createIdentityClient === "function"
      ? identityApi.createIdentityClient()
      : null;

    function normalizeSelectLangCode(code, selectEl, fallback = "auto") {
      if (!code || !selectEl) return fallback;
      const raw = String(code).trim();
      const lower = raw.toLowerCase();
      const aliases = { zh: "zh-CN", "zh-hans": "zh-CN", "zh-hant": "zh-TW", iw: "he", in: "id", fil: "tl" };
      const mapped = aliases[lower] || raw;
      const options = Array.from(selectEl.options);
      const exact = options.find((o) => o.value.toLowerCase() === mapped.toLowerCase());
      if (exact) return exact.value;
      const base = mapped.split(/[-_]/)[0].toLowerCase();
      const baseMapped = aliases[base] || base;
      const baseMatch = options.find((o) => o.value.toLowerCase() === baseMapped.toLowerCase());
      return baseMatch ? baseMatch.value : fallback;
    }

    function setBannerStatus(msg, level = "ok", badgeText = null, providerText = null) {
      if (statusMsgEl) statusMsgEl.textContent = msg;
      if (statusBannerEl) {
        statusBannerEl.classList.remove("status-warn", "status-error", "status-ok");
        statusBannerEl.classList.add(`status-${level}`);
      }
      if (translationBadgeEl && badgeText) {
        translationBadgeEl.textContent = badgeText;
      }
      if (providerBadgeEl && providerText !== null) {
        providerBadgeEl.textContent = providerText;
      }
    }

    function populateLanguages() {
      if (!sourceLangEl || !targetLangEl) return;
      const fragSource = document.createDocumentFragment();
      const fragTarget = document.createDocumentFragment();

      // Restore Auto-Detect on source language dropdown
      fragSource.appendChild(new Option("Auto-Detect", "auto"));

      LANGUAGES.forEach(({ code, name, native }) => {
        const label = `${name} (${native})`;
        fragSource.appendChild(new Option(label, code));
        fragTarget.appendChild(new Option(label, code));
      });

      sourceLangEl.innerHTML = "";
      targetLangEl.innerHTML = "";
      sourceLangEl.appendChild(fragSource);
      targetLangEl.appendChild(fragTarget);

      sourceLangEl.value = "en";
      targetLangEl.value = "es";
    }

    function updateCharCount() {
      if (!charCountEl || !sourceTextEl) return;
      const len = sourceTextEl.value.length;
      if (len > LONG_DOC_WARNING_CHARS) {
        charCountEl.textContent = `${len} chars (>5000: chunked batching)`;
        charCountEl.classList.add("char-warn");
      } else {
        charCountEl.textContent = `${len} chars`;
        charCountEl.classList.remove("char-warn");
      }
    }

    async function translateSubtitlesDoc() {
      if (!activeSubtitleDoc || !sourceLangEl || !targetLangEl || !targetTextEl) return;
      const runId = ++activeSubtitleRunId;
      const docSnapshot = activeSubtitleDoc;
      const src = sourceLangEl.value;
      const tgt = targetLangEl.value;
      const glossary = loadGlossary();
      const startTime = performance.now();

      setBannerStatus(`Translating ${docSnapshot.cues.length} subtitle cues (preserving timestamps)...`, "ok", "TRANSLATING", "PROVIDER: PENDING");
      const translatedCues = [];
      const enginesUsed = new Set();
      const cueWarnings = new Set();

      for (let i = 0; i < docSnapshot.cues.length; i++) {
        if (runId !== activeSubtitleRunId) return;
        const cue = docSnapshot.cues[i];
        const res = await translator.translate({ text: cue.text, src, tgt, glossary });
        if (res.aborted || runId !== activeSubtitleRunId) return;
        if (res.status === "rejected" || (res.quality && res.quality.outcome === "REJECT")) {
          const reason = res.error || (res.quality ? res.quality.reasons.join(" ") : "Rejected invalid output.");
          setBannerStatus(`Subtitle cue ${i + 1} rejected (${res.engine || "unknown"}): ${reason}`, "error", "REJECTED", res.engine ? `PROVIDER: ${res.engine.toUpperCase()}` : "PROVIDER: —");
          return;
        }
        if (res.status === "unavailable") {
          targetTextEl.value = "";
          activeTranslatedCues = null;
          setBannerStatus(res.error || "Subtitle translation unavailable.", "error", "UNAVAILABLE", "PROVIDER: —");
          return;
        }
        if (res.engine) enginesUsed.add(res.engine);
        if (res.status === "partial") {
          cueWarnings.add(res.error || `Subtitle cue ${i + 1} was only partially translated.`);
        }
        if (res.quality && res.quality.outcome === "WARN") {
          res.quality.reasons.forEach((r) => cueWarnings.add(r));
        }
        if (Array.isArray(res.glossaryWarnings) && res.glossaryWarnings.length > 0) {
          cueWarnings.add(`Glossary warning: ${res.glossaryWarnings.length} protected term placeholder(s) lost or corrupted (${res.glossaryWarnings.join(", ")})`);
        }
        translatedCues.push(res.text);
      }

      if (runId !== activeSubtitleRunId) return;
      activeTranslatedCues = translatedCues;
      targetTextEl.value = exportSubtitles(docSnapshot, translatedCues);
      if (latencyBadgeEl) latencyBadgeEl.textContent = `${Math.round(performance.now() - startTime)}ms`;
      const providerSummary = enginesUsed.size > 0 ? Array.from(enginesUsed).join(" / ") : "Unknown";
      const warnSuffix = cueWarnings.size > 0 ? ` — Warning: ${Array.from(cueWarnings).join(" ")}` : "";
      setBannerStatus(
        `Translated ${translatedCues.length} subtitle cues via ${providerSummary} with timestamps intact.${warnSuffix}`,
        cueWarnings.size > 0 ? "warn" : "ok",
        cueWarnings.size > 0 ? "WARN · SUBTITLES" : "SUBTITLES READY",
        `PROVIDER: ${providerSummary.toUpperCase()}`
      );
    }

    async function translateText() {
      if (!sourceTextEl || !targetTextEl || !sourceLangEl || !targetLangEl) return;

      if (activeSubtitleDoc) {
        await translateSubtitlesDoc();
        return;
      }

      const text = sourceTextEl.value.trim();
      if (!text) {
        targetTextEl.value = "";
        if (detectedLangEl) detectedLangEl.textContent = "SOURCE";
        setBannerStatus("Ready.", "ok", "READY", "PROVIDER: —");
        if (latencyBadgeEl) latencyBadgeEl.textContent = "0ms";
        return;
      }

      const src = sourceLangEl.value;
      const tgt = targetLangEl.value;

      if (text.length > LONG_DOC_WARNING_CHARS) {
        const chunks = chunkText(text, GOOGLE_CHUNK_SIZE);
        setBannerStatus(`Long document (${text.length} chars > 5000): translating in ${chunks.length} batches...`, "warn", "CHUNKING", "PROVIDER: PENDING");
      } else {
        setBannerStatus("Translating...", "ok", "TRANSLATING", "PROVIDER: PENDING");
      }

      const startTime = performance.now();
      const result = await translator.translate({ text, src, tgt, glossary: loadGlossary() });

      if (result.aborted) return;

      if (latencyBadgeEl) latencyBadgeEl.textContent = `${Math.round(performance.now() - startTime)}ms`;

      if (result.status === "identical") {
        targetTextEl.value = result.text;
        setBannerStatus("Source and target languages are identical.", "warn", "IDENTICAL", "PROVIDER: NONE");
        return;
      }

      if (result.status === "rejected" || (result.quality && result.quality.outcome === "REJECT")) {
        const reason = result.error || (result.quality ? result.quality.reasons.join(" ") : "Invalid translation response.");
        setBannerStatus(
          `Translation rejected (${result.engine || "unknown"}): ${reason}`,
          "error",
          "REJECTED",
          result.engine ? `PROVIDER: ${result.engine.toUpperCase()}` : "PROVIDER: —"
        );
        return;
      }

      if (result.status === "unavailable") {
        targetTextEl.value = "";
        setBannerStatus(result.error || "Translation unavailable.", "error", "UNAVAILABLE", "PROVIDER: —");
        return;
      }

      if (result.status === "phrasebook") {
        targetTextEl.value = result.text;
        setBannerStatus("Provider: Offline Phrasebook (limited vocabulary)", "warn", "PHRASEBOOK", "PROVIDER: OFFLINE PHRASEBOOK");
        return;
      }

      if (result.status === "partial") {
        targetTextEl.value = result.text;
        const partialEngine = result.engine || "Partial Translation";
        setBannerStatus(
          result.error || "Translation partially completed; some chunks failed.",
          "warn",
          "PARTIAL",
          `PROVIDER: ${partialEngine.toUpperCase()}`
        );
        return;
      }

      const quality = result.quality || validateTranslationQuality(text, result.text, src, tgt, result.engine);
      if (quality.outcome === "REJECT") {
        setBannerStatus(
          `Translation rejected (${result.engine || "unknown"}): ${quality.reasons.join(" ")}`,
          "error",
          "REJECTED",
          result.engine ? `PROVIDER: ${result.engine.toUpperCase()}` : "PROVIDER: —"
        );
        return;
      }

      targetTextEl.value = result.text;
      if (detectedLangEl) {
        detectedLangEl.textContent = result.detectedLang
          ? `DETECTED: ${result.detectedLang.toUpperCase()}`
          : "SOURCE";
      }

      const engineName = result.engine || "Unknown";
      const glossaryWarnings = Array.isArray(result.glossaryWarnings) ? result.glossaryWarnings : [];
      const hasGlossaryWarnings = glossaryWarnings.length > 0;
      const isWarn = quality.outcome === "WARN" || text.length > LONG_DOC_WARNING_CHARS || hasGlossaryWarnings;
      const batchNote = result.chunkCount > 1 ? ` (${result.chunkCount} chunks)` : "";
      const longWarn = text.length > LONG_DOC_WARNING_CHARS ? " — >5000 char document chunked" : "";
      const glossaryWarn = hasGlossaryWarnings
        ? ` — Glossary warning: ${glossaryWarnings.length} protected term placeholder(s) lost or corrupted (${glossaryWarnings.join(", ")})`
        : "";
      const warnSuffix = quality.reasons.length > 0 ? ` — Warning: ${quality.reasons.join(" ")}` : "";
      const badge = (quality.outcome === "WARN" || hasGlossaryWarnings)
        ? `WARN · ${engineName.toUpperCase()}`
        : engineName.toUpperCase();
      setBannerStatus(
        `Provider: ${engineName}${batchNote}${longWarn}${glossaryWarn}${warnSuffix}`,
        isWarn ? "warn" : "ok",
        badge,
        `PROVIDER: ${engineName.toUpperCase()}`
      );
      saveHistory({ src: result.detectedLang || src, tgt, source: text, target: result.text, engine: result.engine, ts: Date.now() });
    }

    function getHistory() {
      try {
        const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
        const arr = Array.isArray(parsed) ? parsed : [];
        return arr.filter((item) => item && typeof item === "object" && !Array.isArray(item));
      } catch {
        return [];
      }
    }

    function saveHistory(entry) {
      if (!historyEnabled) {
        return;
      }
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
      if (identity && identity.getSession()) {
        identity.insertTranslationHistory(entry, { historyEnabled }).catch(() => {});
      }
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
        li.innerHTML = formatHistoryItemHtml(item);
        li.addEventListener("click", () => {
          clearTimeout(debounceTimer);
          translator.cancel();
          activeSubtitleRunId++;
          activeSubtitleDoc = null;
          activeTranslatedCues = null;
          if (exportSubtitlesBtn) exportSubtitlesBtn.classList.add("hidden");
          if (sourceLangEl) sourceLangEl.value = normalizeSelectLangCode(item.src, sourceLangEl, "auto");
          if (targetLangEl) targetLangEl.value = normalizeSelectLangCode(item.tgt, targetLangEl, "es");
          if (sourceTextEl) sourceTextEl.value = item.source;
          if (targetTextEl) targetTextEl.value = item.target;
          updateCharCount();
        });
        historyListEl.appendChild(li);
      });
    }

    if (sourceTextEl) {
      sourceTextEl.addEventListener("input", () => {
        if (activeSubtitleDoc) {
          activeSubtitleRunId++;
          activeSubtitleDoc = null;
          activeTranslatedCues = null;
          if (exportSubtitlesBtn) exportSubtitlesBtn.classList.add("hidden");
        }
        updateCharCount();
        clearTimeout(debounceTimer);
        if (!sourceTextEl.value.trim()) {
          translator.cancel();
          if (targetTextEl) targetTextEl.value = "";
          if (detectedLangEl) detectedLangEl.textContent = "SOURCE";
          setBannerStatus("Ready.", "ok", "READY", "PROVIDER: —");
          return;
        }
        debounceTimer = setTimeout(translateText, 450);
      });
    }

    const onLangSelectChange = () => {
      clearTimeout(debounceTimer);
      translator.cancel();
      return translateText();
    };
    if (sourceLangEl) sourceLangEl.addEventListener("change", onLangSelectChange);
    if (targetLangEl) targetLangEl.addEventListener("change", onLangSelectChange);

    if (swapBtn) {
      swapBtn.addEventListener("click", () => {
        if (!sourceLangEl || !targetLangEl) return;
        const guard = canSwapLanguages(sourceLangEl.value, targetLangEl.value);
        if (!guard.ok) {
          setBannerStatus(guard.reason, "warn", "WARNING");
          return;
        }
        const tmpLang = sourceLangEl.value;
        sourceLangEl.value = targetLangEl.value;
        targetLangEl.value = tmpLang;

        if (sourceTextEl && targetTextEl && targetTextEl.value && !activeSubtitleDoc) {
          const tmpText = sourceTextEl.value;
          sourceTextEl.value = targetTextEl.value;
          targetTextEl.value = tmpText;
          updateCharCount();
        }
        clearTimeout(debounceTimer);
        translator.cancel();
        translateText();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!targetTextEl || !targetTextEl.value.trim()) {
          setBannerStatus("Nothing to copy yet. Translate some text first.", "warn");
          return;
        }
        try {
          await navigator.clipboard.writeText(targetTextEl.value);
          setBannerStatus("Copied to clipboard!", "ok");
        } catch {
          targetTextEl.select();
          document.execCommand("copy");
          setBannerStatus("Copied to clipboard!", "ok");
        }
      });
    }

    if (speakBtn) {
      speakBtn.addEventListener("click", () => {
        if (!targetTextEl || !targetTextEl.value.trim()) {
          setBannerStatus("Nothing to speak yet. Translate some text first.", "warn");
          return;
        }
        if (!("speechSynthesis" in window)) {
          setBannerStatus("Text-to-speech not supported in this browser.", "warn");
          return;
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(targetTextEl.value);
        if (targetLangEl) utterance.lang = targetLangEl.value;
        window.speechSynthesis.speak(utterance);
        setBannerStatus("Speaking...", "ok");
      });
    }

    if (micBtn) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        micBtn.disabled = true;
        micBtn.title = "Voice input not supported in this browser";
      } else {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;

        let finalTranscript = "";
        recognition.onresult = (event) => {
          let interimTranscript = "";
          let hasFinal = false;
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              finalTranscript += res[0].transcript;
              hasFinal = true;
            } else {
              interimTranscript += res[0].transcript;
            }
          }
          if (sourceTextEl) {
            sourceTextEl.value = (finalTranscript + interimTranscript).trim();
            updateCharCount();
            if (hasFinal) {
              clearTimeout(debounceTimer);
              translator.cancel();
              translateText();
            }
          }
        };

        recognition.onend = () => {
          isListening = false;
          micBtn.classList.remove("listening");
        };

        recognition.onerror = (event) => {
          isListening = false;
          micBtn.classList.remove("listening");
          const code = event && event.error ? String(event.error) : "";
          let voiceErrMsg = "Voice input error: check microphone permissions and audio device, then try again.";
          if (code === "not-allowed" || code === "service-not-allowed") {
            voiceErrMsg = "Voice input blocked: allow microphone access in your browser settings and try again.";
          } else if (code === "no-speech") {
            voiceErrMsg = "Voice input: no speech detected. Speak closer to the microphone and try again.";
          } else if (code === "audio-capture") {
            voiceErrMsg = "Voice input error: no microphone detected. Check your audio input device.";
          } else if (code === "network") {
            voiceErrMsg = "Voice input error: speech recognition network error. Check your connection and try again.";
          }
          setBannerStatus(voiceErrMsg, "error");
        };

        micBtn.addEventListener("click", () => {
          if (isListening) {
            recognition.stop();
          } else {
            const voiceCfg = resolveVoiceInputLang(sourceLangEl ? sourceLangEl.value : "en", navigator.language || "en-US");
            recognition.lang = voiceCfg.lang;
            finalTranscript = sourceTextEl && sourceTextEl.value.trim() ? sourceTextEl.value.trim() + " " : "";
            try {
              recognition.start();
              isListening = true;
              micBtn.classList.add("listening");
              setBannerStatus(voiceCfg.warning || "Listening...", voiceCfg.warning ? "warn" : "ok");
            } catch {
              setBannerStatus("Could not start voice input: check microphone permissions or reload the page.", "error");
            }
          }
        });
      }
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        clearTimeout(debounceTimer);
        translator.cancel();
        activeSubtitleRunId++;
        activeSubtitleDoc = null;
        activeTranslatedCues = null;
        if (exportSubtitlesBtn) exportSubtitlesBtn.classList.add("hidden");
        if (sourceTextEl) sourceTextEl.value = "";
        if (targetTextEl) targetTextEl.value = "";
        if (detectedLangEl) detectedLangEl.textContent = "SOURCE";
        updateCharCount();
        setBannerStatus("Ready.", "ok", "READY", "PROVIDER: —");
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
      clearTimeout(debounceTimer);
      translator.cancel();
      activeSubtitleRunId++;
      activeSubtitleDoc = null;
      activeTranslatedCues = null;
      if (exportSubtitlesBtn) exportSubtitlesBtn.classList.add("hidden");

      const name = file.name || "media";
      const ext = name.split(".").pop().toLowerCase();
      const audioExts = ["mp3", "wav", "ogg", "m4a", "aac", "flac", "opus"];
      const videoExts = ["mp4", "webm", "mov", "mkv", "avi"];
      const isAudio = (file.type && file.type.startsWith("audio/")) || audioExts.includes(ext);
      const isVideo = (file.type && file.type.startsWith("video/")) || videoExts.includes(ext);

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
        setBannerStatus(`Loaded ${name} — enter transcript to translate.`, "ok");
        return;
      }

      if (ext === "srt" || ext === "vtt") {
        const raw = await file.text();
        try {
          activeSubtitleDoc = parseSubtitles(raw, ext);
        } catch (err) {
          setBannerStatus(err && err.message ? err.message : "Invalid subtitle file.", "error", "INVALID SUBTITLES");
          return;
        }
        activeSubtitleFileName = name;
        if (exportSubtitlesBtn) exportSubtitlesBtn.classList.remove("hidden");
        if (sourceTextEl) {
          sourceTextEl.value = activeSubtitleDoc.cues.map((c) => c.text).join("\n\n");
          updateCharCount();
        }
        await translateSubtitlesDoc();
        return;
      }

      if (["txt", "md", "json"].includes(ext) || file.type.startsWith("text/")) {
        const raw = await file.text();
        const extracted = ext === "json" ? extractJsonText(raw) : raw;
        if (sourceTextEl) {
          sourceTextEl.value = extracted;
          updateCharCount();
          translateText();
        }
        setBannerStatus(`Loaded ${name}${extracted.length > LONG_DOC_WARNING_CHARS ? " (>5000 chars: chunked mode)" : ""}`, extracted.length > LONG_DOC_WARNING_CHARS ? "warn" : "ok");
        return;
      }

      setBannerStatus(`Unsupported file type: .${ext}`, "error", "UNSUPPORTED");
    }

    if (mediaUploadBtn && mediaUploadEl) {
      mediaUploadBtn.addEventListener("click", () => mediaUploadEl.click());
      mediaUploadEl.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) return handleMediaFile(file);
      });
    }

    if (mediaClearBtn) {
      mediaClearBtn.addEventListener("click", clearMediaPreview);
    }

    if (exportSubtitlesBtn) {
      exportSubtitlesBtn.addEventListener("click", () => {
        if (!activeSubtitleDoc) return;
        const output = exportSubtitles(activeSubtitleDoc, activeTranslatedCues);
        const ext = activeSubtitleDoc.format;
        const base = activeSubtitleFileName.replace(/\.(srt|vtt)$/i, "") || "subtitles";
        const tgt = targetLangEl ? targetLangEl.value : "translated";
        const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${base}.${tgt}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setBannerStatus(`Exported ${base}.${tgt}.${ext} with timestamps preserved.`, "ok");
      });
    }

    // --- Language Palette (Ctrl+K) ---
    let paletteActiveIndex = -1;

    function updatePaletteActiveItem() {
      if (!paletteListEl) return;
      const items = Array.from(paletteListEl.querySelectorAll(".palette-item"));
      items.forEach((item, idx) => {
        const isActive = idx === paletteActiveIndex;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-selected", isActive ? "true" : "false");
        if (isActive && typeof item.scrollIntoView === "function") item.scrollIntoView({ block: "nearest" });
      });
    }

    function renderPaletteList(query = "") {
      if (!paletteListEl) return;
      paletteActiveIndex = -1;
      const q = query.trim().toLowerCase();
      const sourceOptions = paletteMode === "source"
        ? [{ code: "auto", name: "Auto-Detect", native: "Detect" }, ...LANGUAGES]
        : LANGUAGES;
      const filtered = sourceOptions.filter(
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
      langPaletteEl.setAttribute("aria-hidden", "false");
      if (paletteSearchEl) {
        paletteSearchEl.value = "";
        renderPaletteList("");
        paletteSearchEl.focus();
      }
    }

    function closePalette() {
      if (!langPaletteEl) return;
      langPaletteEl.classList.add("hidden");
      langPaletteEl.setAttribute("aria-hidden", "true");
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
      paletteSearchEl.addEventListener("keydown", (e) => {
        if (!paletteListEl) return;
        const items = Array.from(paletteListEl.querySelectorAll(".palette-item"));
        if (items.length === 0) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          paletteActiveIndex = (paletteActiveIndex + 1) % items.length;
          updatePaletteActiveItem();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          paletteActiveIndex = paletteActiveIndex <= 0 ? items.length - 1 : paletteActiveIndex - 1;
          updatePaletteActiveItem();
        } else if (e.key === "Enter") {
          e.preventDefault();
          const target = items[paletteActiveIndex >= 0 ? paletteActiveIndex : 0];
          if (target) target.click();
        }
      });
    }
    if (paletteModeSourceBtn && paletteModeTargetBtn) {
      paletteModeSourceBtn.addEventListener("click", () => {
        paletteMode = "source";
        paletteModeSourceBtn.classList.add("active");
        paletteModeTargetBtn.classList.remove("active");
        renderPaletteList(paletteSearchEl ? paletteSearchEl.value : "");
      });
      paletteModeTargetBtn.addEventListener("click", () => {
        paletteMode = "target";
        paletteModeTargetBtn.classList.add("active");
        paletteModeSourceBtn.classList.remove("active");
        renderPaletteList(paletteSearchEl ? paletteSearchEl.value : "");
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
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setBannerStatus("Exported translation history as JSON.", "ok");
      });
    }

    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", () => {
        localStorage.removeItem(HISTORY_KEY);
        renderHistory();
        if (identity && identity.getSession()) {
          identity.clearTranslationHistory().catch(() => {});
        }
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
        li.innerHTML = formatGlossaryItemHtml(entry);
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn-ghost btn-sm";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
          const next = loadGlossary().filter((_, i) => i !== idx);
          saveGlossary(next);
          renderGlossary();
          if (identity && identity.getSession()) {
            identity.deleteGlossaryTerm(entry.source).catch(() => {});
          }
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
        if (identity && identity.getSession()) {
          identity.upsertGlossaryTerms([{ source, target }]).catch(() => {});
        }
      });
    }

    // Unified Identity Account & Profile Modal Wiring
    const accountTrigger = document.getElementById("account-trigger");
    const accountTriggerLabel = document.getElementById("account-trigger-label");
    const headerAvatarImg = document.getElementById("header-avatar-img");
    const accountModal = document.getElementById("account-modal");
    const accountModalClose = document.getElementById("account-modal-close");
    const accountStatusMsg = document.getElementById("account-status-msg");
    const accountUnconfiguredNote = document.getElementById("account-unconfigured-note");
    const accountAuthSection = document.getElementById("account-auth-section");
    const accountProfileSection = document.getElementById("account-profile-section");
    const authTabLogin = document.getElementById("auth-tab-login");
    const authTabRegister = document.getElementById("auth-tab-register");
    const authTabReset = document.getElementById("auth-tab-reset");
    const authLoginForm = document.getElementById("auth-login-form");
    const authRegisterForm = document.getElementById("auth-register-form");
    const authResetForm = document.getElementById("auth-reset-form");
    const loginEmailEl = document.getElementById("login-email");
    const loginPasswordEl = document.getElementById("login-password");
    const authRememberMeEl = document.getElementById("auth-remember-me");
    const registerEmailEl = document.getElementById("register-email");
    const registerPasswordEl = document.getElementById("register-password");
    const registerDisplayNameEl = document.getElementById("register-display-name");
    const registerRememberMeEl = document.getElementById("register-remember-me");
    const resetEmailEl = document.getElementById("reset-email");
    const profileAvatarImg = document.getElementById("profile-avatar-img");
    const profileAvatarFallback = document.getElementById("profile-avatar-fallback");
    const profileAvatarInput = document.getElementById("profile-avatar-input");
    const profileForm = document.getElementById("profile-form");
    const profileUsernameEl = document.getElementById("profile-username");
    const profileDisplayNameEl = document.getElementById("profile-display-name");
    const profileBioEl = document.getElementById("profile-bio");
    const historyEnabledToggle = document.getElementById("history-enabled-toggle");
    const accountMigrationSection = document.getElementById("account-migration-section");
    const migrationPreviewText = document.getElementById("migration-preview-text");
    const migrateConsentCheckbox = document.getElementById("migrate-consent-checkbox");
    const migrateStartBtn = document.getElementById("migrate-start-btn");
    const migrationStatusEl = document.getElementById("migration-status");
    const logoutLocalBtn = document.getElementById("logout-local-btn");
    const logoutGlobalBtn = document.getElementById("logout-global-btn");
    const resendConfirmBtn = document.getElementById("resend-confirm-btn");
    const profileAvatarRemoveBtn = document.getElementById("profile-avatar-remove-btn");
    const accountNewPasswordEl = document.getElementById("account-new-password");
    const accountUpdatePasswordBtn = document.getElementById("account-update-password-btn");
    const accountNewEmailEl = document.getElementById("account-new-email");
    const accountUpdateEmailBtn = document.getElementById("account-update-email-btn");
    const accountExportBtn = document.getElementById("account-export-btn");
    const accountDeleteBtn = document.getElementById("account-delete-btn");

    function setAccountStatus(msg = "", isError = false) {
      if (!accountStatusMsg) return;
      if (!msg) {
        accountStatusMsg.textContent = "";
        accountStatusMsg.classList.add("hidden");
        accountStatusMsg.classList.remove("is-error");
        return;
      }
      accountStatusMsg.textContent = msg;
      accountStatusMsg.classList.remove("hidden");
      accountStatusMsg.classList.toggle("is-error", Boolean(isError));
    }

    function setAuthTab(tab) {
      const tabs = [
        [authTabLogin, authLoginForm, "login"],
        [authTabRegister, authRegisterForm, "register"],
        [authTabReset, authResetForm, "reset"]
      ];
      tabs.forEach(([btn, form, key]) => {
        const active = key === tab;
        if (btn) {
          btn.classList.toggle("active", active);
          if (typeof btn.setAttribute === "function") btn.setAttribute("aria-selected", active ? "true" : "false");
        }
        if (form) form.classList.toggle("hidden", !active);
      });
    }

    function updateAvatarImages(url, label = "?") {
      const initial = String(label || "?").trim().charAt(0).toUpperCase() || "?";
      if (profileAvatarFallback) profileAvatarFallback.textContent = initial;
      if (url) {
        if (profileAvatarImg) {
          profileAvatarImg.src = url;
          profileAvatarImg.classList.remove("hidden");
        }
        if (profileAvatarFallback) profileAvatarFallback.classList.add("hidden");
        if (headerAvatarImg) {
          headerAvatarImg.src = url;
          headerAvatarImg.classList.remove("hidden");
        }
      } else {
        if (profileAvatarImg) {
          profileAvatarImg.removeAttribute("src");
          profileAvatarImg.classList.add("hidden");
        }
        if (profileAvatarFallback) profileAvatarFallback.classList.remove("hidden");
        if (headerAvatarImg) {
          headerAvatarImg.removeAttribute("src");
          headerAvatarImg.classList.add("hidden");
        }
      }
    }

    function updateMigrationPreview() {
      if (!accountMigrationSection || !migrationPreviewText) return;
      const signedIn = Boolean(identity && identity.getSession());
      let migrated = false;
      try {
        migrated = localStorage.getItem(MIGRATED_FLAG_KEY) === "1";
      } catch {
        migrated = false;
      }
      const localGlossary = loadGlossary();
      const localHistory = getHistory();
      if (!signedIn || migrated || (localGlossary.length === 0 && localHistory.length === 0)) {
        accountMigrationSection.classList.add("hidden");
        return;
      }
      const historyNote = historyEnabled
        ? `${localHistory.length} translation history item(s)`
        : "0 translation history items (history saving is disabled)";
      migrationPreviewText.textContent = `Found ${localGlossary.length} glossary term(s) and ${historyNote} eligible for cloud migration.`;
      if (migrateStartBtn && migrateConsentCheckbox) {
        migrateStartBtn.disabled = !migrateConsentCheckbox.checked;
      }
      accountMigrationSection.classList.remove("hidden");
    }

    function renderAccountUi() {
      const configured = Boolean(identity && identity.isConfigured());
      const session = identity ? identity.getSession() : null;
      if (historyEnabledToggle) historyEnabledToggle.checked = historyEnabled;

      if (accountUnconfiguredNote) {
        accountUnconfiguredNote.classList.toggle("hidden", configured);
      }

      if (!configured) {
        if (accountAuthSection) accountAuthSection.classList.add("hidden");
        if (accountProfileSection) accountProfileSection.classList.add("hidden");
        if (accountTriggerLabel) accountTriggerLabel.textContent = "Local Mode";
        updateAvatarImages("");
        return;
      }

      if (session) {
        if (accountAuthSection) accountAuthSection.classList.add("hidden");
        if (accountProfileSection) accountProfileSection.classList.remove("hidden");
        const userEmail = session.user && session.user.email ? session.user.email : "Signed In";
        const displayLabel = (profileDisplayNameEl && profileDisplayNameEl.value.trim()) ||
          (profileUsernameEl && profileUsernameEl.value.trim()) ||
          userEmail;
        if (accountTriggerLabel) accountTriggerLabel.textContent = displayLabel;
        updateMigrationPreview();
      } else {
        if (accountAuthSection) accountAuthSection.classList.remove("hidden");
        if (accountProfileSection) accountProfileSection.classList.add("hidden");
        if (accountTriggerLabel) accountTriggerLabel.textContent = "Sign In";
        currentAvatarPath = null;
        updateAvatarImages("");
      }
    }

    async function syncCloudState() {
      if (!identity || !identity.isConfigured() || !identity.getSession()) return;
      try {
        const [profile, prefs, cloudGlossary, cloudHistory] = await Promise.all([
          identity.getProfile().catch(() => null),
          identity.getPreferences().catch(() => null),
          identity.listGlossaryTerms().catch(() => []),
          identity.listTranslationHistory().catch(() => [])
        ]);

        if (profile) {
          if (profileUsernameEl) profileUsernameEl.value = profile.username || "";
          if (profileDisplayNameEl) profileDisplayNameEl.value = profile.display_name || "";
          if (profileBioEl) profileBioEl.value = profile.bio || "";
          currentAvatarPath = profile.avatar_url || null;
          if (profileAvatarRemoveBtn) profileAvatarRemoveBtn.classList.toggle("hidden", !currentAvatarPath);
          if (currentAvatarPath) {
            try {
              const signedUrl = await identity.createAvatarSignedUrl(currentAvatarPath);
              updateAvatarImages(signedUrl, profile.display_name || profile.username || "U");
            } catch {
              updateAvatarImages("", profile.display_name || profile.username || "U");
            }
          } else {
            updateAvatarImages("", profile.display_name || profile.username || "U");
          }
        }

        if (prefs && typeof prefs.babel_history_enabled === "boolean") {
          historyEnabled = prefs.babel_history_enabled;
          setHistoryEnabled(historyEnabled);
          if (historyEnabledToggle) historyEnabledToggle.checked = historyEnabled;
        }

        if (Array.isArray(cloudGlossary) && cloudGlossary.length > 0) {
          const local = loadGlossary();
          const merged = new Map();
          cloudGlossary.forEach((row) => {
            if (row && row.source_term) {
              merged.set(row.source_term.toLowerCase(), { source: row.source_term, target: row.target_term || row.source_term });
            }
          });
          local.forEach((item) => {
            if (item && item.source && !merged.has(item.source.toLowerCase())) {
              merged.set(item.source.toLowerCase(), item);
            }
          });
          saveGlossary(Array.from(merged.values()));
          renderGlossary();
        }

        if (historyEnabled && Array.isArray(cloudHistory) && cloudHistory.length > 0) {
          const localHist = getHistory();
          const cloudMapped = cloudHistory.map((row) => ({
            src: row.source_lang,
            tgt: row.target_lang,
            source: row.source_text,
            target: row.target_text,
            engine: row.engine,
            ts: row.created_at ? Date.parse(row.created_at) : Date.now()
          }));
          const combined = [...cloudMapped, ...localHist].slice(0, MAX_HISTORY);
          try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(combined));
          } catch {
            // Ignore storage errors
          }
          renderHistory();
        }

        renderAccountUi();
      } catch {
        // Keep UI responsive on partial cloud sync failure
      }
    }

    function openAccountModal() {
      if (!accountModal) return;
      setAccountStatus("");
      renderAccountUi();
      accountModal.classList.remove("hidden");
      if (accountModalClose && typeof accountModalClose.focus === "function") {
        accountModalClose.focus();
      }
    }

    function closeAccountModal() {
      if (!accountModal) return;
      accountModal.classList.add("hidden");
    }

    if (accountTrigger) accountTrigger.addEventListener("click", openAccountModal);
    if (accountModalClose) accountModalClose.addEventListener("click", closeAccountModal);
    if (accountModal) {
      accountModal.addEventListener("click", (e) => {
        if (e.target === accountModal) closeAccountModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && accountModal && !accountModal.classList.contains("hidden")) {
        closeAccountModal();
      }
    });

    if (authTabLogin) authTabLogin.addEventListener("click", () => setAuthTab("login"));
    if (authTabRegister) authTabRegister.addEventListener("click", () => setAuthTab("register"));
    if (authTabReset) authTabReset.addEventListener("click", () => setAuthTab("reset"));

    if (authLoginForm) {
      authLoginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!identity) return;
        setAccountStatus("Signing in...");
        try {
          await identity.signInWithPassword({
            email: String(loginEmailEl ? loginEmailEl.value : "").trim(),
            password: String(loginPasswordEl ? loginPasswordEl.value : ""),
            rememberMe: Boolean(authRememberMeEl && authRememberMeEl.checked)
          });
          setAccountStatus("Signed in successfully.");
          await syncCloudState();
        } catch (err) {
          setAccountStatus(err.message || "Sign in failed.", true);
        }
      });
    }

    if (authRegisterForm) {
      authRegisterForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!identity) return;
        setAccountStatus("Creating account...");
        try {
          const result = await identity.signUp({
            email: String(registerEmailEl ? registerEmailEl.value : "").trim(),
            password: String(registerPasswordEl ? registerPasswordEl.value : ""),
            data: { display_name: String(registerDisplayNameEl ? registerDisplayNameEl.value : "").trim() },
            rememberMe: Boolean(registerRememberMeEl && registerRememberMeEl.checked)
          });
          if (result.confirmationRequired) {
            if (resendConfirmBtn) resendConfirmBtn.classList.remove("hidden");
            setAccountStatus("Account created! Check your email to confirm before signing in.");
          } else {
            if (resendConfirmBtn) resendConfirmBtn.classList.add("hidden");
            setAccountStatus("Account created and signed in.");
            await syncCloudState();
          }
        } catch (err) {
          setAccountStatus(err.message || "Registration failed.", true);
        }
      });
    }

    if (authResetForm) {
      authResetForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!identity) return;
        setAccountStatus("Sending reset link...");
        try {
          await identity.resetPasswordForEmail(String(resetEmailEl ? resetEmailEl.value : "").trim());
          setAccountStatus("Password reset email sent. Check your inbox.");
        } catch (err) {
          setAccountStatus(err.message || "Password reset failed.", true);
        }
      });
    }

    if (profileAvatarInput) {
      profileAvatarInput.addEventListener("change", async (e) => {
        const file = e.target && e.target.files && e.target.files[0];
        if (!file || !identity) return;
        setAccountStatus("Validating and uploading avatar...");
        try {
          const uploaded = await identity.uploadAvatar(file);
          currentAvatarPath = uploaded.path;
          await identity.upsertProfile({
            username: profileUsernameEl ? profileUsernameEl.value : "",
            display_name: profileDisplayNameEl ? profileDisplayNameEl.value : "",
            bio: profileBioEl ? profileBioEl.value : "",
            avatar_url: currentAvatarPath
          });
          updateAvatarImages(uploaded.signedUrl, profileDisplayNameEl ? profileDisplayNameEl.value : "U");
          setAccountStatus("Avatar updated.");
        } catch (err) {
          setAccountStatus(err.message || "Avatar upload failed.", true);
        }
      });
    }

    if (profileForm) {
      profileForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!identity) return;
        setAccountStatus("Saving profile...");
        try {
          await identity.upsertProfile({
            username: profileUsernameEl ? profileUsernameEl.value : "",
            display_name: profileDisplayNameEl ? profileDisplayNameEl.value : "",
            bio: profileBioEl ? profileBioEl.value : "",
            avatar_url: currentAvatarPath
          });
          setAccountStatus("Profile saved.");
          renderAccountUi();
        } catch (err) {
          setAccountStatus(err.message || "Failed to save profile.", true);
        }
      });
    }

    if (historyEnabledToggle) {
      historyEnabledToggle.addEventListener("change", async () => {
        historyEnabled = Boolean(historyEnabledToggle.checked);
        setHistoryEnabled(historyEnabled);
        if (identity && identity.getSession()) {
          try {
            await identity.upsertPreferences({ babel_history_enabled: historyEnabled });
            setAccountStatus(historyEnabled ? "Translation history enabled." : "Translation history paused (local & cloud).");
          } catch (err) {
            setAccountStatus(err.message || "Failed to update preference.", true);
          }
        }
      });
    }

    if (migrateConsentCheckbox) {
      migrateConsentCheckbox.addEventListener("change", () => {
        if (migrateStartBtn) {
          migrateStartBtn.disabled = !migrateConsentCheckbox.checked;
        }
      });
    }

    if (migrateStartBtn) {
      migrateStartBtn.addEventListener("click", async () => {
        if (!identity || !identity.getSession()) return;
        if (migrateConsentCheckbox && !migrateConsentCheckbox.checked) {
          if (migrationStatusEl) migrationStatusEl.textContent = "Please confirm consent before migrating local data.";
          return;
        }
        const localGlossary = loadGlossary();
        const localHistory = historyEnabled ? getHistory() : [];
        migrateStartBtn.disabled = true;
        if (migrationStatusEl) migrationStatusEl.textContent = "Migrating local data to cloud...";
        try {
          const result = await identity.migrateLocalBatch({ glossary: localGlossary, history: localHistory });
          if (!result || !result.verified) {
            throw new Error("Migration could not be verified. Local data preserved.");
          }
          try {
            localStorage.setItem(MIGRATED_FLAG_KEY, "1");
          } catch {
            // Ignore storage errors
          }
          if (migrationStatusEl) {
            migrationStatusEl.textContent = historyEnabled
              ? "Migration verified and complete."
              : "Glossary migration verified and complete (history skipped because history saving is disabled).";
          }
          await syncCloudState();
        } catch (err) {
          if (migrationStatusEl) migrationStatusEl.textContent = `${err.message || "Migration failed."} Local data preserved.`;
          migrateStartBtn.textContent = "Retry Migration";
        } finally {
          migrateStartBtn.disabled = Boolean(migrateConsentCheckbox && !migrateConsentCheckbox.checked);
        }
      });
    }

    if (logoutLocalBtn) {
      logoutLocalBtn.addEventListener("click", async () => {
        if (!identity) return;
        await identity.signOut("local");
        setAccountStatus("Signed out from this device.");
        renderAccountUi();
      });
    }

    if (logoutGlobalBtn) {
      logoutGlobalBtn.addEventListener("click", async () => {
        if (!identity) return;
        await identity.signOut("global");
        setAccountStatus("Signed out from all devices.");
        renderAccountUi();
      });
    }

    if (resendConfirmBtn) {
      resendConfirmBtn.addEventListener("click", async () => {
        if (!identity) return;
        const email = registerEmailEl ? registerEmailEl.value.trim() : "";
        if (!email) { setAccountStatus("Enter your email address first.", true); return; }
        setAccountStatus("Resending confirmation email...");
        try {
          await identity.resendConfirmation(email);
          setAccountStatus("Confirmation email resent.");
        } catch (err) {
          setAccountStatus(err.message || "Could not resend confirmation.", true);
        }
      });
    }

    if (profileAvatarRemoveBtn) {
      profileAvatarRemoveBtn.addEventListener("click", async () => {
        if (!identity) return;
        setAccountStatus("Removing avatar...");
        try {
          await identity.deleteAvatar(currentAvatarPath || "");
          currentAvatarPath = null;
          updateAvatarImages("", profileDisplayNameEl ? profileDisplayNameEl.value : "U");
          profileAvatarRemoveBtn.classList.add("hidden");
          setAccountStatus("Avatar removed.");
        } catch (err) {
          setAccountStatus(err.message || "Failed to remove avatar.", true);
        }
      });
    }

    if (accountUpdatePasswordBtn) {
      accountUpdatePasswordBtn.addEventListener("click", async () => {
        if (!identity) return;
        const pwd = accountNewPasswordEl ? accountNewPasswordEl.value : "";
        if (!pwd || pwd.length < 6) { setAccountStatus("Password must be at least 6 characters.", true); return; }
        setAccountStatus("Updating password...");
        try {
          await identity.updatePassword(pwd);
          if (accountNewPasswordEl) accountNewPasswordEl.value = "";
          setAccountStatus("Password updated.");
        } catch (err) {
          setAccountStatus(err.message || "Password update failed.", true);
        }
      });
    }

    if (accountUpdateEmailBtn) {
      accountUpdateEmailBtn.addEventListener("click", async () => {
        if (!identity) return;
        const em = accountNewEmailEl ? accountNewEmailEl.value.trim() : "";
        if (!em || !em.includes("@")) { setAccountStatus("Enter a valid email address.", true); return; }
        setAccountStatus("Updating email...");
        try {
          await identity.updateEmail(em);
          if (accountNewEmailEl) accountNewEmailEl.value = "";
          setAccountStatus("Email change requested. Confirm via your new inbox.");
        } catch (err) {
          setAccountStatus(err.message || "Email update failed.", true);
        }
      });
    }

    if (accountExportBtn) {
      accountExportBtn.addEventListener("click", async () => {
        try {
          const user = identity ? identity.getUser() : null;
          let profile = null;
          let profileExportWarning = null;
          if (identity && identity.getSession()) {
            try {
              profile = await identity.getProfile();
            } catch (err) {
              profileExportWarning = err && err.message ? err.message : "Could not load cloud profile.";
            }
          }
          const payload = {
            exportedAt: new Date().toISOString(),
            product: "babel-translate",
            user: user ? { id: user.id, email: user.email } : null,
            profile,
            ...(profileExportWarning ? { profileWarning: profileExportWarning } : {}),
            historyEnabled,
            glossary: loadGlossary(),
            history: getHistory()
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "babel-translate-account-export.json";
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          setAccountStatus(
            profileExportWarning
              ? `Local data exported, but cloud profile could not be fetched (${profileExportWarning}).`
              : "Account data exported as JSON.",
            Boolean(profileExportWarning)
          );
        } catch (err) {
          setAccountStatus((err && err.message) || "Failed to export account data.", true);
        }
      });
    }

    if (accountDeleteBtn) {
      accountDeleteBtn.addEventListener("click", async () => {
        if (!identity) return;
        if (!window.confirm("Permanently delete your account, profile, avatar, and all cloud data across all three NVM products? Local browser data is unaffected, and external backups may retain deleted records until rotated.")) {
          return;
        }
        setAccountStatus("Deleting account...");
        try {
          await identity.deleteAccount();
          currentAvatarPath = null;
          setAccountStatus("Account permanently deleted.");
          renderAccountUi();
        } catch (err) {
          setAccountStatus(err.message || "Account deletion failed. You can retry.", true);
        }
      });
    }

    if (identity) {
      identity.onAuthStateChange((event) => {
        if (event === "EXPIRED") {
          setAccountStatus("Your session expired. Switched to local mode — sign in again to sync.", true);
        }
        renderAccountUi();
      });
      identity.restoreSession().then((session) => {
        renderAccountUi();
        if (session) syncCloudState();
      }).catch(() => {
        renderAccountUi();
      });
    } else {
      renderAccountUi();
    }

    populateLanguages();
    updateCharCount();
    renderHistory();
    renderGlossary();
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    LANGUAGES,
    LONG_DOC_WARNING_CHARS,
    escapeHtml,
    formatGlossaryItemHtml,
    formatHistoryItemHtml,
    loadGlossary,
    saveGlossary,
    isHistoryEnabled,
    setHistoryEnabled,
    protectWithGlossary,
    restoreGlossary,
    applyGlossary,
    canSwapLanguages,
    resolveVoiceInputLang,
    offlineFallback,
    chunkText,
    parseSubtitles,
    exportSubtitles,
    fetchWithTimeoutAndRetry,
    validateTranslationQuality,
    createTranslator
  };
}
