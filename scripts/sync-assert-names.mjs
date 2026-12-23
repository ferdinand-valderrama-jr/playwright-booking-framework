#!/usr/bin/env node
// Rebuilds eslint's expect-expect assertFunctionNames from every `assert*` method in src/.
// `--check` exits non-zero when the list in eslint.config.mjs is stale.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(root, "src");
const ESLINT = path.join(root, "eslint.config.mjs");
const check = process.argv.includes("--check");

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else if (entry.endsWith(".ts")) files.push(full);
  }
  return files;
}

const NAME_RE = /(?:async\s+)?(assert[A-Z]\w*)\s*\(/g;
const names = new Set();
for (const file of walk(SRC)) {
  for (const match of readFileSync(file, "utf8").matchAll(NAME_RE)) names.add(match[1]);
}

const list = ["expect", ...[...names].sort((a, b) => a.localeCompare(b))];
const items = list.map((name) => `            "${name}",`).join("\n");
const block = `assertFunctionNames: [\n${items}\n          ]`;

const source = readFileSync(ESLINT, "utf8");
const BLOCK_RE = /assertFunctionNames:\s*\[[\s\S]*?\]/;
if (!BLOCK_RE.test(source)) {
  console.error("sync-assert-names: assertFunctionNames array not found in eslint.config.mjs");
  process.exit(2);
}
const next = source.replace(BLOCK_RE, block);

if (check) {
  if (next !== source) {
    console.error("sync-assert-names: list is stale. Run `npm run lint:assertions` and commit.");
    process.exit(1);
  }
  console.log(`sync-assert-names: up to date (${list.length} names).`);
} else {
  if (next !== source) writeFileSync(ESLINT, next, "utf8");
  console.log(
    `sync-assert-names: ${next !== source ? "wrote" : "no change,"} ${list.length} names.`
  );
}
