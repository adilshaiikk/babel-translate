import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const { applyGlossary, loadGlossary, saveGlossary } = require(path.join(root, "app.js"));

test("index.html has export history button and translation status badge", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="export-history-btn"/);
  assert.match(html, /id="translation-status"/);
});

test("app.js has clear source confidence statuses and JSON history export", () => {
  const js = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(js, /Source: Google GTX \(High confidence\)/);
  assert.match(js, /Source: MyMemory \(Standard confidence\)/);
  assert.match(js, /Source: Offline Fallback \(Phrasebook \/ Low confidence\)/);
  assert.match(js, /babel-translate-history\.json/);
});

test("app.js uses AbortController and latestRequestId guard to prevent stale responses", () => {
  const js = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(js, /new AbortController\(\)/);
  assert.match(js, /activeController\.abort\(\)/);
  assert.match(js, /signal:\s*controller\.signal/);
  assert.match(js, /requestId\s*!==\s*latestRequestId/);
  assert.match(js, /err\.name\s*===\s*"AbortError"/);
});

test("index.html has Glossary & Terminology controls", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /id="glossary-source-input"/);
  assert.match(html, /id="glossary-target-input"/);
  assert.match(html, /id="add-glossary-btn"/);
  assert.match(html, /id="glossary-list"/);
});

test("applyGlossary deterministically applies protected and preferred term pairs", () => {
  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v)
  };
  saveGlossary(
    [
      { source: "Aether OS", target: "Aether OS" },
      { source: "neural matrix", target: "Matriz Neuronal" }
    ],
    mockStorage
  );
  const loaded = loadGlossary(mockStorage);
  assert.equal(loaded.length, 2);
  const output = applyGlossary("Welcome to aether os and the Neural Matrix.", loaded);
  assert.equal(output, "Welcome to Aether OS and the Matriz Neuronal.");
});
