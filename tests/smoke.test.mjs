import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const app = require(path.join(root, "app.js"));

test("index.html has no duplicate IDs, includes privacy notice, status banner, and subtitle export", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const duplicates = ids.filter((id, idx) => ids.indexOf(id) !== idx);
  assert.deepEqual(duplicates, [], `Duplicate IDs found: ${duplicates.join(", ")}`);

  // Verify #target-pane does not contain duplicate media-* elements
  const targetPaneMatch = html.match(/id="target-pane"[\s\S]*?<\/article>/);
  assert.ok(targetPaneMatch, "target-pane should exist");
  assert.doesNotMatch(targetPaneMatch[0], /id="media-/);

  assert.match(html, /id="privacy-notice"/);
  assert.match(html, /id="status-banner"/);
  assert.match(html, /id="status-msg"/);
  assert.match(html, /id="export-subtitles-btn"/);
  assert.match(html, /id="export-history-btn"/);
  assert.match(html, /id="translation-status"/);
});

test("app.js removes invented confidence labels and [Offline] echo fallback", () => {
  const js = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.doesNotMatch(js, /High confidence/);
  assert.doesNotMatch(js, /Standard confidence/);
  assert.doesNotMatch(js, /Low confidence/);
  assert.doesNotMatch(js, /\[Offline\]/);
  assert.match(js, /babel-translate-history\.json/);
  assert.match(js, /new Option\("Auto-Detect", "auto"\)/);
});

test("XSS escaping in renderGlossary and renderHistory formatters", () => {
  const payload = `<img src=x onerror=alert(1)><script>alert("xss")</script>`;
  const glossaryHtml = app.formatGlossaryItemHtml({ source: payload, target: `<b>${payload}</b>` });
  assert.doesNotMatch(glossaryHtml, /<img/);
  assert.doesNotMatch(glossaryHtml, /<script/);
  assert.match(glossaryHtml, /&lt;img src=x onerror=alert\(1\)&gt;/);

  const historyHtml = app.formatHistoryItemHtml({
    src: `<svg onload=alert(1)>`,
    tgt: `es">`,
    source: payload,
    target: `hola <script>evil()</script>`
  });
  assert.doesNotMatch(historyHtml, /<svg/);
  assert.doesNotMatch(historyHtml, /<script/);
  assert.doesNotMatch(historyHtml, /<img/);
  assert.match(historyHtml, /&lt;SVG ONLOAD=ALERT\(1\)&gt;/);
  assert.match(historyHtml, /&lt;script&gt;evil\(\)&lt;\/script&gt;/);
});

test("Auto-Detect guards block swap, adapt mic locale, and skip MyMemory", async () => {
  const swapCheck = app.canSwapLanguages("auto", "es");
  assert.equal(swapCheck.ok, false);
  assert.match(swapCheck.reason, /Auto-Detect/);
  assert.equal(app.canSwapLanguages("en", "es").ok, true);

  const micCfg = app.resolveVoiceInputLang("auto", "en-GB");
  assert.equal(micCfg.lang, "en-GB");
  assert.match(micCfg.warning, /Auto-Detect/);

  const requestedUrls = [];
  const translator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      requestedUrls.push(url);
      return { ok: false, status: 500 };
    }
  });

  const res = await translator.translate({ text: "hello world", src: "auto", tgt: "es" });
  assert.equal(res.status, "unavailable");
  assert.equal(res.text, "");
  assert.match(res.error, /MyMemory does not support Auto-Detect/);
  assert.equal(requestedUrls.some((u) => u.includes("mymemory")), false);
});

test("MyMemory non-200 responseStatus inside HTTP 200 JSON is rejected and does not echo [Offline]", async () => {
  const translator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      if (url.includes("translate.googleapis.com")) {
        return { ok: false, status: 500 };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          responseStatus: 429,
          responseDetails: "MYMEMORY WARNING: QUOTA EXCEEDED",
          responseData: { translatedText: "MYMEMORY WARNING: QUOTA EXCEEDED" }
        })
      };
    }
  });

  const res = await translator.translate({ text: "untranslated custom phrase", src: "en", tgt: "es" });
  assert.equal(res.status, "unavailable");
  assert.equal(res.text, "");
  assert.match(res.error, /MyMemory rejected request/);

  // Empty translatedText with responseStatus 200 must also be rejected
  const emptyTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      if (url.includes("translate.googleapis.com")) return { ok: false, status: 500 };
      return {
        ok: true,
        status: 200,
        json: async () => ({ responseStatus: 200, responseData: { translatedText: "" } })
      };
    }
  });
  const emptyRes = await emptyTranslator.translate({ text: "untranslated custom phrase", src: "en", tgt: "es" });
  assert.equal(emptyRes.status, "unavailable");
  assert.equal(emptyRes.text, "");
});

test("Placeholder-based pre/post-translation glossary preservation protects terms across MT", async () => {
  const glossary = [
    { source: "Aether OS", target: "Aether OS" },
    { source: "neural matrix", target: "Matriz Neuronal" }
  ];

  const { maskedText, tokens } = app.protectWithGlossary("Welcome to aether os and the Neural Matrix.", glossary);
  assert.doesNotMatch(maskedText, /aether os/i);
  assert.doesNotMatch(maskedText, /Neural Matrix/i);
  assert.equal(tokens.length, 2);

  let sentToApi = "";
  const translator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      const parsed = new URL(url);
      sentToApi = parsed.searchParams.get("q");
      // Simulate MT translating surrounding words while keeping placeholders (even with added spaces)
      const mt = sentToApi
        .replace("Welcome to", "Bienvenido a")
        .replace("and the", "y la")
        .replace("__BABEL_TERM_0__", "__ BABEL_TERM_0 __");
      return {
        ok: true,
        status: 200,
        json: async () => [[[mt]], null, "en"]
      };
    }
  });

  const res = await translator.translate({
    text: "Welcome to aether os and the Neural Matrix.",
    src: "en",
    tgt: "es",
    glossary
  });
  assert.doesNotMatch(sentToApi, /aether os/i);
  assert.equal(res.status, "ok");
  assert.equal(res.text, "Bienvenido a Aether OS y la Matriz Neuronal.");
});

test("Out-of-order request guard cancels stale request and bounded retry/timeout works", async () => {
  let firstAborted = false;
  let releaseFirst;
  const firstPending = new Promise((r) => { releaseFirst = r; });

  const translator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url, opts) => {
      const q = new URL(url).searchParams.get("q");
      if (q === "first") {
        opts.signal.addEventListener("abort", () => { firstAborted = true; });
        await firstPending;
        return { ok: true, status: 200, json: async () => [[["primero"]], null, "en"] };
      }
      return { ok: true, status: 200, json: async () => [[["segundo"]], null, "en"] };
    }
  });

  const p1 = translator.translate({ text: "first", src: "en", tgt: "es" });
  const p2 = translator.translate({ text: "second", src: "en", tgt: "es" });
  releaseFirst();

  const [r1, r2] = await Promise.all([p1, p2]);
  assert.equal(firstAborted, true);
  assert.equal(r1.aborted, true);
  assert.equal(r2.aborted, false);
  assert.equal(r2.text, "segundo");

  // Bounded retry on transient 503 -> succeeds on 3rd attempt
  let attempts = 0;
  const res = await app.fetchWithTimeoutAndRetry("https://example.test", {
    maxRetries: 2,
    retryDelayMs: 0,
    fetchImpl: async () => {
      attempts++;
      if (attempts < 3) return { ok: false, status: 503 };
      return { ok: true, status: 200 };
    }
  });
  assert.equal(attempts, 3);
  assert.equal(res.ok, true);

  // Timeout via AbortController
  await assert.rejects(
    () =>
      app.fetchWithTimeoutAndRetry("https://example.test", {
        timeoutMs: 20,
        maxRetries: 0,
        retryDelayMs: 0,
        fetchImpl: (_u, opts) =>
          new Promise((_resolve, reject) => {
            opts.signal.addEventListener("abort", () => {
              const e = new Error("Aborted");
              e.name = "AbortError";
              reject(e);
            });
          })
      }),
    /timed out/
  );
});

test("Long document (>5000 chars) chunked batching splits and translates cleanly", async () => {
  const longText = Array.from({ length: 120 }, (_, i) => `Sentence number ${i + 1} is part of a long document.`).join(" ");
  assert.ok(longText.length > app.LONG_DOC_WARNING_CHARS);

  const chunks = app.chunkText(longText, 1500);
  assert.ok(chunks.length >= 4);
  assert.equal(chunks.join(""), longText);

  let apiCalls = 0;
  const translator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      apiCalls++;
      const q = new URL(url).searchParams.get("q");
      return { ok: true, status: 200, json: async () => [[[q]], null, "en"] };
    }
  });

  const res = await translator.translate({ text: longText, src: "en", tgt: "es" });
  assert.equal(res.status, "ok");
  assert.equal(res.chunkCount, apiCalls);
  assert.equal(res.text, longText);

  // Preserve chunk boundary whitespace when MT strips trailing newlines/spaces, and never split inside glossary placeholders
  const spacelessWithGlossary = "A".repeat(1494) + "Aether OS" + "B".repeat(200);
  const { maskedText } = app.protectWithGlossary(spacelessWithGlossary, [{ source: "Aether OS", target: "Aether OS" }]);
  const safeChunks = app.chunkText(maskedText, 1500);
  assert.equal(safeChunks.join(""), maskedText);
  assert.ok(safeChunks.every((c) => !/__BABEL_TERM_\d*$/.test(c)), "chunkText must not split inside a placeholder");

  const paraDoc = `${"Paragraph one sentence. ".repeat(64).trim()}\n\n${"Paragraph two sentence. ".repeat(20).trim()}`;
  const paraTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      const q = new URL(url).searchParams.get("q").trim(); // simulate MT trimming trailing \n\n
      return { ok: true, status: 200, json: async () => [[[q]], null, "en"] };
    }
  });
  const paraRes = await paraTranslator.translate({ text: paraDoc, src: "en", tgt: "es" });
  assert.equal(paraRes.status, "ok");
  assert.ok(paraRes.text.includes("\n\n"), "chunked translation should preserve paragraph breaks stripped by MT");
});

test("SRT and VTT round-trip preserves cue IDs, timestamps, and settings", () => {
  const srtInput = [
    "1",
    "00:00:01,000 --> 00:00:03,500",
    "Hello world",
    "Second line",
    "",
    "2",
    "00:00:04,000 --> 00:00:06,250",
    "Goodbye"
  ].join("\n");

  const parsedSrt = app.parseSubtitles(srtInput, "srt");
  assert.equal(parsedSrt.format, "srt");
  assert.equal(parsedSrt.cues.length, 2);
  assert.equal(parsedSrt.cues[0].id, "1");
  assert.equal(parsedSrt.cues[0].start, "00:00:01,000");
  assert.equal(parsedSrt.cues[0].end, "00:00:03,500");

  const exportedSrt = app.exportSubtitles(parsedSrt, ["Hola mundo\nSegunda línea", "Adiós"]);
  assert.match(exportedSrt, /^1\n00:00:01,000 --> 00:00:03,500\nHola mundo\nSegunda línea\n\n2\n00:00:04,000 --> 00:00:06,250\nAdiós\n$/);

  const vttInput = [
    "WEBVTT - Demo Track",
    "",
    "intro",
    "00:00.500 --> 00:02.000 align:start position:10%",
    "First cue",
    "",
    "00:02.500 --> 00:04.000",
    "Second cue"
  ].join("\n");

  const parsedVtt = app.parseSubtitles(vttInput, "vtt");
  assert.equal(parsedVtt.format, "vtt");
  assert.equal(parsedVtt.header, "WEBVTT - Demo Track");
  assert.equal(parsedVtt.cues.length, 2);
  assert.equal(parsedVtt.cues[0].settings, "align:start position:10%");

  const exportedVtt = app.exportSubtitles(parsedVtt, ["Primer subtítulo", "Segundo subtítulo"]);
  assert.match(exportedVtt, /^WEBVTT - Demo Track\n\nintro\n00:00\.500 --> 00:02\.000 align:start position:10%\nPrimer subtítulo\n\n00:02\.500 --> 00:04\.000\nSegundo subtítulo\n$/);

  const shortHourSrt = "1\n0:00:01,000 --> 0:00:03,000\nHi\n";
  const parsedShort = app.parseSubtitles(shortHourSrt, "srt");
  assert.equal(parsedShort.cues.length, 1);
  assert.equal(parsedShort.cues[0].start, "0:00:01,000");
});

test("chunkText never splits UTF-16 surrogate pairs and every chunk passes encodeURIComponent", () => {
  const input = "a" + "🚀".repeat(800);
  const chunks = app.chunkText(input, 1500);
  assert.ok(chunks.length >= 2);
  assert.equal(chunks.join(""), input);

  for (const chunk of chunks) {
    assert.ok(chunk.length > 0);
    // encodeURIComponent throws URIError on any lone surrogate
    assert.doesNotThrow(() => encodeURIComponent(chunk));
    for (let i = 0; i < chunk.length; i++) {
      const code = chunk.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF) {
        const next = chunk.charCodeAt(i + 1);
        assert.ok(next >= 0xDC00 && next <= 0xDFFF, "High surrogate must be followed by low surrogate");
        i++;
      } else {
        assert.ok(code < 0xDC00 || code > 0xDFFF, "Unexpected lone low surrogate");
      }
    }
  }
});

test("accessible labels, deferred URL revocation, and getHistory array guard are present", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

  assert.match(html, /for="source-text"/);
  assert.match(html, /id="source-text"[\s\S]*?aria-label=/);
  assert.match(html, /for="target-text"/);
  assert.match(html, /id="target-text"[\s\S]*?aria-label=/);
  assert.match(html, /for="palette-search"/);
  assert.match(html, /id="palette-search"[\s\S]*?aria-label=/);

  const deferredMatches = js.match(/setTimeout\(\(\)\s*=>\s*URL\.revokeObjectURL\(url\),\s*1000\)/g) || [];
  assert.ok(deferredMatches.length >= 2);
  assert.match(js, /Array\.isArray\(parsed\)\s*\?\s*parsed\s*:\s*\[\]/);
});


test('glossary single-pass Unicode boundaries prevent self-collision and preserve user __BABEL_TERM_N__', () => {
  const glossary = [
    { source: 'API', target: 'API-Spec' },
    { source: 'API-Spec', target: 'Should-Not-Collide' },
    { source: 'café', target: 'coffee' },
  ];
  const input = 'Use API and __BABEL_TERM_0__ at café, not APIs or décafé.';
  const { maskedText, tokens } = app.protectWithGlossary(input, glossary);
  const restored = app.restoreGlossary(maskedText, tokens);
  assert.equal(restored, 'Use API-Spec and __BABEL_TERM_0__ at coffee, not APIs or décafé.');
});

test('chunkText enforces encodeURIComponent byte budget for CJK and emoji without splitting graphemes', () => {
  const cjk = '漢'.repeat(120); // 120 * 9 = 1080 encoded bytes
  const chunks = app.chunkText(cjk, 450);
  assert.ok(chunks.length >= 3);
  for (const c of chunks) {
    assert.ok(encodeURIComponent(c).length <= 450, `Chunk exceeded 450 encoded bytes: ${encodeURIComponent(c).length}`);
  }
  assert.equal(chunks.join(''), cjk);

  const emojis = '👨‍👩‍👧‍👦'.repeat(20);
  const eChunks = app.chunkText(emojis, 450);
  assert.equal(eChunks.join(''), emojis);
});

test('translator.cancel(), Retry-After, whitespace-only MyMemory rejection, and partial chunk preservation', async () => {
  let attempt = 0;
  const slept = [];
  const translator = app.createTranslator({
    maxRetries: 1,
    retryDelayMs: 50,
    sleepImpl: async (ms) => slept.push(ms),
    fetchImpl: async (url) => {
      attempt++;
      if (url.includes('translate.googleapis.com')) {
        if (attempt === 1) {
          return { ok: false, status: 429, headers: new Map([['retry-after', '1']]) };
        }
        return { ok: true, status: 200, json: async () => [[['Hola', 'Hello']], null, 'en'] };
      }
      return { ok: false, status: 500 };
    },
  });
  const res = await translator.translate({ text: 'Hello', src: 'en', tgt: 'es' });
  assert.equal(res.status, 'ok');
  assert.equal(slept[0], 1000);

  // Whitespace-only MyMemory rejection
  const mmTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      if (url.includes('translate.googleapis.com')) return { ok: false, status: 500 };
      return { ok: true, status: 200, json: async () => ({ responseStatus: 200, responseData: { translatedText: '   ' } }) };
    },
  });
  const mmRes = await mmTranslator.translate({ text: 'Quantum', src: 'en', tgt: 'es' });
  assert.equal(mmRes.status, 'unavailable');

  // Partial chunk preservation when later chunk fails
  let chunkCall = 0;
  const partialTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async () => {
      chunkCall++;
      if (chunkCall === 1) {
        return { ok: true, status: 200, json: async () => [[['Part1 ', 'Part1 ']], null, 'en'] };
      }
      return { ok: false, status: 500 };
    },
  });
  const longText = 'A'.repeat(1900) + ' ' + 'B'.repeat(100);
  const partialRes = await partialTranslator.translate({ text: longText, src: 'auto', tgt: 'es' });
  assert.equal(partialRes.status, 'partial');
  assert.match(partialRes.text, /Part1/);

  // Cancel increments request id
  const beforeId = partialTranslator.getLatestRequestId();
  partialTranslator.cancel();
  assert.equal(partialTranslator.getLatestRequestId(), beforeId + 1);
});

test('parseSubtitles handles leading newlines before WEBVTT, tight SRT cues, trailing EOF, and rejects 0-cue', () => {
  const vtt = '\n\nWEBVTT\n\n00:00:01.000 --> 00:00:02.000\nHello\n\n';
  const parsedVtt = app.parseSubtitles(vtt);
  assert.equal(parsedVtt.format, 'vtt');
  assert.equal(parsedVtt.cues.length, 1);

  const tightSrt = '1\n00:00:01,000 --> 00:00:02,000\nFirst\n2\n00:00:03,000 --> 00:00:04,000\nSecond\n';
  const parsedSrt = app.parseSubtitles(tightSrt, 'srt');
  assert.equal(parsedSrt.cues.length, 2);
  assert.equal(parsedSrt.cues[0].text, 'First');
  assert.equal(parsedSrt.cues[1].text, 'Second');

  assert.throws(() => app.parseSubtitles('NOT A SUBTITLE FILE'), /No valid subtitle cues/);
});

test('loadGlossary recovers from [null] and index.html includes CSP meta', () => {
  const fakeStorage = { getItem: () => JSON.stringify([null, 123, { source: 'AI', target: 'IA' }]) };
  const loaded = app.loadGlossary(fakeStorage);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].source, 'AI');

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /<meta http-equiv="Content-Security-Policy"/i);
  assert.match(html, /id="provider-badge"/);
});

test('validateTranslationQuality accepts valid Hindi, Telugu, Japanese, Arabic, Russian, brand names, tech terms, numbers, and short translations', () => {
  // Hindi, Telugu, Japanese, Arabic, Russian
  assert.equal(app.validateTranslationQuality('Hello world', 'नमस्ते दुनिया', 'en', 'hi', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Hello world', 'నమస్కారం ప్రపంచం', 'en', 'te', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Hello world', 'こんにちは世界', 'en', 'ja', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Hello world', 'مرحبا بالعالم', 'en', 'ar', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Hello world', 'Привет мир', 'en', 'ru', 'Google GTX').outcome, 'ACCEPT');

  // Valid English brand names & URLs preserved
  assert.equal(
    app.validateTranslationQuality('Download Google Chrome at https://google.com', 'https://google.com पर Google Chrome डाउनलोड करें', 'en', 'hi', 'Google GTX').outcome,
    'ACCEPT'
  );
  assert.equal(app.validateTranslationQuality('Apple', 'Apple', 'en', 'hi', 'Google GTX').outcome, 'ACCEPT');

  // Technical terminology preserved
  assert.equal(
    app.validateTranslationQuality('Configure JSON API v2.1', 'JSON API v2.1 को कॉन्फ़िगर करें', 'en', 'hi', 'Google GTX').outcome,
    'ACCEPT'
  );
  assert.equal(app.validateTranslationQuality('HTTP 404', 'HTTP 404', 'en', 'ja', 'Google GTX').outcome, 'ACCEPT');

  // Numeric strings
  assert.equal(app.validateTranslationQuality('12345 67.89 100%', '12345 67.89 100%', 'en', 'hi', 'Google GTX').outcome, 'ACCEPT');

  // Legitimate short translations
  assert.equal(app.validateTranslationQuality('OK', 'OK', 'en', 'ru', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Yes', 'はい', 'en', 'ja', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Good morning', 'Good morning', 'en', 'en', 'None').outcome, 'ACCEPT');
});

test('validateTranslationQuality warns on unchanged prose, non-Latin ASCII-only prose, and MyMemory Test123 incident without auto-rejecting', () => {
  // Unchanged multi-word prose
  const unchanged = app.validateTranslationQuality('Good morning everyone', 'Good morning everyone', 'en', 'es', 'Google GTX');
  assert.equal(unchanged.outcome, 'WARN');
  assert.ok(unchanged.reasons.some((r) => /identical/i.test(r)));

  // Non-Latin targets receiving ASCII-only prose -> WARN (never REJECT)
  for (const tgt of ['hi', 'te', 'ja', 'ar', 'ru']) {
    const res = app.validateTranslationQuality('Good morning everyone', 'good morning everyone', 'en', tgt, 'Google GTX');
    assert.equal(res.outcome, 'WARN', `Expected WARN for ${tgt} ASCII-only prose`);
    assert.ok(res.reasons.some((r) => /non-Latin/i.test(r)));
  }

  // MyMemory Test123 incident -> WARN with visible fallback warning, never REJECT
  const test123 = app.validateTranslationQuality('Hello world', 'Test123', 'en', 'hi', 'MyMemory');
  assert.equal(test123.outcome, 'WARN');
  assert.ok(test123.reasons.some((r) => /MyMemory/i.test(r)));
});

test('validateTranslationQuality rejects empty, whitespace, and malformed responses, and translator wires quality guard', async () => {
  assert.equal(app.validateTranslationQuality('Hello', '', 'en', 'es', 'Google GTX').outcome, 'REJECT');
  assert.equal(app.validateTranslationQuality('Hello', '   \n\t ', 'en', 'es', 'Google GTX').outcome, 'REJECT');
  assert.equal(app.validateTranslationQuality('Hello', null, 'en', 'es', 'Google GTX').outcome, 'REJECT');
  assert.equal(app.validateTranslationQuality('Hello', 'MYMEMORY WARNING: QUOTA EXCEEDED', 'en', 'es', 'MyMemory').outcome, 'REJECT');
  assert.equal(app.validateTranslationQuality('Hello', '<!DOCTYPE html><html><body>502</body></html>', 'en', 'es', 'Google GTX').outcome, 'REJECT');

  // Translator returns WARN quality metadata on MyMemory Test123 fallback
  const mmTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      if (url.includes('translate.googleapis.com')) return { ok: false, status: 500 };
      return {
        ok: true,
        status: 200,
        json: async () => ({ responseStatus: 200, responseData: { translatedText: 'Test123' } })
      };
    }
  });
  const mmRes = await mmTranslator.translate({ text: 'Hello world', src: 'en', tgt: 'hi' });
  assert.equal(mmRes.status, 'ok');
  assert.equal(mmRes.engine, 'MyMemory');
  assert.equal(mmRes.quality.outcome, 'WARN');

  // Translator rejects malformed MyMemory HTML response instead of returning it as ok
  const badMmTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      if (url.includes('translate.googleapis.com')) return { ok: false, status: 500 };
      return {
        ok: true,
        status: 200,
        json: async () => ({ responseStatus: 200, responseData: { translatedText: '<!DOCTYPE html><html>Error</html>' } })
      };
    }
  });
  const badRes = await badMmTranslator.translate({ text: 'Hello world', src: 'en', tgt: 'hi' });
  assert.equal(badRes.status, 'rejected');
  assert.equal(badRes.text, '');
  assert.equal(badRes.quality.outcome, 'REJECT');

  // [object Object] is rejected
  assert.equal(app.validateTranslationQuality('Hello', '[object Object]', 'en', 'es', 'Google GTX').outcome, 'REJECT');

  // Auto-detect resolving to target language should ACCEPT without false-positive identical-text WARN
  const autoSameTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => [[['Good morning everyone', 'Good morning everyone', null, null]], null, 'en']
    })
  });
  const autoSameRes = await autoSameTranslator.translate({ text: 'Good morning everyone', src: 'auto', tgt: 'en' });
  assert.equal(autoSameRes.status, 'ok');
  assert.equal(autoSameRes.quality.outcome, 'ACCEPT');

  // Auto-detect with Google GTX returning a REJECT payload returns rejected (preserving target text in UI)
  const autoRejectTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => [[['   ', 'Hello', null, null]], null, 'en']
    })
  });
  const autoRejectRes = await autoRejectTranslator.translate({ text: 'Hello', src: 'auto', tgt: 'es' });
  assert.equal(autoRejectRes.status, 'rejected');
  assert.equal(autoRejectRes.quality.outcome, 'REJECT');
});

test('DOM wiring updates #provider-badge, #translation-status, #status-banner, preserves #target-text on REJECT, and resets on clear', async () => {
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    const el = {
      id,
      value: '',
      textContent: '',
      innerHTML: '',
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: (node) => {
        if (node && node.value !== undefined) el.options.push(node);
      },
      dispatch: async (ev) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: el });
        }
      }
    };
    return el;
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'clear-btn', 'char-count', 'status-banner', 'status-msg',
    'provider-badge', 'translation-status', 'latency-badge'
  ]) {
    elements.set(id, makeEl(id));
  }

  let fetchScenario = 'google-ok';
  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({
      children: [],
      appendChild(n) { this.children.push(n); }
    }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  // Patch populateLanguages appendChild on frag
  elements.get('source-lang').appendChild = (frag) => {
    elements.get('source-lang').options.push(...(frag.children || []));
  };
  elements.get('target-lang').appendChild = (frag) => {
    elements.get('target-lang').options.push(...(frag.children || []));
  };

  const sandbox = {
    document: mockDocument,
    window: {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async (url) => {
      if (fetchScenario === 'google-ok') {
        return { ok: true, status: 200, json: async () => [[['Hola mundo', 'Hello world']], null, 'en'] };
      }
      if (fetchScenario === 'mymemory-test123') {
        if (url.includes('translate.googleapis.com')) return { ok: false, status: 500 };
        return { ok: true, status: 200, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'Test123' } }) };
      }
      if (fetchScenario === 'reject-html') {
        if (url.includes('translate.googleapis.com')) return { ok: false, status: 500 };
        return { ok: true, status: 200, json: async () => ({ responseStatus: 200, responseData: { translatedText: '<!DOCTYPE html><html>Bad</html>' } }) };
      }
      return { ok: false, status: 500 };
    }
  };

  const code = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  vm.runInNewContext(code, sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) {
    fn();
  }

  const srcEl = elements.get('source-text');
  const tgtEl = elements.get('target-text');
  const providerBadge = elements.get('provider-badge');
  const statusBadge = elements.get('translation-status');
  const banner = elements.get('status-banner');

  elements.get('source-lang').value = 'en';
  elements.get('target-lang').value = 'es';

  // 1. ACCEPT via Google GTX
  fetchScenario = 'google-ok';
  srcEl.value = 'Hello world';
  await elements.get('target-lang').dispatch('change');
  assert.equal(tgtEl.value, 'Hola mundo');
  assert.equal(providerBadge.textContent, 'PROVIDER: GOOGLE GTX');
  assert.equal(statusBadge.textContent, 'GOOGLE GTX');
  assert.ok(banner.classList.contains('status-ok'));

  // 2. WARN via MyMemory Test123 on non-Latin target
  elements.get('target-lang').value = 'hi';
  fetchScenario = 'mymemory-test123';
  srcEl.value = 'Hello again';
  await elements.get('target-lang').dispatch('change');
  assert.equal(tgtEl.value, 'Test123');
  assert.equal(providerBadge.textContent, 'PROVIDER: MYMEMORY');
  assert.equal(statusBadge.textContent, 'WARN · MYMEMORY');
  assert.ok(banner.classList.contains('status-warn'));

  // 3. REJECT preserves prior #target-text value ('Test123')
  fetchScenario = 'reject-html';
  srcEl.value = 'Another sentence';
  await elements.get('target-lang').dispatch('change');
  assert.equal(tgtEl.value, 'Test123');
  assert.equal(statusBadge.textContent, 'REJECTED');
  assert.ok(banner.classList.contains('status-error'));

  // 4. Clear button resets #provider-badge and #target-text
  await elements.get('clear-btn').dispatch('click');
  assert.equal(tgtEl.value, '');
  assert.equal(providerBadge.textContent, 'PROVIDER: —');
  assert.equal(statusBadge.textContent, 'READY');
});

test('DOM wiring for translateSubtitlesDoc surfaces provider warnings and preserves #target-text on cue REJECT', async () => {
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    const el = {
      id,
      value: '',
      textContent: '',
      innerHTML: '',
      files: [],
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: (node) => {
        if (node && node.value !== undefined) el.options.push(node);
      },
      dispatch: async (ev) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: el });
        }
      }
    };
    return el;
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'clear-btn', 'char-count', 'status-banner', 'status-msg',
    'provider-badge', 'translation-status', 'latency-badge',
    'media-upload', 'media-upload-btn', 'export-subtitles-btn'
  ]) {
    elements.set(id, makeEl(id));
  }

  let fetchScenario = 'sub-warn';
  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({
      children: [],
      appendChild(n) { this.children.push(n); }
    }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => {
    elements.get('source-lang').options.push(...(frag.children || []));
  };
  elements.get('target-lang').appendChild = (frag) => {
    elements.get('target-lang').options.push(...(frag.children || []));
  };

  const sandbox = {
    document: mockDocument,
    window: {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async (url) => {
      if (fetchScenario === 'sub-warn') {
        if (url.includes('translate.googleapis.com')) return { ok: false, status: 500 };
        return { ok: true, status: 200, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'Test123' } }) };
      }
      if (fetchScenario === 'sub-reject') {
        if (url.includes('translate.googleapis.com')) {
          return { ok: true, status: 200, json: async () => [[['<!DOCTYPE html><html>Bad</html>', 'Hello']], null, 'en'] };
        }
        return { ok: true, status: 200, json: async () => ({ responseStatus: 200, responseData: { translatedText: 'MYMEMORY WARNING: QUOTA EXCEEDED' } }) };
      }
      return { ok: false, status: 500 };
    }
  };

  const code = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  vm.runInNewContext(code, sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) {
    fn();
  }

  elements.get('source-lang').value = 'en';
  elements.get('target-lang').value = 'hi';

  const srtContent = '1\n00:00:01,000 --> 00:00:02,000\nHello world\n';
  const uploadEl = elements.get('media-upload');
  uploadEl.files = [{
    name: 'sample.srt',
    type: 'text/plain',
    text: async () => srtContent
  }];

  fetchScenario = 'sub-warn';
  await uploadEl.dispatch('change');
  const tgtEl = elements.get('target-text');
  const providerBadge = elements.get('provider-badge');
  const statusBadge = elements.get('translation-status');
  const banner = elements.get('status-banner');

  assert.match(tgtEl.value, /Test123/);
  assert.equal(providerBadge.textContent, 'PROVIDER: MYMEMORY');
  assert.equal(statusBadge.textContent, 'WARN · SUBTITLES');
  assert.ok(banner.classList.contains('status-warn'));

  // Subsequent REJECT on subtitle re-translation preserves previous #target-text
  const prevTarget = tgtEl.value;
  elements.get('target-lang').value = 'es';
  fetchScenario = 'sub-reject';
  await elements.get('target-lang').dispatch('change');
  assert.equal(tgtEl.value, prevTarget);
  assert.equal(statusBadge.textContent, 'REJECTED');
  assert.ok(banner.classList.contains('status-error'));
});

test('validateTranslationQuality accepts CJK, emoji, short translations, brand names, and numbers without false rejection', () => {
  assert.equal(app.validateTranslationQuality('Hello', '你好', 'en', 'zh-CN', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Good morning', 'おはようございます', 'en', 'ja', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('Launch!', '🚀🎉', 'en', 'hi', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('🎉', '🎉', 'en', 'ja', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('iPhone', 'iPhone', 'en', 'hi', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('iPhone 15 Pro', 'iPhone 15 Pro', 'en', 'hi', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('API v2', 'API v2', 'en', 'es', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('$99.99', '$99.99', 'en', 'ar', 'Google GTX').outcome, 'ACCEPT');
  assert.equal(app.validateTranslationQuality('No', 'いいえ', 'en', 'ja', 'Google GTX').outcome, 'ACCEPT');
});

test('Primary REJECT with unavailable fallback preserves #source-text and #target-text across normal, long-text, and VTT subtitles', async () => {
  // 1. Unit level: Google GTX returns REJECT, MyMemory returns HTTP 500 -> status must be 'rejected', not 'unavailable'
  const rejectFallbackDown = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async (url) => {
      if (url.includes('translate.googleapis.com')) {
        return { ok: true, status: 200, json: async () => [[['<!DOCTYPE html><html>502</html>', 'Hello']], null, 'en'] };
      }
      return { ok: false, status: 500 };
    }
  });
  const unitRes = await rejectFallbackDown.translate({ text: 'Hello world', src: 'en', tgt: 'es' });
  assert.equal(unitRes.status, 'rejected');
  assert.equal(unitRes.engine, 'Google GTX');
  assert.equal(unitRes.quality.outcome, 'REJECT');

  // 2. DOM wiring: normal text, long-text (>5000 chars), and VTT subtitles
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    return {
      id,
      value: '',
      textContent: '',
      innerHTML: '',
      files: [],
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: (node) => {
        if (node && node.value !== undefined) elements.get(id).options.push(node);
      },
      dispatch: async (ev) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: elements.get(id) });
        }
      }
    };
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'clear-btn', 'char-count', 'status-banner', 'status-msg',
    'provider-badge', 'translation-status', 'latency-badge',
    'media-upload', 'media-upload-btn', 'export-subtitles-btn'
  ]) {
    elements.set(id, makeEl(id));
  }

  let mode = 'ok';
  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
  elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

  const sandbox = {
    document: mockDocument,
    window: {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async (url) => {
      if (mode === 'ok') {
        const q = new URL(url).searchParams.get('q');
        return { ok: true, status: 200, json: async () => [[[ `Trad:${q}`, q ]], null, 'en'] };
      }
      if (mode === 'long-mymemory-warn') {
        if (url.includes('translate.googleapis.com')) return { ok: false, status: 500 };
        const q = new URL(url).searchParams.get('q');
        return { ok: true, status: 200, json: async () => ({ responseStatus: 200, responseData: { translatedText: `MM:${q}` } }) };
      }
      if (mode === 'primary-reject-fallback-down') {
        if (url.includes('translate.googleapis.com')) {
          return { ok: true, status: 200, json: async () => [[['[object Object]', 'x']], null, 'en'] };
        }
        return { ok: false, status: 503 };
      }
      return { ok: false, status: 500 };
    }
  };

  vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) fn();

  const srcEl = elements.get('source-text');
  const tgtEl = elements.get('target-text');
  const providerBadge = elements.get('provider-badge');
  const statusBadge = elements.get('translation-status');
  const banner = elements.get('status-banner');
  const statusMsg = elements.get('status-msg');

  elements.get('source-lang').value = 'en';
  elements.get('target-lang').value = 'es';

  // Seed valid translation
  mode = 'ok';
  srcEl.value = 'Valid sentence';
  await elements.get('target-lang').dispatch('change');
  assert.equal(tgtEl.value, 'Trad:Valid sentence');
  assert.equal(providerBadge.textContent, 'PROVIDER: GOOGLE GTX');

  // Primary REJECT + fallback 503 on normal text -> preserves both #source-text and #target-text
  mode = 'primary-reject-fallback-down';
  srcEl.value = 'Should stay in source';
  await elements.get('target-lang').dispatch('change');
  assert.equal(srcEl.value, 'Should stay in source');
  assert.equal(tgtEl.value, 'Trad:Valid sentence');
  assert.equal(statusBadge.textContent, 'REJECTED');
  assert.equal(providerBadge.textContent, 'PROVIDER: GOOGLE GTX');
  assert.ok(banner.classList.contains('status-error'));

  // Long-text (>5000 chars) via MyMemory fallback -> WARN with visible MyMemory warning
  mode = 'long-mymemory-warn';
  const longText = Array.from({ length: 140 }, (_, i) => `Sentence ${i + 1} for long document testing.`).join(' ');
  assert.ok(longText.length > app.LONG_DOC_WARNING_CHARS);
  srcEl.value = longText;
  await elements.get('target-lang').dispatch('change');
  assert.match(tgtEl.value, /^MM:/);
  assert.equal(providerBadge.textContent, 'PROVIDER: MYMEMORY');
  assert.equal(statusBadge.textContent, 'WARN · MYMEMORY');
  assert.ok(banner.classList.contains('status-warn'));
  assert.match(statusMsg.textContent, /MyMemory/);

  // Long-text (>5000 chars) primary REJECT + fallback down -> preserves #source-text and #target-text
  const prevLongTarget = tgtEl.value;
  mode = 'primary-reject-fallback-down';
  elements.get('target-lang').value = 'de';
  await elements.get('target-lang').dispatch('change');
  assert.equal(srcEl.value, longText);
  assert.equal(tgtEl.value, prevLongTarget);
  assert.equal(statusBadge.textContent, 'REJECTED');
  assert.ok(banner.classList.contains('status-error'));

  // VTT subtitles ACCEPT + subsequent REJECT with fallback down
  const vttContent = 'WEBVTT\n\n00:00:01.000 --> 00:00:02.500\nHello VTT\n';
  const uploadEl = elements.get('media-upload');
  uploadEl.files = [{ name: 'track.vtt', type: 'text/vtt', text: async () => vttContent }];
  mode = 'ok';
  await uploadEl.dispatch('change');
  assert.match(tgtEl.value, /^WEBVTT\n\n00:00:01\.000 --> 00:00:02\.500\nTrad:Hello VTT\n$/);
  assert.equal(providerBadge.textContent, 'PROVIDER: GOOGLE GTX');
  assert.equal(statusBadge.textContent, 'SUBTITLES READY');

  const prevVttTarget = tgtEl.value;
  mode = 'primary-reject-fallback-down';
  elements.get('target-lang').value = 'fr';
  await elements.get('target-lang').dispatch('change');
  assert.equal(tgtEl.value, prevVttTarget);
  assert.equal(statusBadge.textContent, 'REJECTED');
  assert.ok(banner.classList.contains('status-error'));
});

test('DOM wiring surfaces PARTIAL status for chunked failures, warns on partial subtitle cues, and catches malformed subtitle files', async () => {
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    return {
      id,
      value: '',
      textContent: '',
      innerHTML: '',
      files: [],
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: (node) => {
        if (node && node.value !== undefined) elements.get(id).options.push(node);
      },
      dispatch: async (ev) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: elements.get(id) });
        }
      }
    };
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'clear-btn', 'char-count', 'status-banner', 'status-msg',
    'provider-badge', 'translation-status', 'latency-badge',
    'media-upload', 'media-upload-btn', 'export-subtitles-btn'
  ]) {
    elements.set(id, makeEl(id));
  }

  let chunkCall = 0;
  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
  elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

  const sandbox = {
    document: mockDocument,
    window: {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async () => {
      chunkCall++;
      if (chunkCall === 1) {
        return { ok: true, status: 200, json: async () => [[['Part1 ', 'Part1 ']], null, 'en'] };
      }
      return { ok: false, status: 500 };
    }
  };

  vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) fn();

  const srcEl = elements.get('source-text');
  const tgtEl = elements.get('target-text');
  const providerBadge = elements.get('provider-badge');
  const statusBadge = elements.get('translation-status');
  const banner = elements.get('status-banner');
  const statusMsg = elements.get('status-msg');

  // 1. translateText() partial chunked result under auto-detect
  elements.get('source-lang').value = 'auto';
  elements.get('target-lang').value = 'es';
  srcEl.value = 'A'.repeat(1900) + ' ' + 'B'.repeat(100);
  await elements.get('target-lang').dispatch('change');
  assert.match(tgtEl.value, /Part1/);
  assert.equal(statusBadge.textContent, 'PARTIAL');
  assert.equal(providerBadge.textContent, 'PROVIDER: GOOGLE GTX (PARTIAL)');
  assert.ok(banner.classList.contains('status-warn'));

  // 2. translateSubtitlesDoc() surfaces WARN · SUBTITLES when a long cue returns partial
  chunkCall = 0;
  const uploadEl = elements.get('media-upload');
  const longCue = 'C'.repeat(1900) + ' ' + 'D'.repeat(100);
  uploadEl.files = [{
    name: 'long.srt',
    type: 'text/plain',
    text: async () => `1\n00:00:01,000 --> 00:00:05,000\n${longCue}\n`
  }];
  await uploadEl.dispatch('change');
  assert.equal(statusBadge.textContent, 'WARN · SUBTITLES');
  assert.ok(banner.classList.contains('status-warn'));
  assert.match(statusMsg.textContent, /Warning:/);

  // 3. handleMediaFile() catches 0-cue subtitle parse error and updates #status-banner
  uploadEl.files = [{
    name: 'broken.srt',
    type: 'text/plain',
    text: async () => 'NOT A SUBTITLE FILE'
  }];
  await uploadEl.dispatch('change');
  assert.equal(statusBadge.textContent, 'INVALID SUBTITLES');
  assert.ok(banner.classList.contains('status-error'));
  assert.match(statusMsg.textContent, /No valid subtitle cues/);
});

test('Regression: translateText() surfaces glossaryWarnings with WARN state and clear message', async () => {
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    const el = {
      id,
      value: '',
      textContent: '',
      innerHTML: '',
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: (node) => {
        if (node && node.value !== undefined) el.options.push(node);
      },
      dispatch: async (ev) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: el });
        }
      }
    };
    return el;
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'clear-btn', 'char-count', 'status-banner', 'status-msg',
    'provider-badge', 'translation-status', 'latency-badge'
  ]) {
    elements.set(id, makeEl(id));
  }

  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
  elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

  const glossaryJson = JSON.stringify([{ source: 'AcmeCloud', target: 'AcmeCloud' }]);
  const sandbox = {
    document: mockDocument,
    window: {},
    localStorage: {
      getItem: (k) => (k === 'babel_translate_glossary_v1' ? glossaryJson : null),
      setItem: () => {},
      removeItem: () => {}
    },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    // Simulate MT dropping the __BABEL_TERM_0__ placeholder
    fetch: async () => ({
      ok: true,
      status: 200,
      json: async () => [[['Hola mundo sin termino', 'Hello world']], null, 'en']
    })
  };

  vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) fn();

  elements.get('source-lang').value = 'en';
  elements.get('target-lang').value = 'es';
  elements.get('source-text').value = 'Hello AcmeCloud world';
  await elements.get('target-lang').dispatch('change');

  assert.equal(elements.get('provider-badge').textContent, 'PROVIDER: GOOGLE GTX');
  assert.equal(elements.get('translation-status').textContent, 'WARN · GOOGLE GTX');
  assert.ok(elements.get('status-banner').classList.contains('status-warn'));
  assert.match(elements.get('status-msg').textContent, /Glossary warning:.*__BABEL_TERM_0__/);
});

test('Regression: Voice errors are isolated from #provider-badge/#translation-status, and empty Copy/Speak give status feedback', async () => {
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    const el = {
      id,
      value: '',
      textContent: '',
      innerHTML: '',
      disabled: false,
      title: '',
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: (node) => {
        if (node && node.value !== undefined) el.options.push(node);
      },
      dispatch: async (ev) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: el });
        }
      }
    };
    return el;
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'mic-btn', 'copy-btn', 'speak-btn', 'clear-btn', 'char-count',
    'status-banner', 'status-msg', 'provider-badge', 'translation-status', 'latency-badge'
  ]) {
    elements.set(id, makeEl(id));
  }

  let recognitionInstance = null;
  class MockSpeechRecognition {
    constructor() {
      recognitionInstance = this;
      this.lang = '';
    }
    start() {}
    stop() {}
  }

  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
  elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

  const mockWindow = {
    SpeechRecognition: MockSpeechRecognition,
    speechSynthesis: { cancel: () => {}, speak: () => {} }
  };

  const sandbox = {
    document: mockDocument,
    window: mockWindow,
    navigator: { language: 'en-US', clipboard: { writeText: async () => {} } },
    SpeechSynthesisUtterance: function (t) { this.text = t; },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async () => ({
      ok: true,
      status: 200,
      json: async () => [[['Hola', 'Hello']], null, 'en']
    })
  };

  vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) fn();

  const statusBanner = elements.get('status-banner');
  const statusMsg = elements.get('status-msg');
  const providerBadge = elements.get('provider-badge');
  const statusBadge = elements.get('translation-status');

  // 1. Empty-state Copy and Speak give clear warn feedback instead of silent no-ops
  await elements.get('copy-btn').dispatch('click');
  assert.ok(statusBanner.classList.contains('status-warn'));
  assert.match(statusMsg.textContent, /Nothing to copy/);

  await elements.get('speak-btn').dispatch('click');
  assert.ok(statusBanner.classList.contains('status-warn'));
  assert.match(statusMsg.textContent, /Nothing to speak/);

  // 2. Perform a valid translation, then trigger a Voice error
  elements.get('source-lang').value = 'en';
  elements.get('target-lang').value = 'es';
  elements.get('source-text').value = 'Hello';
  await elements.get('target-lang').dispatch('change');
  assert.equal(providerBadge.textContent, 'PROVIDER: GOOGLE GTX');
  assert.equal(statusBadge.textContent, 'GOOGLE GTX');

  await elements.get('mic-btn').dispatch('click');
  assert.ok(recognitionInstance);
  recognitionInstance.onerror({ error: 'not-allowed' });

  // Provider and translation status badges must remain intact; banner shows actionable voice error
  assert.equal(providerBadge.textContent, 'PROVIDER: GOOGLE GTX');
  assert.equal(statusBadge.textContent, 'GOOGLE GTX');
  assert.ok(statusBanner.classList.contains('status-error'));
  assert.match(statusMsg.textContent, /Voice input blocked: allow microphone access/);
});

test('Regression: Ctrl+K language palette supports ArrowDown, ArrowUp, Enter, and Escape navigation', async () => {
  const elements = new Map();
  const makeEl = (id, tag = 'div') => {
    const classes = new Set();
    const attrs = new Map();
    const listeners = new Map();
    const children = [];
    let _innerHTML = '';
    const el = {
      id,
      tagName: tag.toUpperCase(),
      value: '',
      textContent: '',
      get innerHTML() { return _innerHTML; },
      set innerHTML(v) {
        _innerHTML = String(v);
        if (_innerHTML === '') children.length = 0;
      },
      options: [],
      children,
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        toggle: (c, force) => (force ? classes.add(c) : classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => attrs.get(k) || null,
      focus: () => {},
      scrollIntoView: () => {},
      click: async () => {
        for (const fn of listeners.get('click') || []) await fn({ target: el });
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: (node) => {
        if (node && node.value !== undefined && (id === 'source-lang' || id === 'target-lang')) {
          el.options.push(node);
        } else {
          children.push(node);
        }
      },
      querySelectorAll: (sel) => {
        if (sel === '.palette-item') {
          return children.filter((c) => c.classList.contains('palette-item') || String(c.className || '').split(/\s+/).includes('palette-item'));
        }
        return [];
      },
      dispatch: async (ev, evObj = {}) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: el, preventDefault: () => {}, ...evObj });
        }
      }
    };
    return el;
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'clear-btn', 'char-count', 'status-banner', 'status-msg',
    'provider-badge', 'translation-status', 'latency-badge',
    'palette-trigger', 'lang-palette', 'palette-close', 'palette-search',
    'palette-list', 'palette-mode-source', 'palette-mode-target'
  ]) {
    elements.set(id, makeEl(id));
  }
  elements.get('lang-palette').classList.add('hidden');

  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createElement: (tag) => makeEl('', tag),
    createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
  elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

  const sandbox = {
    document: mockDocument,
    window: {},
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async () => ({ ok: true, status: 200, json: async () => [[['Hola', 'Hello']], null, 'en'] })
  };

  vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) fn();

  const palette = elements.get('lang-palette');
  const search = elements.get('palette-search');
  const list = elements.get('palette-list');

  // Open via Ctrl+K
  for (const fn of docListeners.get('keydown') || []) {
    fn({ ctrlKey: true, key: 'k', preventDefault: () => {} });
  }
  assert.equal(palette.classList.contains('hidden'), false);
  assert.ok(list.children.length > 2);

  // ArrowDown activates first item, ArrowUp wraps to last item, ArrowDown wraps back to first
  await search.dispatch('keydown', { key: 'ArrowDown' });
  assert.ok(list.children[0].classList.contains('active'));
  assert.equal(list.children[0].getAttribute('aria-selected'), 'true');

  await search.dispatch('keydown', { key: 'ArrowUp' });
  assert.ok(list.children[list.children.length - 1].classList.contains('active'));

  await search.dispatch('keydown', { key: 'ArrowDown' });
  assert.ok(list.children[0].classList.contains('active'));

  // Escape closes palette
  for (const fn of docListeners.get('keydown') || []) {
    fn({ key: 'Escape', preventDefault: () => {} });
  }
  assert.equal(palette.classList.contains('hidden'), true);

  // Re-open, switch to Target mode, search Spanish, ArrowDown + Enter selects 'es' and closes
  await elements.get('palette-trigger').dispatch('click');
  await elements.get('palette-mode-target').dispatch('click');
  search.value = 'Spanish';
  await search.dispatch('input');
  assert.equal(list.children.length, 1);
  await search.dispatch('keydown', { key: 'ArrowDown' });
  await search.dispatch('keydown', { key: 'Enter' });
  assert.equal(elements.get('target-lang').value, 'es');
  assert.equal(palette.classList.contains('hidden'), true);
});

test('Regression: styles.css, index.html, and README.md pass accessibility, mobile selector, version, and plain-language checks', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

  // 1. Command palette .active and .selected styled together
  assert.match(css, /\.palette-item\.active,\s*\.palette-item\.selected/);

  // 2. Visible keyboard focus via :focus-visible
  assert.match(css, /:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--cyan\)/s);

  // 3. Mobile @media (max-width: 768px) targets real DOM classes, not dead selectors
  const mobileBlockMatch = css.match(/@media\s*\(max-width:\s*768px\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobileBlockMatch, 'Missing @media (max-width: 768px) block');
  const mobileBlock = mobileBlockMatch[1];
  for (const dead of ['.nexus-nav', '.nav-actions', '.panel ', '.panel-bar', '.editor-textarea', '.panel-foot']) {
    assert.ok(!mobileBlock.includes(dead), `Dead mobile selector still present: ${dead}`);
  }
  for (const real of ['.top-bar', '.header-actions', '.pane', '.pane-header', '.translator-textarea', '.pane-footer']) {
    assert.ok(mobileBlock.includes(real), `Expected real mobile selector: ${real}`);
  }

  // 4. Version v1.3.1 and plain-language provider/fallback docs (no v1.3.0 or NEURAL MATRIX)
  assert.ok(!html.includes('v1.3.0'));
  assert.ok(!readme.includes('v1.3.0'));
  assert.ok(html.includes('v1.3.1'));
  assert.ok(readme.includes('v1.3.1'));
  assert.ok(!html.includes('NEURAL MATRIX'));
  assert.ok(!readme.includes('NEURAL MATRIX'));
  assert.match(readme, /Google Translate GTX.*MyMemory.*Offline Phrasebook/s);
});

test('Regression: translateSubtitlesDoc() surfaces glossaryWarnings with WARN state and message', async () => {
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    return {
      id,
      value: '',
      textContent: '',
      innerHTML: '',
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      appendChild: () => {},
      dispatch: async (ev, payload = {}) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: elements.get(id), ...payload });
        }
      }
    };
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'media-upload-btn', 'media-upload', 'export-subtitles-btn', 'char-count',
    'status-banner', 'status-msg', 'provider-badge', 'translation-status', 'latency-badge'
  ]) {
    elements.set(id, makeEl(id));
  }

  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
  elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

  const glossaryJson = JSON.stringify([{ source: 'AcmeCloud', target: 'AcmeCloud' }]);
  const sandbox = {
    document: mockDocument,
    window: {},
    localStorage: {
      getItem: (k) => (k === 'babel_translate_glossary_v1' ? glossaryJson : null),
      setItem: () => {},
      removeItem: () => {}
    },
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async () => ({
      ok: true,
      status: 200,
      json: async () => [[['Hola sin termino', 'Hello AcmeCloud']], null, 'en']
    })
  };

  vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) fn();

  elements.get('source-lang').value = 'en';
  elements.get('target-lang').value = 'es';

  const srtContent = '1\n00:00:01,000 --> 00:00:02,000\nHello AcmeCloud\n';
  await elements.get('media-upload').dispatch('change', {
    target: {
      files: [{ name: 'sample.srt', type: 'text/plain', text: async () => srtContent }]
    }
  });

  assert.equal(elements.get('translation-status').textContent, 'WARN · SUBTITLES');
  assert.ok(elements.get('status-banner').classList.contains('status-warn'));
  assert.match(elements.get('status-msg').textContent, /Glossary warning:.*__BABEL_TERM_0__/);
});

const identity = require(path.join(root, 'identityClient.js'));

function makeMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    _dump: () => Object.fromEntries(store.entries())
  };
}

test('CSP and index.html include Supabase origins, script-src self, and Account modal', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /connect-src 'self' https:\/\/translate\.googleapis\.com https:\/\/api\.mymemory\.translated\.net https:\/\/\*\.supabase\.co/);
  assert.match(html, /img-src 'self' data: blob: https:\/\/\*\.supabase\.co/);
  assert.match(html, /script-src 'self'/);
  assert.match(html, /<script src="identityClient\.js" defer><\/script>/);
  assert.match(html, /id="account-trigger"/);
  assert.match(html, /id="account-modal"/);
  assert.match(html, /id="history-enabled-toggle"/);
});

test('Identity PKCE S256, ?code= exchange, URL scrubbing, storage opt-in, expiry recovery, and local/global logout', async () => {
  const pkce = await identity.createPkcePair();
  assert.equal(pkce.method, 'S256');
  assert.ok(pkce.verifier.length >= 43);
  assert.ok(pkce.challenge.length >= 43);
  assert.notEqual(pkce.verifier, pkce.challenge);

  const sessionStore = makeMemoryStorage();
  const localStore = makeMemoryStorage();
  let replacedUrl = null;
  const mockWin = {
    location: {
      origin: 'https://babel.example',
      pathname: '/',
      href: 'https://babel.example/?code=auth-code-123&state=xyz#access_token=leaked',
      search: '?code=auth-code-123&state=xyz'
    },
    history: {
      replaceState: (_s, _t, url) => { replacedUrl = url; }
    }
  };

  const calls = [];
  const client = identity.createIdentityClient({
    config: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon-key' },
    storageSession: sessionStore,
    storageLocal: localStore,
    windowObj: mockWin,
    documentObj: { title: 'Babel' },
    fetchImpl: async (url, init) => {
      calls.push({ url, method: init.method, body: init.body });
      if (url.includes('/auth/v1/authorize')) {
        return { ok: true, status: 200, text: async () => '{}' };
      }
      if (url.includes('grant_type=pkce')) {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            access_token: 'pkce-access',
            refresh_token: 'pkce-refresh',
            expires_in: 3600,
            user: { id: 'uid-1', email: 'a@b.com' }
          })
        };
      }
      if (url.includes('grant_type=password')) {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({
            access_token: 'pw-access',
            refresh_token: 'pw-refresh',
            expires_in: 3600,
            user: { id: 'uid-1', email: 'a@b.com' }
          })
        };
      }
      if (url.includes('grant_type=refresh_token')) {
        return { ok: false, status: 401, text: async () => JSON.stringify({ error: 'invalid_grant' }) };
      }
      if (url.includes('/auth/v1/logout')) {
        return { ok: true, status: 204, text: async () => '' };
      }
      return { ok: true, status: 200, text: async () => '{}' };
    }
  });

  // OAuth URL uses S256
  const oauthUrl = await client.getOAuthSignInUrl('github');
  assert.match(oauthUrl, /code_challenge_method=S256/);
  assert.match(oauthUrl, /code_challenge=/);

  // ?code= exchange & URL scrubbing
  const restored = await client.restoreSession();
  assert.equal(restored.access_token, 'pkce-access');
  assert.equal(replacedUrl, '/');
  assert.ok(sessionStore.getItem(identity.SESSION_STORAGE_KEY));
  assert.equal(localStore.getItem(identity.SESSION_STORAGE_KEY), null);

  // Sign out global
  await client.signOut('global');
  assert.ok(calls.some((c) => c.url.includes('/auth/v1/logout?scope=global')));
  assert.equal(sessionStore.getItem(identity.SESSION_STORAGE_KEY), null);

  // Sign in with "Keep me signed in" -> localStorage
  await client.signInWithPassword({ email: 'a@b.com', password: 'secret', rememberMe: true });
  assert.equal(sessionStore.getItem(identity.SESSION_STORAGE_KEY), null);
  assert.ok(localStore.getItem(identity.SESSION_STORAGE_KEY));

  // Sign out local
  await client.signOut('local');
  assert.ok(calls.some((c) => c.url.includes('/auth/v1/logout?scope=local')));
  assert.equal(localStore.getItem(identity.SESSION_STORAGE_KEY), null);

  // Expired session recovery
  const events = [];
  client.onAuthStateChange((ev) => events.push(ev));
  sessionStore.setItem(identity.SESSION_STORAGE_KEY, JSON.stringify({
    access_token: 'old',
    refresh_token: 'bad-refresh',
    expires_at: 100
  }));
  mockWin.location.search = '';
  const expiredResult = await client.restoreSession();
  assert.equal(expiredResult, null);
  assert.ok(events.includes('EXPIRED'));
  assert.equal(sessionStore.getItem(identity.SESSION_STORAGE_KEY), null);
  client.destroy();
});

test('Avatar magic-byte validation accepts PNG/JPEG/WebP and rejects SVG, fake MIME, empty, and >2 MiB', () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
  const svgSpoofedAsPng = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  const oversized = new Uint8Array(identity.MAX_AVATAR_BYTES + 1);
  oversized.set(png, 0);

  assert.deepEqual(identity.validateAvatarBytes(png, 'image/png').ext, 'png');
  assert.deepEqual(identity.validateAvatarBytes(jpg, 'image/jpeg').ext, 'jpg');
  assert.deepEqual(identity.validateAvatarBytes(webp, 'image/webp').ext, 'webp');

  const svgRes = identity.validateAvatarBytes(svgSpoofedAsPng, 'image/png');
  assert.equal(svgRes.ok, false);

  const svgMimeRes = identity.validateAvatarBytes(png, 'image/svg+xml');
  assert.equal(svgMimeRes.ok, false);

  const emptyRes = identity.validateAvatarBytes(new Uint8Array(0), 'image/png');
  assert.equal(emptyRes.ok, false);

  const bigRes = identity.validateAvatarBytes(oversized, 'image/png');
  assert.equal(bigRes.ok, false);
});

test('babel_history_enabled = false blocks BOTH local and cloud history persistence while keeping translation working', async () => {
  const elements = new Map();
  const makeEl = (id) => {
    const classes = new Set();
    const listeners = new Map();
    return {
      id,
      value: '',
      checked: id === 'history-enabled-toggle',
      textContent: '',
      innerHTML: '',
      options: [],
      classList: {
        add: (...cls) => cls.forEach((c) => classes.add(c)),
        remove: (...cls) => cls.forEach((c) => classes.delete(c)),
        toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
        contains: (c) => classes.has(c)
      },
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      setAttribute: () => {},
      removeAttribute: () => {},
      appendChild: () => {},
      dispatch: async (ev, payload = {}) => {
        for (const fn of listeners.get(ev) || []) {
          await fn({ target: elements.get(id), preventDefault: () => {}, ...payload });
        }
      }
    };
  };

  for (const id of [
    'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
    'char-count', 'status-banner', 'status-msg', 'provider-badge', 'translation-status',
    'latency-badge', 'history-list', 'history-enabled-toggle', 'account-trigger',
    'account-trigger-label', 'account-modal'
  ]) {
    elements.set(id, makeEl(id));
  }

  const docListeners = new Map();
  const mockDocument = {
    getElementById: (id) => elements.get(id) || null,
    createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
    createElement: () => makeEl('dyn'),
    addEventListener: (ev, fn) => {
      if (!docListeners.has(ev)) docListeners.set(ev, []);
      docListeners.get(ev).push(fn);
    }
  };
  elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
  elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

  const localStore = makeMemoryStorage();
  const sessionStore = makeMemoryStorage();
  sessionStore.setItem(identity.SESSION_STORAGE_KEY, JSON.stringify({
    access_token: 'tok',
    refresh_token: 'ref',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'uid-1', email: 'u@example.com' }
  }));

  const cloudWrites = [];
  const sandbox = {
    document: mockDocument,
    window: {
      __NVM_IDENTITY_CONFIG__: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon' },
      localStorage: localStore,
      sessionStorage: sessionStore
    },
    localStorage: localStore,
    sessionStorage: sessionStore,
    Option: function (text, value) { return { text, value }; },
    AbortController,
    performance,
    setTimeout,
    clearTimeout,
    console,
    fetch: async (url, init = {}) => {
      if (url.includes('translate.googleapis.com')) {
        return { ok: true, status: 200, json: async () => [[['Hola mundo', 'Hello world']], null, 'en'] };
      }
      if (url.includes('babel_translation_history') && init.method === 'POST') {
        cloudWrites.push(url);
      }
      if (url.includes('user_preferences')) {
        return { ok: true, status: 200, text: async () => JSON.stringify([{ user_id: 'uid-1', babel_history_enabled: false }]) };
      }
      return { ok: true, status: 200, text: async () => '[]' };
    }
  };
  sandbox.window.NvmIdentity = identity;

  vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
  for (const fn of docListeners.get('DOMContentLoaded') || []) fn();

  // Disable history via toggle
  elements.get('history-enabled-toggle').checked = false;
  await elements.get('history-enabled-toggle').dispatch('change');
  assert.equal(localStore.getItem('babel_translate_history_enabled_v1'), 'false');

  // Perform translation
  elements.get('source-lang').value = 'en';
  elements.get('target-lang').value = 'es';
  elements.get('source-text').value = 'Hello world';
  await elements.get('source-text').dispatch('input');
  await new Promise((r) => setTimeout(r, 520));

  // Translation works, but BOTH local and cloud history writes are blocked
  assert.equal(elements.get('target-text').value, 'Hola mundo');
  assert.equal(localStore.getItem('babel_translate_history_v1'), null);
  assert.equal(cloudWrites.length, 0);
});

test('Consent-based migration preserves localStorage on failure and succeeds on retry', async () => {
  const sessionStore = makeMemoryStorage();
  sessionStore.setItem(identity.SESSION_STORAGE_KEY, JSON.stringify({
    access_token: 'tok',
    refresh_token: 'ref',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'uid-1', email: 'u@example.com' }
  }));
  const localStore = makeMemoryStorage();
  localStore.setItem('babel_translate_glossary_v1', JSON.stringify([{ source: 'Acme', target: 'Acme' }]));
  localStore.setItem('babel_translate_history_v1', JSON.stringify([{ src: 'en', tgt: 'es', source: 'Hi', target: 'Hola' }]));

  let shouldFail = true;
  const client = identity.createIdentityClient({
    config: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon' },
    storageSession: sessionStore,
    storageLocal: localStore,
    fetchImpl: async (url) => {
      if (url.includes('/rest/v1/rpc/migrate_local_batch')) {
        if (shouldFail) {
          return { ok: false, status: 500, text: async () => JSON.stringify({ message: 'Transient RPC error' }) };
        }
        return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, migrated: 2 }) };
      }
      return { ok: true, status: 200, text: async () => '{}' };
    }
  });

  await client.restoreSession();

  // Failure preserves localStorage
  await assert.rejects(() => client.migrateLocalBatch({
    glossary: JSON.parse(localStore.getItem('babel_translate_glossary_v1')),
    history: JSON.parse(localStore.getItem('babel_translate_history_v1'))
  }), /Transient RPC error/);
  assert.ok(localStore.getItem('babel_translate_glossary_v1'));
  assert.ok(localStore.getItem('babel_translate_history_v1'));

  // Retry succeeds & verifies
  shouldFail = false;
  const res = await client.migrateLocalBatch({
    glossary: JSON.parse(localStore.getItem('babel_translate_glossary_v1')),
    history: JSON.parse(localStore.getItem('babel_translate_history_v1'))
  });
  assert.equal(res.verified, true);
  assert.equal(res.data.migrated, 2);
  client.destroy();
});

test('Phase 3 identity hardening: resendConfirmation 429, updatePassword/updateEmail, deleteAvatar retry, deleteAccount, and UI controls', async () => {
  const identityLib = require('../identityClient.js');
  const mem = () => {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  };
  const ss = mem();
  ss.setItem('nvm_identity_session_v1', JSON.stringify({
    access_token: 'tok-bt',
    refresh_token: 'ref-bt',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id: 'u-bt3', email: 'bt3@example.com' }
  }));

  let delCalls = 0;
  let edgeCalled = false;
  const client = identityLib.createIdentityClient({
    config: { supabaseUrl: 'https://example.supabase.co', supabaseAnonKey: 'anon-key', configured: true },
    storageSession: ss,
    storageLocal: mem(),
    fetchImpl: async (url, init) => {
      if (url.includes('/auth/v1/resend')) {
        return { ok: false, status: 429, text: async () => JSON.stringify({ msg: 'rate limit' }) };
      }
      if (url.includes('/auth/v1/user') && init.method === 'PUT') {
        return { ok: true, status: 200, text: async () => JSON.stringify({ id: 'u-bt3', email: 'newbt@example.com' }) };
      }
      if (url.includes('/storage/v1/object/list/avatars')) {
        return { ok: true, status: 200, text: async () => JSON.stringify([{ name: 'avatar.png' }]) };
      }
      if (url.includes('/storage/v1/object/avatars/') && init.method === 'DELETE') {
        delCalls += 1;
        if (delCalls === 1) return { ok: false, status: 500, text: async () => JSON.stringify({ message: 'storage 500' }) };
        return { ok: true, status: 200, text: async () => '{}' };
      }
      if (url.includes('/rest/v1/profiles') && init.method === 'PATCH') {
        return { ok: true, status: 200, text: async () => '[]' };
      }
      if (url.includes('/functions/v1/delete-account')) {
        edgeCalled = true;
        return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, deletedUserId: 'u-bt3' }) };
      }
      return { ok: true, status: 200, text: async () => '{}' };
    }
  });
  await client.restoreSession();

  await assert.rejects(() => client.resendConfirmation('bt3@example.com'), (e) => e.status === 429 && e.retryable === true);
  await client.updatePassword('NewStrongPass123!');
  const emailRes = await client.updateEmail('newbt@example.com');
  assert.equal(emailRes.email, 'newbt@example.com');

  await assert.rejects(() => client.deleteAvatar(), (e) => e.retryable === true && e.stage === 'storage_cleanup');
  const delRes = await client.deleteAccount();
  assert.equal(delRes.ok, true);
  assert.equal(edgeCalled, true);
  assert.equal(client.getSession(), null);
  client.destroy();

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /id="resend-confirm-btn"/);
  assert.match(html, /id="profile-avatar-remove-btn"/);
  assert.match(html, /id="account-update-password-btn"/);
  assert.match(html, /id="account-update-email-btn"/);
  assert.match(html, /id="account-export-btn"/);
  assert.match(html, /id="account-delete-btn"/);
});

test('Phase 4 regression: expired session, refresh failure (401 & network), 429 email limits, and Supabase 503 outage', async () => {
  const ss = makeMemoryStorage();
  const ls = makeMemoryStorage();
  const events = [];

  // 1. Expired session whose refresh hits HTTP 401 -> EXPIRED & cleared
  ss.setItem(identity.SESSION_STORAGE_KEY, JSON.stringify({
    access_token: 'expired-tok',
    refresh_token: 'bad-ref',
    expires_at: 10,
    user: { id: 'u1', email: 'u1@example.com' }
  }));
  const client401 = identity.createIdentityClient({
    config: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon-key' },
    storageSession: ss,
    storageLocal: ls,
    nowFn: () => 1000,
    fetchImpl: async (url) => {
      if (url.includes('grant_type=refresh_token')) {
        return { ok: false, status: 401, text: async () => JSON.stringify({ error: 'invalid_grant' }) };
      }
      return { ok: true, status: 200, text: async () => '{}' };
    }
  });
  client401.onAuthStateChange((ev) => events.push(ev));
  assert.equal(await client401.restoreSession(), null);
  assert.ok(events.includes('EXPIRED'));
  assert.equal(ss.getItem(identity.SESSION_STORAGE_KEY), null);
  client401.destroy();

  // 2. Expired session whose refresh throws a network error -> EXPIRED & cleared cleanly
  const ssNet = makeMemoryStorage();
  const eventsNet = [];
  ssNet.setItem(identity.SESSION_STORAGE_KEY, JSON.stringify({
    access_token: 'expired-tok-2',
    refresh_token: 'ref-2',
    expires_at: 10,
    user: { id: 'u2', email: 'u2@example.com' }
  }));
  const clientNetRefresh = identity.createIdentityClient({
    config: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon-key' },
    storageSession: ssNet,
    storageLocal: makeMemoryStorage(),
    nowFn: () => 1000,
    fetchImpl: async () => { throw new TypeError('Failed to fetch'); }
  });
  clientNetRefresh.onAuthStateChange((ev) => eventsNet.push(ev));
  assert.equal(await clientNetRefresh.restoreSession(), null);
  assert.ok(eventsNet.includes('EXPIRED'));
  assert.equal(ssNet.getItem(identity.SESSION_STORAGE_KEY), null);
  clientNetRefresh.destroy();

  // 3. HTTP 429 rate-limit handling across signUp, resetPasswordForEmail, and resendConfirmation
  const client429 = identity.createIdentityClient({
    config: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon-key' },
    storageSession: makeMemoryStorage(),
    storageLocal: makeMemoryStorage(),
    fetchImpl: async () => ({ ok: false, status: 429, text: async () => JSON.stringify({ msg: 'rate limit' }) })
  });
  await assert.rejects(
    () => client429.signUp({ email: 'a@example.com', password: 'password123' }),
    (e) => e.status === 429 && e.retryable === true && /rate limit/i.test(e.message)
  );
  await assert.rejects(
    () => client429.resetPasswordForEmail('a@example.com'),
    (e) => e.status === 429 && e.retryable === true && /rate limit/i.test(e.message)
  );
  await assert.rejects(
    () => client429.resendConfirmation('a@example.com'),
    (e) => e.status === 429 && e.retryable === true && /rate limit/i.test(e.message)
  );
  client429.destroy();

  // 4. Network failure & Supabase 503 outage handling (auth + profile + deleteAccount preserves session)
  const ssOutage = makeMemoryStorage();
  ssOutage.setItem(identity.SESSION_STORAGE_KEY, JSON.stringify({
    access_token: 'valid-tok',
    refresh_token: 'valid-ref',
    expires_at: 99999,
    user: { id: 'u3', email: 'u3@example.com' }
  }));
  let outageMode = 'network';
  const clientOutage = identity.createIdentityClient({
    config: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon-key' },
    storageSession: ssOutage,
    storageLocal: makeMemoryStorage(),
    nowFn: () => 1000,
    fetchImpl: async (url, init) => {
      if (outageMode === 'network') throw new TypeError('NetworkError when attempting to fetch resource');
      if (url.includes('/storage/v1/object/list/avatars')) {
        return { ok: true, status: 200, text: async () => '[]' };
      }
      if (url.includes('/rest/v1/profiles') && init.method === 'PATCH') {
        return { ok: true, status: 200, text: async () => '[]' };
      }
      return { ok: false, status: 503, text: async () => JSON.stringify({ message: 'Service Unavailable' }) };
    }
  });
  await clientOutage.restoreSession();
  await assert.rejects(() => clientOutage.getProfile(), /NetworkError/);

  outageMode = '503';
  await assert.rejects(() => clientOutage.getProfile(), /Service Unavailable/);
  await assert.rejects(() => clientOutage.listGlossaryTerms(), /Service Unavailable/);
  await assert.rejects(() => clientOutage.migrateLocalBatch({ glossary: [{ source: 'A', target: 'B' }] }), /Service Unavailable/);
  await assert.rejects(
    () => clientOutage.deleteAccount(),
    (e) => e.retryable === true && /Service Unavailable/.test(e.message)
  );
  // Session MUST remain intact when deleteAccount fails with 503 so user can retry
  assert.ok(clientOutage.getSession());
  assert.ok(ssOutage.getItem(identity.SESSION_STORAGE_KEY));
  clientOutage.destroy();

  // 5. Translator handles pure network rejection gracefully as unavailable
  const offlineTranslator = app.createTranslator({
    maxRetries: 0,
    fetchImpl: async () => { throw new TypeError('Failed to fetch'); }
  });
  const trRes = await offlineTranslator.translate({ text: 'hello quantum world', src: 'en', tgt: 'es' });
  assert.equal(trRes.status, 'unavailable');
  assert.equal(trRes.text, '');
});

test('Phase 4 regression: local-only zero-network mode, explicit migration consent, history-disabled migration, and export error handling', async () => {
  // 1. config.example.js exists, sets __NVM_IDENTITY_CONFIG__, contains no real secrets, and is NOT loaded by index.html
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const cfgExample = fs.readFileSync(path.join(root, 'config.example.js'), 'utf8');
  assert.doesNotMatch(html, /config\.example\.js/);
  assert.match(cfgExample, /__NVM_IDENTITY_CONFIG__/);
  assert.match(cfgExample, /YOUR_PROJECT_REF\.supabase\.co/);
  assert.match(cfgExample, /YOUR_PUBLIC_ANON_KEY/);
  assert.doesNotMatch(cfgExample, /eyJ[A-Za-z0-9_-]{10,}\./);

  // 2. Unconfigured identityClient makes zero network calls
  let netCalls = 0;
  const localOnlyClient = identity.createIdentityClient({
    config: { supabaseUrl: '', supabaseAnonKey: '' },
    storageSession: makeMemoryStorage(),
    storageLocal: makeMemoryStorage(),
    fetchImpl: async () => {
      netCalls += 1;
      throw new Error('Should not make network calls in local-only mode');
    }
  });
  assert.equal(localOnlyClient.isConfigured(), false);
  assert.equal(await localOnlyClient.restoreSession(), null);
  await assert.rejects(() => localOnlyClient.signInWithPassword({ email: 'a@b.com', password: 'secret' }), /local-only mode/);
  assert.equal(netCalls, 0);
  localOnlyClient.destroy();

  // 3. DOM test: local-only UI shows Local Mode & unconfigured note with zero network calls
  const makeDomHarness = ({ winConfig = null, seededSession = null, seededGlossary = null, seededHistory = null, historyEnabledPref = null, fetchHandler = null } = {}) => {
    const elements = new Map();
    const createdLinks = [];
    const makeEl = (id) => {
      const classes = new Set();
      const attrs = new Map();
      const listeners = new Map();
      return {
        id,
        value: '',
        checked: id === 'history-enabled-toggle',
        disabled: id === 'migrate-start-btn',
        textContent: '',
        innerHTML: '',
        options: [],
        classList: {
          add: (...cls) => cls.forEach((c) => classes.add(c)),
          remove: (...cls) => cls.forEach((c) => classes.delete(c)),
          toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
          contains: (c) => classes.has(c)
        },
        setAttribute: (k, v) => attrs.set(k, String(v)),
        removeAttribute: (k) => attrs.delete(k),
        getAttribute: (k) => attrs.get(k) || null,
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        appendChild: () => {},
        click: () => { createdLinks.push({ id }); },
        remove: () => {},
        dispatch: async (ev, payload = {}) => {
          for (const fn of listeners.get(ev) || []) {
            await fn({ target: elements.get(id), preventDefault: () => {}, ...payload });
          }
        }
      };
    };

    for (const id of [
      'source-lang', 'target-lang', 'source-text', 'target-text', 'detected-lang',
      'char-count', 'status-banner', 'status-msg', 'provider-badge', 'translation-status',
      'latency-badge', 'history-list', 'glossary-list', 'history-enabled-toggle',
      'account-trigger', 'account-trigger-label', 'account-modal', 'account-status-msg',
      'account-unconfigured-note', 'account-auth-section', 'account-profile-section',
      'account-migration-section', 'migration-preview-text', 'migrate-consent-checkbox',
      'migrate-start-btn', 'migration-status', 'account-export-btn', 'account-delete-btn'
    ]) {
      elements.set(id, makeEl(id));
    }
    elements.get('source-lang').appendChild = (frag) => elements.get('source-lang').options.push(...(frag.children || []));
    elements.get('target-lang').appendChild = (frag) => elements.get('target-lang').options.push(...(frag.children || []));

    const localStore = makeMemoryStorage();
    const sessionStore = makeMemoryStorage();
    if (seededSession) sessionStore.setItem(identity.SESSION_STORAGE_KEY, JSON.stringify(seededSession));
    if (seededGlossary) localStore.setItem('babel_translate_glossary_v1', JSON.stringify(seededGlossary));
    if (seededHistory) localStore.setItem('babel_translate_history_v1', JSON.stringify(seededHistory));
    if (historyEnabledPref !== null) localStore.setItem('babel_translate_history_enabled_v1', String(historyEnabledPref));

    const docListeners = new Map();
    const exportedBlobs = [];
    const mockDocument = {
      getElementById: (id) => elements.get(id) || null,
      createDocumentFragment: () => ({ children: [], appendChild(n) { this.children.push(n); } }),
      createElement: () => makeEl('dyn'),
      body: { appendChild: () => {} },
      addEventListener: (ev, fn) => {
        if (!docListeners.has(ev)) docListeners.set(ev, []);
        docListeners.get(ev).push(fn);
      }
    };

    const sandbox = {
      document: mockDocument,
      window: {
        ...(winConfig ? { __NVM_IDENTITY_CONFIG__: winConfig } : {}),
        localStorage: localStore,
        sessionStorage: sessionStore,
        confirm: () => true
      },
      localStorage: localStore,
      sessionStorage: sessionStore,
      Option: function (text, value) { return { text, value }; },
      Blob: class MockBlob {
        constructor(parts) {
          this.text = async () => parts.join('');
          exportedBlobs.push(parts.join(''));
        }
      },
      URL: {
        createObjectURL: () => 'blob:mock-export',
        revokeObjectURL: () => {}
      },
      Headers,
      URLSearchParams,
      TextEncoder,
      crypto: globalThis.crypto,
      AbortController,
      performance,
      setTimeout,
      clearTimeout,
      console,
      fetch: fetchHandler || (async () => { throw new Error('Unexpected fetch'); })
    };

    vm.runInNewContext(fs.readFileSync(path.join(root, 'identityClient.js'), 'utf8'), sandbox);
    vm.runInNewContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
    for (const fn of docListeners.get('DOMContentLoaded') || []) fn();
    return { elements, localStore, sessionStore, exportedBlobs };
  };

  let localDomFetches = 0;
  const localHarness = makeDomHarness({
    winConfig: null,
    fetchHandler: async () => { localDomFetches += 1; throw new Error('no fetch'); }
  });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(localDomFetches, 0);
  assert.equal(localHarness.elements.get('account-trigger-label').textContent, 'Local Mode');
  assert.equal(localHarness.elements.get('account-unconfigured-note').classList.contains('hidden'), false);
  assert.equal(localHarness.elements.get('account-auth-section').classList.contains('hidden'), true);

  // 4. Explicit migration consent checkbox + historyEnabled=false skips history + export catches profile error
  const rpcBodies = [];
  const authHarness = makeDomHarness({
    winConfig: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'anon' },
    seededSession: {
      access_token: 'tok',
      refresh_token: 'ref',
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id: 'uid-mig', email: 'mig@example.com' }
    },
    seededGlossary: [{ source: 'Acme', target: 'Acme' }],
    seededHistory: [{ src: 'en', tgt: 'es', source: 'Secret', target: 'Secreto' }],
    historyEnabledPref: 'false',
    fetchHandler: async (url, init = {}) => {
      if (url.includes('/rest/v1/rpc/migrate_local_batch')) {
        rpcBodies.push(JSON.parse(init.body));
        return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, migrated: 1 }) };
      }
      if (url.includes('/rest/v1/profiles')) {
        return { ok: false, status: 503, text: async () => JSON.stringify({ message: 'profile backend down' }) };
      }
      if (url.includes('user_preferences')) {
        return { ok: true, status: 200, text: async () => JSON.stringify([{ user_id: 'uid-mig', babel_history_enabled: false }]) };
      }
      return { ok: true, status: 200, text: async () => '[]' };
    }
  });
  await new Promise((r) => setTimeout(r, 40));

  const migrateBtn = authHarness.elements.get('migrate-start-btn');
  const consentBox = authHarness.elements.get('migrate-consent-checkbox');
  assert.equal(migrateBtn.disabled, true);
  assert.match(authHarness.elements.get('migration-preview-text').textContent, /0 translation history items/);

  // Clicking without consent must not invoke RPC
  await migrateBtn.dispatch('click');
  assert.equal(rpcBodies.length, 0);

  // Checking consent enables button; migration sends glossary only (history skipped because disabled)
  consentBox.checked = true;
  await consentBox.dispatch('change');
  assert.equal(migrateBtn.disabled, false);
  await migrateBtn.dispatch('click');
  assert.equal(rpcBodies.length, 1);
  assert.equal(rpcBodies[0].p_payload.glossary.length, 1);
  assert.equal(rpcBodies[0].p_payload.history.length, 0);

  // Export catches profile 503 error, still exports local JSON with profileWarning, shows error banner
  await authHarness.elements.get('account-export-btn').dispatch('click');
  assert.equal(authHarness.exportedBlobs.length, 1);
  const exportedJson = JSON.parse(authHarness.exportedBlobs[0]);
  assert.equal(exportedJson.product, 'babel-translate');
  assert.equal(exportedJson.profile, null);
  assert.match(exportedJson.profileWarning, /profile backend down/);
  assert.equal(authHarness.elements.get('account-status-msg').classList.contains('is-error'), true);
});
