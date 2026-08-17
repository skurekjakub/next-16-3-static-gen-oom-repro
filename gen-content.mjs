// Generates N markdown files (SIZE_KB each) that the catch-all route prerenders.
import { mkdirSync, writeFileSync } from 'node:fs';

const N = Number(process.env.PAGES ?? 2500);
const SIZE_KB = Number(process.env.SIZE_KB ?? 200);
mkdirSync('content', { recursive: true });

const para =
  'Static generation memory repro. This paragraph pads the page to a realistic size. ' +
  'Documentation sites render pages of many kilobytes of prose with headings, lists and code. ';

for (let i = 0; i < N; i++) {
  const sections = [];
  let size = 0;
  let s = 0;
  while (size < SIZE_KB * 1024) {
    const block = [`## Section ${s} of page ${i}`, para.repeat(6), `- item a\n- item b\n- item c`, '```js\nconst x = ' + i + '_' + s + ';\n```'].join('\n\n');
    sections.push(block);
    size += block.length;
    s++;
  }
  writeFileSync(`content/page-${i}.md`, [`# Page ${i}`, ...sections].join('\n\n'));
}
console.log(`generated ${N} pages of ~${SIZE_KB}KB`);
