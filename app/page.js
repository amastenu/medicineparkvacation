import Link from 'next/link';
import Image from 'next/image';
import { getPage, renderMarkdown } from '@/lib/content';
import { site, cabins } from '@/lib/site';
import { galleries } from '@/lib/galleries';
import { LodgingSchema, FaqSchema } from './schema';

const faqs = [
  { q: 'How can I book a cabin in Medicine Park?',
    a: `Click "Check availability" above for real-time rates and dates. Questions? Text ${site.phoneDisplay} (preferred) or call the same number.` },
  { q: 'How far is Medicine Park from Oklahoma City?',
    a: 'About 90 miles, roughly an hour and a half by car.' },
  { q: 'How much do cabins charge per night in Medicine Park?',
    a: 'Our cabins start at $99 per night. Click "Check availability" for live rates and dates.' },
  { q: 'What are the top attractions near Medicine Park?',
    a: 'Wichita Mountains Wildlife Refuge is 15 minutes away, Lake Lawtonka 10 minutes, the Aquatic Center a 5-minute walk, Mount Scott about 20 minutes, and the Historic Cobblestone District is walkable from downtown.' },
  { q: 'Is parking available near the rentals in Medicine Park?',
    a: 'Yes. Parking is available steps from all our properties.' },
];

export async function generateMetadata() {
  const page = getPage('home');
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `${site.url}/` },
    openGraph: {
      title: page.title,
      description: page.description,
      url: site.url,
      // The old site had no og:image, so shared links showed no photo.
      images: ['/og-image.jpg'],
    },
  };
}

export default async function Home() {
  const page = getPage('home');
  const html = await renderMarkdown(page.body);

  return (
    <>
      <LodgingSchema />
      <FaqSchema faqs={faqs} />

      <section className="home-hero">
        <Image
          src="/images/mountainview-lake-inn/mountainview-lake-inn-exterior.webp"
          alt="Mountainview Lake Inn with the Wichita Mountains in the distance"
          fill
          priority
          sizes="100vw"
          className="home-hero-img"
        />
        <div className="home-hero-content">
          <h1>Cozy Medicine Park cabins for rent</h1>
          <p>Three cabins in the middle of town, minutes from the Wichita Mountains.</p>
          <a href={site.bookingUrl} className="btn btn-lg">Check availability</a>
        </div>
      </section>

      <section className="cabin-grid">
        {cabins.map((c) => {
          const photo = galleries[c.slug]?.[0];
          return (
            <Link key={c.slug} href={`/${c.slug}/`} className="cabin-card">
              {photo && (
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.w}
                  height={photo.h}
                  sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  className="cabin-card-img"
                />
              )}
              <span className="cabin-card-text">
                <span className="cabin-name">{c.name}</span>
                <span className="cabin-rate">starting at $99+</span>
              </span>
            </Link>
          );
        })}
      </section>

      <section className="home-feature">
        <div className="home-feature-text">
          <h2>Just renovated at Aly's Oasis</h2>
          <p>New kitchen, new living room, same cozy red cabin.</p>
          <Link href="/alys-oasis/" className="btn">See Aly's Oasis</Link>
        </div>
        <div className="home-feature-images">
          <Image
            src="/images/alys-oasis/alys-oasis-breakfast-bar.webp"
            alt="Breakfast bar with yellow stools, butcher-block top and stainless refrigerator"
            width={1206}
            height={1600}
            sizes="(max-width: 700px) 45vw, 220px"
            className="home-feature-img"
          />
          <Image
            src="/images/alys-oasis/alys-oasis-living-foosball.webp"
            alt="Living area with foosball table opening into the renovated kitchen"
            width={1206}
            height={1602}
            sizes="(max-width: 700px) 45vw, 220px"
            className="home-feature-img"
          />
        </div>
      </section>

      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />

      <section className="faq prose">
        <h2>Questions we get asked</h2>
        {faqs.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
    </>
  );
}
