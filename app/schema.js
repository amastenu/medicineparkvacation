import { site, cabins } from '@/lib/site';

// Replaces the JSON-LD that Yoast used to generate. Google reads this to
// build rich results, so it needs to stay accurate.
export function LodgingSchema({ cabin }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: cabin ? `${cabin.name} — ${site.name}` : site.name,
    url: cabin ? `${site.url}/${cabin.slug}/` : site.url,
    telephone: site.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.state,
      postalCode: site.address.zip,
      addressCountry: 'US',
    },
    ...(cabin && {
      priceRange: `$${cabin.rate} per night`,
      potentialAction: {
        '@type': 'ReserveAction',
        target: site.bookingUrl,
      },
    }),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function FaqSchema({ faqs }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
