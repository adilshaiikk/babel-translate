import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

const REQUIRED_DOCS = [
  "README.md",
  "CONTRIBUTING.md",
  "docs/README.md",
  "docs/user-guide.md",
  "docs/providers.md",
  "docs/glossary-and-quality.md",
  "docs/subtitles.md",
  "docs/voice-features.md",
  "docs/architecture.md",
  "docs/deployment.md",
  "docs/troubleshooting.md"
];

function getMarkdownFiles() {
  const docsDir = path.join(root, "docs");
  const docFiles = fs
    .readdirSync(docsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(docsDir, entry.name));

  return [
    path.join(root, "README.md"),
    path.join(root, "CONTRIBUTING.md"),
    path.join(root, "CHANGELOG.md"),
    ...docFiles
  ];
}

function stripFencedCodeBlocks(markdown) {
  return markdown.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, "");
}

test("All required documentation files exist", () => {
  for (const relPath of REQUIRED_DOCS) {
    const absPath = path.join(root, relPath);
    assert.ok(fs.existsSync(absPath), `Missing required documentation file: ${relPath}`);
  }
});

test("All internal Markdown links resolve to existing files", () => {
  const mdFiles = getMarkdownFiles();
  const linkRe = /(?<!!)\[[^\]]+\]\(([^)]+)\)/g;

  for (const filePath of mdFiles) {
    const content = stripFencedCodeBlocks(fs.readFileSync(filePath, "utf8"));
    const dir = path.dirname(filePath);
    const relFile = path.relative(root, filePath);

    for (const match of content.matchAll(linkRe)) {
      const rawTarget = match[1].trim();
      if (
        !rawTarget ||
        rawTarget.startsWith("http://") ||
        rawTarget.startsWith("https://") ||
        rawTarget.startsWith("mailto:") ||
        rawTarget.startsWith("#")
      ) {
        continue;
      }

      const [targetPath] = rawTarget.split("#");
      const resolved = path.resolve(dir, targetPath);
      assert.ok(
        fs.existsSync(resolved),
        `Broken internal link in ${relFile}: (${rawTarget}) -> ${path.relative(root, resolved)}`
      );
    }
  }
});

test("All Markdown image paths exist and have non-empty alt text", () => {
  const mdFiles = getMarkdownFiles();
  const imageRe = /!\[([^\]]*)\]\(([^)]+)\)/g;
  const seenImages = new Set();

  for (const filePath of mdFiles) {
    const content = stripFencedCodeBlocks(fs.readFileSync(filePath, "utf8"));
    const dir = path.dirname(filePath);
    const relFile = path.relative(root, filePath);

    for (const match of content.matchAll(imageRe)) {
      const alt = match[1].trim();
      const rawSrc = match[2].trim();
      assert.ok(alt.length > 0, `Image missing alt text in ${relFile}: ${rawSrc}`);
      if (rawSrc.startsWith("http://") || rawSrc.startsWith("https://")) {
        continue;
      }
      const resolved = path.resolve(dir, rawSrc);
      assert.ok(
        fs.existsSync(resolved),
        `Missing image referenced in ${relFile}: ${rawSrc}`
      );
      seenImages.add(path.relative(root, resolved).replace(/\\/g, "/"));
    }
  }

  assert.ok(seenImages.has("docs/images/translation-gtx.png"), "README/docs must reference docs/images/translation-gtx.png");
  assert.ok(seenImages.has("docs/images/glossary-warning.png"), "README/docs must reference docs/images/glossary-warning.png");
});

test("All JSON code examples in documentation are valid JSON", () => {
  const mdFiles = getMarkdownFiles();
  const jsonFenceRe = /```json\s*\r?\n([\s\S]*?)```/g;
  let checkedCount = 0;

  for (const filePath of mdFiles) {
    const content = fs.readFileSync(filePath, "utf8");
    const relFile = path.relative(root, filePath);

    for (const match of content.matchAll(jsonFenceRe)) {
      checkedCount++;
      assert.doesNotThrow(
        () => JSON.parse(match[1]),
        `Invalid JSON example in ${relFile}`
      );
    }
  }

  assert.ok(checkedCount >= 2, `Expected at least 2 JSON examples across docs, found ${checkedCount}`);
});

test("Navigation links in README.md and docs/README.md cover all required docs", () => {
  const linkRe = /(?<!!)\[[^\]]+\]\(([^)]+)\)/g;

  function collectInternalTargets(filePath) {
    const content = stripFencedCodeBlocks(fs.readFileSync(filePath, "utf8"));
    const dir = path.dirname(filePath);
    const targets = new Set();
    for (const match of content.matchAll(linkRe)) {
      const rawTarget = match[1].trim();
      if (!rawTarget || rawTarget.startsWith("http://") || rawTarget.startsWith("https://") || rawTarget.startsWith("mailto:") || rawTarget.startsWith("#")) {
        continue;
      }
      const [targetPath] = rawTarget.split("#");
      const resolved = path.resolve(dir, targetPath);
      targets.add(path.relative(root, resolved).replace(/\\/g, "/"));
    }
    return targets;
  }

  const readmeTargets = collectInternalTargets(path.join(root, "README.md"));
  for (const reqDoc of REQUIRED_DOCS) {
    if (reqDoc === "README.md") continue;
    assert.ok(readmeTargets.has(reqDoc), `README.md navigation must link to ${reqDoc}`);
  }

  const docsIndexTargets = collectInternalTargets(path.join(root, "docs/README.md"));
  for (const reqDoc of REQUIRED_DOCS) {
    if (reqDoc === "docs/README.md") continue;
    assert.ok(docsIndexTargets.has(reqDoc), `docs/README.md navigation must link to ${reqDoc}`);
  }
});
