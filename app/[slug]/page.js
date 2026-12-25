import { notFound } from 'next/navigation';
import { getAllSlugs, getPage, renderMarkdown } from '@/lib/content';
import { site, cabins } from '@/lib/site';
import { galleries } from '@/lib/galleries';
import { LodgingSchema } from '../schema';
import { Gallery } from '../gallery';

export function generateStaticParams() {
  return getAllSlugs().filter((s) => s !== 'home').map((slug) => ({ slug }));
}

// Titles and descriptions come from the markdown front matter, which was
// copied word-for-word off the live WordPress site. Do not reword these
// until the migration has been verified in Search Console.
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `${site.url}${page.slug}` },
    openGraph: {
      title: page.title,
      description: page.description,
      url: `${site.url}${page.slug}`,
      images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();

  const html = await renderMarkdown(page.body);
  const cabin = cabins.find((c) => c.slug === slug);
  const photos = galleries[slug];

  return (
    <>
      {cabin && <LodgingSchema cabin={cabin} />}
      <article className="prose">
        <h1>{page.title}</h1>
        {cabin && (
          <p className="rate">
            starting at $99+ ·{' '}
            <a href={site.bookingUrl}>Check availability</a>
          </p>
        )}
      </article>
      {photos && <Gallery photos={photos} />}
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
