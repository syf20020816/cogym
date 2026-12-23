#!/usr/bin/env node
/**
 * 从 free-exercise-db（Unlicense，公有领域）同步动作两帧图。
 * 动作列表以 src/lib/exerciseData.ts 中的 id 为准（id 即数据集目录名）。
 * 用法：node scripts/fetch-media.mjs
 * 产物：public/media/exercises/<exerciseId>/0.jpg | 1.jpg
 */
import { mkdir, writeFile, access, readFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';
const OUT = new URL('../public/media/exercises/', import.meta.url).pathname;
const DATA_FILE = new URL('../src/lib/exerciseData.ts', import.meta.url);

const source = await readFile(DATA_FILE, 'utf8');
const ids = [...source.matchAll(/"id":\s*"([^"]+)"/g)].map((m) => m[1]);

const ok = [];
const failed = [];

for (const id of ids) {
  const dir = path.join(OUT, id);
  await mkdir(dir, { recursive: true });
  let success = true;
  for (const frame of [0, 1]) {
    const file = path.join(dir, `${frame}.jpg`);
    try {
      await access(file);
      continue; // 已存在则跳过
    } catch {}
    const res = await fetch(`${BASE}/${encodeURIComponent(id)}/${frame}.jpg`);
    if (!res.ok) { success = false; break; }
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
  }
  (success ? ok : failed).push(id);
}

console.log(`\n成功 ${ok.length} 个动作：`);
ok.forEach((s) => console.log(`  ✓ ${s}`));
if (failed.length) {
  console.log(`\n失败 ${failed.length} 个（目录名不匹配或数据集无此动作）：`);
  failed.forEach((s) => console.log(`  ✗ ${s}`));
}
