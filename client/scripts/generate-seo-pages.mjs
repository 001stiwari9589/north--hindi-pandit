import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('[SEO Generator] dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

const routes = [
  {
    slug: 'about',
    title: 'About Us | North Indian Hindi Pandit in Hyderabad',
    description:
      'Learn about our 20+ yrs experienced Varanasi & Ayodhya Vedic Pandits in Hyderabad & Secunderabad. Authentic Hindi Puja & pure Samagri.',
    canonical: 'https://www.northhindipandit.in/about'
  },
  {
    slug: 'contact',
    title: 'Contact Us | North Indian Hindi Pandit in Hyderabad',
    description:
      'Contact our senior North Indian Hindi Pandits in Hyderabad for Shubh Muhurat, Grihapravesh, Satyanarayan Puja & Hawan. Call +91 91830 89880.',
    canonical: 'https://www.northhindipandit.in/contact'
  },
  {
    slug: 'review',
    title: 'Devotee Reviews | North Indian Hindi Pandit Hyderabad',
    description:
      'Read verified 5-star devotee reviews for our North Indian Hindi Pandits in Hyderabad across Grihapravesh, Satyanarayan Katha & Rudrabhishek.',
    canonical: 'https://www.northhindipandit.in/review'
  }
];

for (const route of routes) {
  let html = baseHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${route.title}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="description"\n    content="${route.description}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${route.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${route.canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${route.title}" />`
  );

  const outDir = path.join(distDir, route.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
  console.log(`[SEO Generator] Generated ${route.slug}/index.html -> canonical: ${route.canonical}`);
}
