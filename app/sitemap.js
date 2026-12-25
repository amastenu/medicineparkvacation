import { getAllPages } from '@/lib/content';
import { site } from '@/lib/site';

// Regenerates itself. Add a markdown file and it appears here automatically.
export default function sitemap() {
  return getAllPages().map((p) => ({
    url: `${site.url}${p.slug}`,
    lastModified: p.date ? new Date(p.date) : new Date(),
    changeFrequency: p.name === 'home' ? 'weekly' : 'monthly',
    priority: p.name === 'home' ? 1 : 0.7,
  }));
}
