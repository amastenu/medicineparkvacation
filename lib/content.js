import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const DIR = path.join(process.cwd(), 'content');

export function getAllSlugs() {
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''));
}

export function getPage(slug) {
  const file = path.join(DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  return { ...data, body: content };
}

export async function renderMarkdown(body) {
  const out = await remark().use(html).process(body);
  return out.toString();
}

export function getAllPages() {
  return getAllSlugs().map((s) => ({ ...getPage(s), name: s }));
}
