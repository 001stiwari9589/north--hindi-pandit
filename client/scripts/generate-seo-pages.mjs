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
const SITE_URL = 'https://www.northhindipandit.in';
const TODAY = new Date().toISOString().split('T')[0];

const routes = [
  {
    slug: 'about',
    title: 'About Us | North Hindi Pandit in Hyderabad',
    description:
      'Business since 2011 • Pandit ji ka anubhav 20+ saal. Verified Varanasi & Ayodhya Vedic Pandits in Hyderabad & Secunderabad.',
    canonical: `${SITE_URL}/about`
  },
  {
    slug: 'contact',
    title: 'Contact Us | North Hindi Pandit in Hyderabad',
    description:
      'Contact North Hindi Pandit in Hyderabad for Shubh Muhurat, Grihapravesh, Satyanarayan Puja & Hawan. Call +91 91830 89880.',
    canonical: `${SITE_URL}/contact`
  },
  {
    slug: 'review',
    title: 'Devotee Reviews | North Hindi Pandit Hyderabad',
    description:
      'Read verified 4.9/5 devotee reviews for North Hindi Pandit in Hyderabad across Grihapravesh, Satyanarayan Katha & Rudrabhishek.',
    canonical: `${SITE_URL}/review`
  },
  {
    slug: 'services/griha-pravesh-pandit-hyderabad',
    title: 'Griha Pravesh & Vastu Shanti Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book verified North Indian Hindi Pandit for Griha Pravesh & Vastu Shanti Puja in Hyderabad (₹3,100 onwards) with pure Samagri. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/griha-pravesh-pandit-hyderabad`
  },
  {
    slug: 'services/satyanarayan-puja-pandit-hyderabad',
    title: 'Satyanarayan Puja & Katha Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book experienced Hindi Pandit for Satyanarayan Puja & Katha in Hyderabad & Secunderabad (₹2,100 onwards). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/satyanarayan-puja-pandit-hyderabad`
  },
  {
    slug: 'services/rudrabhishek-puja-pandit-hyderabad',
    title: 'Maha Rudrabhishek Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book Kashi & Ayodhya Pandits for Maha Rudrabhishek Puja in Hyderabad (₹2,500 onwards; ₹5,100 with Hawan). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/rudrabhishek-puja-pandit-hyderabad`
  },
  {
    slug: 'services/hindu-marriage-pandit-hyderabad',
    title: 'Hindu Marriage (Vivah Sanskar) Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book experienced North Indian Hindi Pandit for Hindu Marriage (Vivah Sanskar) in Hyderabad with Saptapadi & Kanyadaan. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/hindu-marriage-pandit-hyderabad`
  },
  {
    slug: 'services/ganesh-puja-hawan-pandit-hyderabad',
    title: 'Ganesh Puja & Hawan Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book North Indian Hindi Pandit for Ganesh Puja & Hawan in Hyderabad (₹2,100 onwards) with authentic Samagri.',
    canonical: `${SITE_URL}/services/ganesh-puja-hawan-pandit-hyderabad`
  },
  {
    slug: 'services/office-opening-puja-pandit-hyderabad',
    title: 'Office & Business Opening Puja Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book Hindi Pandit for Office Opening, Shop Puja & Vastu Archana in Hyderabad (₹2,500 onwards).',
    canonical: `${SITE_URL}/services/office-opening-puja-pandit-hyderabad`
  },
  {
    slug: 'services/vastu-shanti-navagraha-pandit-hyderabad',
    title: 'Navagraha Shanti & Vastu Puja Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book Vedic Pandit for Navagraha Shanti Puja & Dosha Nivaran Hawan in Hyderabad (₹3,100 onwards).',
    canonical: `${SITE_URL}/services/vastu-shanti-navagraha-pandit-hyderabad`
  },
  {
    slug: 'services/maha-lakshmi-kuber-puja-pandit-hyderabad',
    title: 'Maha Lakshmi & Kuber Puja Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book Hindi Pandit for Maha Lakshmi & Kuber Puja and Shree Suktam Path in Hyderabad (₹2,500 onwards).',
    canonical: `${SITE_URL}/services/maha-lakshmi-kuber-puja-pandit-hyderabad`
  },
  {
    slug: 'services/namkaran-sanskar-pandit-hyderabad',
    title: 'Namkaran Sanskar Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book Hindi Pandit for Namkaran Sanskar (Baby Naming Ceremony) in Hyderabad (₹2,100 onwards).',
    canonical: `${SITE_URL}/services/namkaran-sanskar-pandit-hyderabad`
  },
  {
    slug: 'services/maha-mrityunjaya-jaap-pandit-hyderabad',
    title: 'Maha Mrityunjaya Jaap & Hawan Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book Kashi Vedic Pandits for Maha Mrityunjaya Jaap & Hawan in Hyderabad (₹3,500 onwards).',
    canonical: `${SITE_URL}/services/maha-mrityunjaya-jaap-pandit-hyderabad`
  },
  {
    slug: 'services/chandi-hawan-durga-puja-pandit-hyderabad',
    title: 'Chandi Hawan & Durga Puja Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book North Indian Pandit for Durga Saptashati & Chandi Hawan in Hyderabad (₹4,100 onwards).',
    canonical: `${SITE_URL}/services/chandi-hawan-durga-puja-pandit-hyderabad`
  },
  {
    slug: 'services/custom-vedic-puja-hawan-hyderabad',
    title: 'Sundarkand Path & Custom Puja Pandit in Hyderabad | North Hindi Pandit',
    description:
      'Book Hindi Pandit for Sundarkand, Mundan, Janeu & Custom Vedic Puja in Hyderabad.',
    canonical: `${SITE_URL}/services/custom-vedic-puja-hawan-hyderabad`
  },
  {
    slug: 'services/online-puja',
    title: 'Online Puja by North Indian Hindi Pandit | Live Video Call Puja',
    description:
      'Book Online Puja via live video call with verified North Indian Hindi Pandits for Satyanarayan Katha, Rudrabhishek, Jaap & Sankalp. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/online-puja`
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

  const outDir = path.join(distDir, ...route.slug.split('/'));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
  console.log(`[SEO Generator] Generated ${route.slug}/index.html -> canonical: ${route.canonical}`);
}

// Generate complete sitemap.xml in dist/ (and public/) with all active service pages
const sitemapUrls = [
  { loc: `${SITE_URL}/`, changefreq: 'daily', priority: '1.0' },
  ...routes.map((r) => ({
    loc: r.canonical,
    changefreq: 'weekly',
    priority: r.slug.startsWith('services/') ? '0.90' : '0.85'
  }))
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
fs.writeFileSync(path.resolve(__dirname, '../public/sitemap.xml'), sitemapXml, 'utf-8');
console.log(`[SEO Generator] Generated sitemap.xml with ${sitemapUrls.length} URLs`);
