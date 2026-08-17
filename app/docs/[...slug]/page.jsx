import { Suspense } from 'react';
import { connection } from 'next/server';
import { loadPage } from '../../../lib/load-page';

const N = Number(process.env.PAGES ?? 2500);

export async function generateStaticParams() {
  return Array.from({ length: N }, (_, i) => ({ slug: [`page-${i}`] }));
}

/** Dynamic hole so every page is a partial prerender, like a real docs site shell. */
async function Dynamic() {
  await connection();
  return <footer>rendered at request time</footer>;
}

export default async function Page({ params }) {
  const { slug } = await params;
  const sections = await loadPage(slug[0]);
  return (
    <main>
      <article>
        {sections.map((s, i) => (
          <p key={i}>{s}</p>
        ))}
      </article>
      <Suspense fallback={<footer>…</footer>}>
        <Dynamic />
      </Suspense>
    </main>
  );
}
