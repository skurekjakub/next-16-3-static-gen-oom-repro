# Next.js 16.3 static generation memory regression repro

`next build`'s static-generation worker retains memory per prerendered page on
Next.js 16.3.x, where 16.2.12 stays flat. On machines where the worker gets the
runtime-default heap (~2 GB on typical 2-core / 7 GB CI agents), large sites OOM
partway through `Generating static pages`.

The app is deliberately boring: a catch-all App Router route that reads a
markdown file from disk, splits it into paragraphs, and renders them, with one
`connection()`-gated component under `Suspense` so every page is a partial
prerender. `cacheComponents: true`, Turbopack, no other dependencies.
`experimental: { cpus: 1 }` pins the build to one static-generation worker,
which is what a 2-core CI agent gets anyway.

## Reproduce

```bash
npm install
npm run gen        # writes 2,500 markdown files (~200 KB each) into content/
NODE_OPTIONS=--max-heap-size=2048 npm run build
```

`--max-heap-size=2048` simulates the worker's default heap on a 7 GB CI machine.
(`--max-old-space-size` is not used because Next.js strips that flag from the
static worker's NODE_OPTIONS — see vercel/next.js#78712.)

The loader logs worker heap usage every 100 pages.

## Results

Identical app, identical content, identical 2 GB cap:

### `main` — next 16.3.1: heap grows ~0.9 MB per page, OOM at ~72%

```
[heap] pages=100  heapUsedMB=221  rssMB=563
[heap] pages=700  heapUsedMB=779  rssMB=1976
[heap] pages=1300 heapUsedMB=1391 rssMB=3367
[heap] pages=1800 heapUsedMB=1814 rssMB=4211
FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
⨯ Next.js build worker exited with code: null and signal: SIGABRT
```

### `next-16.2.12` branch — same build: heap flat, completes

```
[heap] pages=100  heapUsedMB=114  rssMB=386
[heap] pages=1000 heapUsedMB=123  rssMB=470
[heap] pages=1900 heapUsedMB=157  rssMB=487
[heap] pages=2500 heapUsedMB=109  rssMB=484
✓ Generating static pages using 1 worker (2504/2504) in 65s
```

```bash
git checkout next-16.2.12
npm install
NODE_OPTIONS=--max-heap-size=2048 npm run build   # passes
```

`enablePrerenderSourceMaps` (default `true` since 16.3) contributes — disabling
it delays the OOM by ~10–15% of pages — but the growth remains, so it is not
the root cause.

## Workaround

Give the worker a bigger heap with the one flag that survives into its
environment:

```bash
NODE_OPTIONS=--max-heap-size=4096 npm run build
```

## Knobs

- `PAGES` (default 2500) — page count for both `gen` and `build`
- `SIZE_KB` (default 200) — size of each generated markdown file
