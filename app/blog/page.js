import Link from 'next/link';
import { getAllPages } from '@/lib/content';
import { site } from '@/lib/site';

export const metadata = {
  title: 'Blog - Medicine Park Vacation',
  description: 'Guides to hiking, fishing, swimming, food and events in Medicine Park, Oklahoma.',
  alternates: { canonical: `${site.url}/blog/` },
};

export default function Blog() {
  // Builds itself from the markdown files. Add an article, it shows up here.
  const posts = getAllPages()
    .filter((p) => p.type === 'post')
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="prose">
      <h1>Blog</h1>
      <ul className="post-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={p.slug}>{p.title}</Link>
            <p>{p.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
