import { site, cabins } from '@/lib/site';
import { galleries } from '@/lib/galleries';
import { Gallery } from '../gallery';

export const metadata = {
  title: 'Medicine Park Photos | Experience Stunning Views of Nature',
  description:
    'Browse photos of our Medicine Park cabins, Medicine Creek, Bath Lake and the Wichita Mountains.',
  alternates: { canonical: `${site.url}/photos/` },
};

// Order the combined gallery so each cabin's hero sits together at the top
// and the rest of the photos follow grouped by cabin.
const activeCabins = cabins.filter((c) => galleries[c.slug]);
const heroes = activeCabins.map((c) => galleries[c.slug][0]);
const rest = activeCabins.flatMap((c) => galleries[c.slug].slice(1));
const combined = [...heroes, ...rest];

export default function Photos() {
  return (
    <>
      <article className="prose">
        <h1>Photos</h1>
        <p>
          Photos of our Medicine Park cabins.{' '}
          <a href={site.bookingUrl}>Check availability</a> for live rates and
          dates, or text{' '}
          <a href={site.smsHref}>{site.phoneDisplay}</a>.
        </p>
      </article>
      <Gallery photos={combined} />
    </>
  );
}
