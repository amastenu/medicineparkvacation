import Image from 'next/image';

// First image loads eagerly (hero — the LCP element). Rest lazy-load.
export function Gallery({ photos }) {
  if (!photos?.length) return null;
  const [hero, ...rest] = photos;
  return (
    <div className="gallery">
      <figure className="gallery-hero">
        <Image
          src={hero.src}
          alt={hero.alt}
          width={hero.w}
          height={hero.h}
          sizes="(max-width: 900px) 100vw, 900px"
          priority
        />
      </figure>
      <div className="gallery-grid">
        {rest.map((p) => (
          <figure key={p.src}>
            <Image
              src={p.src}
              alt={p.alt}
              width={p.w}
              height={p.h}
              sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 33vw"
              loading="lazy"
            />
          </figure>
        ))}
      </div>
    </div>
  );
}
