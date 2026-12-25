import './globals.css';
import Link from 'next/link';
import Image from 'next/image';
import { site } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(site.url),
  // Google Search Console verification, carried over from WordPress.
  // Removing this line will un-verify the property.
  verification: {
    google: 'EAa5bA5LNf8I08G8udeslM4X1icrTjVdRU2PmKbeEIw',
  },
  openGraph: {
    siteName: site.name,
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: ['/og-image.jpg'] },
};

const nav = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About' },
  { href: '/things-to-do/', label: 'Things To Do' },
  { href: '/photos/', label: 'Photos' },
  { href: '/contact/', label: 'Contact' },
];

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <header className="site-header">
          <Link href="/" className="wordmark" aria-label={site.name}>
            <Image
              src="/logo.webp"
              alt={site.name}
              width={800}
              height={497}
              priority
            />
          </Link>
          <nav>
            {nav.map((n) => (
              <Link key={n.href} href={n.href}>{n.label}</Link>
            ))}
          </nav>
          <div className="header-actions">
            <a href={site.smsHref} className="phone">Text {site.phoneDisplay}</a>
            <a href={site.bookingUrl} className="btn">Check availability</a>
          </div>
        </header>

        <main id="content">{children}</main>

        <footer className="site-footer">
          <div>
            <p className="footer-name">{site.name}</p>
            <p>{site.address.street}, {site.address.city}, {site.address.state} {site.address.zip}</p>
            <p>Text or call <a href={site.smsHref}>{site.phoneDisplay}</a></p>
          </div>
          <div>
            <p className="footer-head">Pages</p>
            <Link href="/blog/">Blog</Link>
            <Link href="/reviews/">Reviews</Link>
            <Link href="/policies/">Policies</Link>
            <Link href="/reserve-now/">Reserve</Link>
          </div>
          <div>
            <p className="footer-head">Follow</p>
            <a href={site.social.facebook}>Facebook</a>
            <a href={site.social.instagram}>Instagram</a>
          </div>
          <p className="copyright">© {new Date().getFullYear()} {site.name}</p>
        </footer>
      </body>
    </html>
  );
}
