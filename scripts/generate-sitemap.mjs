import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const siteUrl = 'https://aviationacademy.online';
const publicDir = path.resolve('public');
const topicDir = path.join(publicDir, 'topics');

async function collectTopicPages(directory, relative = '') {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }

  const pages = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const childRelative = path.posix.join(relative, entry.name);
    const indexPath = path.join(directory, entry.name, 'index.html');
    try {
      await readdir(path.dirname(indexPath));
      pages.push(`/topics/${childRelative}/`);
      pages.push(...await collectTopicPages(path.join(directory, entry.name), childRelative));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return pages;
}

const topicPaths = await collectTopicPages(topicDir);
const urls = ['/', ...topicPaths].sort((a, b) => a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b));
const entries = urls.map((url, index) => {
  const priority = url === '/' ? '1.0' : '0.8';
  const frequency = url === '/' ? 'weekly' : 'monthly';
  return `  <url><loc>${siteUrl}${url}</loc><changefreq>${frequency}</changefreq><priority>${priority}</priority></url>`;
});

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

await writeFile(path.join(publicDir, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(path.join(publicDir, 'robots.txt'), robots, 'utf8');
console.log(`Generated sitemap.xml with ${urls.length} URLs and robots.txt.`);
