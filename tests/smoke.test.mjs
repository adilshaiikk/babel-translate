import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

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
