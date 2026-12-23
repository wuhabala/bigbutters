#!/usr/bin/env node
/**
 * Scans soup-library/student-round1/*.json and soup-library/round1/*.json,
 * validates and normalizes entries, and writes public/soup/data/soups.json.
 * Safe to re-run as more model JSON files arrive.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SOURCES = [
  {
    edition: 'student',
    dir: path.join(ROOT, 'soup-library', 'student-round1'),
  },
  {
    edition: 'general',
    dir: path.join(ROOT, 'soup-library', 'round1'),
  },
];

const OUT_FILE = path.join(ROOT, 'public', 'soup', 'data', 'soups.json');

const MODEL_FALLBACK_MAP = {
  'gpt-6.3-astra': 'GPT-6.3-Astra',
  'claude-opus-5-5': 'Claude Opus 5.5',
  'claude-opus-5.5': 'Claude Opus 5.5',
  'gemini-neon': 'Gemini Neon',
  'gemini-4-neon': 'Gemini Neon',
};

const AGE_TIER_ORDER = ['12岁', '15岁', '18岁'];
const CATEGORY_ORDER = ['清汤', '红汤', '黑汤', '暖汤', '脑洞'];

function inferModelFromFilename(filename) {
  const base = path.basename(filename, '.json').toLowerCase();
  if (MODEL_FALLBACK_MAP[base]) return MODEL_FALLBACK_MAP[base];
  for (const [key, label] of Object.entries(MODEL_FALLBACK_MAP)) {
    if (base.includes(key)) return label;
  }
  return path.basename(filename, '.json');
}

function normalizeAgeTier(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  if (/^12/.test(s)) return '12岁';
  if (/^15/.test(s)) return '15岁';
  if (/^18/.test(s)) return '18岁';
  return s || null;
}

function normalizeCategory(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  for (const cat of CATEGORY_ORDER) {
    if (s === cat || s.includes(cat)) return cat;
  }
  return s || null;
}

function normalizeFaq(faq) {
  if (!Array.isArray(faq)) return [];
  return faq
    .map((entry) => {
      if (!entry || typeof entry !== 'object') return null;
      const q = String(entry.q ?? entry.question ?? '').trim();
      const a = String(entry.a ?? entry.answer ?? '').trim();
      if (!q && !a) return null;
      return { q, a };
    })
    .filter(Boolean);
}

function normalizeStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map((x) => String(x ?? '').trim()).filter(Boolean);
}

function clampDifficulty(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 2;
  return Math.max(1, Math.min(5, Math.round(n)));
}

function normalizeMinutes(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 5;
  return Math.round(n);
}

function clampCrowns(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  const rounded = Math.round(n);
  if (rounded < 1 || rounded > 3) return null;
  return rounded;
}

function normalizeReviewScore(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 10) / 10;
}

function normalizeSoup(item, edition, fallbackModel, index, sourceFile) {
  if (!item || typeof item !== 'object') return null;
  const title = String(item.title ?? '').trim();
  const surface = String(item.surface ?? '').trim();
  const truth = String(item.truth ?? '').trim();
  if (!title || !surface || !truth) {
    console.warn(`[build-soup-data] Skipping incomplete entry #${index + 1} in ${sourceFile}`);
    return null;
  }

  const model = String(item.model ?? fallbackModel ?? 'Unknown').trim();
  const id = String(
    item.id ?? `${edition}-${path.basename(sourceFile, '.json')}-${String(index + 1).padStart(2, '0')}`
  ).trim();

  const normalized = {
    edition,
    id,
    model,
    title,
    category: edition === 'general' ? normalizeCategory(item.category) : normalizeCategory(item.category),
    age_tier: edition === 'student' ? normalizeAgeTier(item.age_tier) : normalizeAgeTier(item.age_tier),
    tags: normalizeStringArray(item.tags),
    difficulty: clampDifficulty(item.difficulty),
    crowns: clampCrowns(item.crowns),
    review_score: normalizeReviewScore(item.review_score),
    estimated_minutes: normalizeMinutes(item.estimated_minutes),
    surface,
    truth,
    key_facts: normalizeStringArray(item.key_facts),
    hints: normalizeStringArray(item.hints),
    faq: normalizeFaq(item.faq),
    twist_note: String(item.twist_note ?? '').trim(),
  };

  if (item.teacher_tip && String(item.teacher_tip).trim()) {
    normalized.teacher_tip = String(item.teacher_tip).trim();
  }

  return normalized;
}

/**
 * Interleaves soups across models within each tier/category so swiping
 * naturally mixes models (great for blind testing and variety).
 */
function orderSoupsForEdition(items, edition) {
  const bucketKey = (s) => {
    if (edition === 'student') {
      const idx = AGE_TIER_ORDER.indexOf(s.age_tier);
      return idx === -1 ? `9-${s.age_tier || ''}` : `${idx}-${s.age_tier}`;
    }
    const idx = CATEGORY_ORDER.indexOf(s.category);
    return idx === -1 ? `9-${s.category || ''}` : `${idx}-${s.category}`;
  };

  const buckets = new Map();
  for (const item of items) {
    const key = bucketKey(item);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  }

  const ordered = [];
  for (const key of [...buckets.keys()].sort()) {
    const group = buckets.get(key);
    const byModel = new Map();
    for (const s of group) {
      if (!byModel.has(s.model)) byModel.set(s.model, []);
      byModel.get(s.model).push(s);
    }
    const modelNames = [...byModel.keys()].sort();
    let remaining = true;
    while (remaining) {
      remaining = false;
      for (const m of modelNames) {
        const queue = byModel.get(m);
        if (queue.length > 0) {
          ordered.push(queue.shift());
          if (queue.length > 0) remaining = true;
        }
      }
    }
  }
  return ordered;
}

function main() {
  const allSoups = [];
  const seenIds = new Set();
  const loadedFiles = [];
  const skippedFiles = [];

  for (const { edition, dir } of SOURCES) {
    if (!fs.existsSync(dir)) {
      console.warn(`[build-soup-data] Directory not found (skipping): ${path.relative(ROOT, dir)}`);
      continue;
    }

    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json') && !f.startsWith('.'))
      .sort();

    const editionSoups = [];

    for (const file of files) {
      const fullPath = path.join(dir, file);
      const relPath = path.relative(ROOT, fullPath);
      let parsed;
      try {
        const raw = fs.readFileSync(fullPath, 'utf8');
        if (!raw.trim()) {
          skippedFiles.push({ file: relPath, reason: 'empty file' });
          continue;
        }
        parsed = JSON.parse(raw);
      } catch (err) {
        console.warn(`[build-soup-data] Invalid JSON (skipping) ${relPath}: ${err.message}`);
        skippedFiles.push({ file: relPath, reason: err.message });
        continue;
      }

      const rawList = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.soups) ? parsed.soups : null;
      if (!rawList) {
        console.warn(`[build-soup-data] No soups array in ${relPath} (skipping)`);
        skippedFiles.push({ file: relPath, reason: 'missing soups array' });
        continue;
      }

      const topModel =
        !Array.isArray(parsed) && parsed?.model ? String(parsed.model).trim() : inferModelFromFilename(file);

      let addedFromFile = 0;
      rawList.forEach((entry, idx) => {
        const norm = normalizeSoup(entry, edition, topModel, idx, relPath);
        if (!norm) return;
        if (seenIds.has(norm.id)) {
          console.warn(`[build-soup-data] Duplicate id "${norm.id}" in ${relPath}, skipping duplicate`);
          return;
        }
        seenIds.add(norm.id);
        editionSoups.push(norm);
        addedFromFile += 1;
      });

      loadedFiles.push({ file: relPath, edition, model: topModel, count: addedFromFile });
    }

    allSoups.push(...orderSoupsForEdition(editionSoups, edition));
  }

  const counts = {
    total: allSoups.length,
    by_edition: {
      student: 0,
      general: 0,
    },
    by_model: {},
    by_edition_model: {
      student: {},
      general: {},
    },
    by_age_tier: {},
    by_category: {},
    by_crowns: {},
  };

  for (const s of allSoups) {
    counts.by_edition[s.edition] = (counts.by_edition[s.edition] || 0) + 1;
    counts.by_model[s.model] = (counts.by_model[s.model] || 0) + 1;
    counts.by_edition_model[s.edition][s.model] =
      (counts.by_edition_model[s.edition][s.model] || 0) + 1;
    if (s.age_tier) {
      counts.by_age_tier[s.age_tier] = (counts.by_age_tier[s.age_tier] || 0) + 1;
    }
    if (s.category) {
      counts.by_category[s.category] = (counts.by_category[s.category] || 0) + 1;
    }
    if (s.crowns) {
      counts.by_crowns[String(s.crowns)] = (counts.by_crowns[String(s.crowns)] || 0) + 1;
    }
  }

  const output = {
    generated_at: new Date().toISOString(),
    counts,
    sources: loadedFiles,
    soups: allSoups,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2) + '\n', 'utf8');

  console.log(`[build-soup-data] Wrote ${path.relative(ROOT, OUT_FILE)}`);
  console.log(
    `[build-soup-data] Total: ${counts.total} (student: ${counts.by_edition.student}, general: ${counts.by_edition.general})`
  );
  console.log(`[build-soup-data] By model:`, counts.by_model);
  console.log(`[build-soup-data] By crowns:`, counts.by_crowns);
  if (skippedFiles.length > 0) {
    console.log(`[build-soup-data] Skipped files:`, skippedFiles);
  }
}

main();
