import { readFileSync } from 'node:fs';

let rendered = 0;

/**
 * Reads one markdown page and splits it into renderable sections.
 * Cached per slug via Cache Components, like a docs site content loader.
 * Logs worker heap usage every 100 pages to expose per-page retention.
 */
export async function loadPage(slug) {
  'use cache';
  rendered++;
  if (rendered % 100 === 0) {
    const mu = process.memoryUsage();
    console.log(`[heap] pages=${rendered} heapUsedMB=${Math.round(mu.heapUsed / 1048576)} rssMB=${Math.round(mu.rss / 1048576)}`);
  }
  const raw = readFileSync(`content/${slug}.md`, 'utf8');
  return raw.split('\n\n');
}
