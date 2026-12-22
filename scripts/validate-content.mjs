import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content");
const QUESTIONS_DIR = path.join(CONTENT_DIR, "questions");

const VALID_DIFFICULTIES = new Set(["Kolay", "Orta", "Zor"]);
const VALID_KEYS = new Set(["A", "B", "C", "D", "E"]);
const REQUIRED_FIELDS = [
  "id",
  "slug",
  "code",
  "categorySlug",
  "topic",
  "difficulty",
  "title",
  "prompt",
  "options",
  "correctKey",
  "shortAnswer",
  "explanation",
  "keyTakeaway",
  "sourceLabel",
  "estimatedSeconds",
  "views",
  "solveRate",
  "updatedAt",
  "tags",
];

function fail(msg) {
  console.error(`❌ ${msg}`);
  process.exitCode = 1;
}

const categoriesPath = path.join(CONTENT_DIR, "categories.json");
const categories = JSON.parse(fs.readFileSync(categoriesPath, "utf8"));
const categorySlugs = new Set(categories.map((c) => c.slug));

if (categorySlugs.size !== categories.length) {
  fail("categories.json içinde tekrarlanan slug var.");
}

const files = fs
  .readdirSync(QUESTIONS_DIR)
  .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
  .sort();

const ids = new Set();
const slugs = new Set();
let total = 0;

for (const file of files) {
  const fullPath = path.join(QUESTIONS_DIR, file);
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (err) {
    fail(`${file}: Geçersiz JSON (${err.message})`);
    continue;
  }

  const list = Array.isArray(parsed) ? parsed : [parsed];
  for (const [index, q] of list.entries()) {
    const loc = `${file}[${index}]`;
    total += 1;

    for (const field of REQUIRED_FIELDS) {
      if (q[field] === undefined || q[field] === null || q[field] === "") {
        fail(`${loc}: Zorunlu alan eksik -> ${field}`);
      }
    }

    if (ids.has(q.id)) fail(`${loc}: Tekrarlanan id -> ${q.id}`);
    ids.add(q.id);

    if (slugs.has(q.slug)) fail(`${loc}: Tekrarlanan slug -> ${q.slug}`);
    slugs.add(q.slug);

    if (!/^[a-z0-9-]+$/.test(q.slug)) {
      fail(`${loc}: slug yalnızca küçük harf, rakam ve tire içermeli -> ${q.slug}`);
    }

    if (!categorySlugs.has(q.categorySlug)) {
      fail(`${loc}: Bilinmeyen categorySlug -> ${q.categorySlug}`);
    }

    if (!VALID_DIFFICULTIES.has(q.difficulty)) {
      fail(`${loc}: Geçersiz difficulty -> ${q.difficulty}`);
    }

    if (!Array.isArray(q.options) || q.options.length < 2) {
      fail(`${loc}: En az 2 seçenek olmalı.`);
    } else if (!q.options.some((o) => o.key === q.correctKey)) {
      fail(`${loc}: correctKey (${q.correctKey}) seçenekler arasında yok.`);
    }

    if (!VALID_KEYS.has(q.correctKey)) {
      fail(`${loc}: Geçersiz correctKey -> ${q.correctKey}`);
    }
  }
}

if (!process.exitCode) {
  console.log(
    `✅ Doğrulama başarılı: ${categories.length} kategori, ${files.length} dosya, ${total} soru.`
  );
}
