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
    title: 'About Us | North Hindi Pandit Hyderabad',
    description:
      'Trusted North Indian Hindi Pandits in Hyderabad since 2011 with 20+ years Vedic experience from Varanasi & Ayodhya. Call +91 91830 89880.',
    canonical: `${SITE_URL}/about`
  },
  {
    slug: 'contact',
    title: 'Contact Us | North Hindi Pandit Hyderabad',
    description:
      'Contact North Hindi Pandit in Hyderabad & Secunderabad for Shubh Muhurat, Grihapravesh, Satyanarayan Puja & Hawan bookings. Call +91 91830 89880.',
    canonical: `${SITE_URL}/contact`
  },
  {
    slug: 'review',
    title: 'Devotee Reviews | North Hindi Pandit Hyderabad',
    description:
      'Read verified 4.9/5 devotee reviews for North Hindi Pandit in Hyderabad across Grihapravesh, Satyanarayan Katha, Rudrabhishek & Vedic Hawan.',
    canonical: `${SITE_URL}/review`
  },
  {
    slug: 'services/griha-pravesh-pandit-hyderabad',
    title: 'Griha Pravesh Pandit Hyderabad | North Hindi Pandit',
    description:
      'Book verified North Indian Hindi Pandit for Griha Pravesh & Vastu Shanti Puja in Hyderabad (₹3,100 onwards) with pure Samagri. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/griha-pravesh-pandit-hyderabad`
  },
  {
    slug: 'services/satyanarayan-puja-pandit-hyderabad',
    title: 'Satyanarayan Puja Pandit Hyderabad | North Hindi Pandit',
    description:
      'Book experienced Hindi Pandit for Satyanarayan Puja & Katha in Hyderabad & Secunderabad (₹2,100 onwards) with full Samagri. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/satyanarayan-puja-pandit-hyderabad`
  },
  {
    slug: 'services/rudrabhishek-puja-pandit-hyderabad',
    title: 'Maha Rudrabhishek Pandit Hyderabad | North Hindi Pandit',
    description:
      'Book Kashi & Ayodhya Pandits for Maha Rudrabhishek Puja in Hyderabad (₹2,500 onwards; ₹5,100 with Hawan) & 11 Dravyas. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/rudrabhishek-puja-pandit-hyderabad`
  },
  {
    slug: 'services/hindu-marriage-pandit-hyderabad',
    title: 'Hindu Marriage Pandit Hyderabad | North Hindi Pandit',
    description:
      'Book experienced North Indian Hindi Pandit for Hindu Marriage (Vivah Sanskar) in Hyderabad with Saptapadi, Kanyadaan & Hawan. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/hindu-marriage-pandit-hyderabad`
  },
  {
    slug: 'services/ganesh-puja-hawan-pandit-hyderabad',
    title: 'Ganesh Puja & Hawan Hyderabad | North Hindi Pandit',
    description:
      'Book verified North Indian Hindi Pandit for Ganesh Puja & Hawan in Hyderabad & Secunderabad (₹2,100 onwards) with pure Samagri. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/ganesh-puja-hawan-pandit-hyderabad`
  },
  {
    slug: 'services/office-opening-puja-pandit-hyderabad',
    title: 'Office Opening Puja Hyderabad | North Hindi Pandit',
    description:
      'Book experienced Hindi Pandit for Office Opening, Shop Puja, Ganesh-Lakshmi & Vastu Archana in Hyderabad (₹2,500 onwards). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/office-opening-puja-pandit-hyderabad`
  },
  {
    slug: 'services/vastu-shanti-navagraha-pandit-hyderabad',
    title: 'Navagraha & Vastu Puja Hyderabad | North Hindi Pandit',
    description:
      'Book verified Vedic Pandit for Navagraha Shanti Puja & Vastu Dosh Nivaran Hawan in Hyderabad & Secunderabad (₹3,100 onwards). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/vastu-shanti-navagraha-pandit-hyderabad`
  },
  {
    slug: 'services/maha-lakshmi-kuber-puja-pandit-hyderabad',
    title: 'Lakshmi Kuber Puja Hyderabad | North Hindi Pandit',
    description:
      'Book experienced Hindi Pandit for Maha Lakshmi & Kuber Puja, Shree Suktam Path & Hawan in Hyderabad (₹2,500 onwards). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/maha-lakshmi-kuber-puja-pandit-hyderabad`
  },
  {
    slug: 'services/namkaran-sanskar-pandit-hyderabad',
    title: 'Namkaran Sanskar Pandit Hyderabad | North Hindi Pandit',
    description:
      'Book verified North Indian Hindi Pandit for Namkaran Sanskar (Baby Naming Ceremony) & Puja in Hyderabad (₹2,100 onwards). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/namkaran-sanskar-pandit-hyderabad`
  },
  {
    slug: 'services/maha-mrityunjaya-jaap-pandit-hyderabad',
    title: 'Maha Mrityunjaya Jaap Hyderabad | North Hindi Pandit',
    description:
      'Book Kashi Vedic Pandits for Maha Mrityunjaya Jaap, Rudra Anushthan & Hawan in Hyderabad for health & longevity (₹3,500 onwards). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/maha-mrityunjaya-jaap-pandit-hyderabad`
  },
  {
    slug: 'services/chandi-hawan-durga-puja-pandit-hyderabad',
    title: 'Chandi Hawan & Durga Puja | North Hindi Pandit',
    description:
      'Book experienced North Indian Pandit for Durga Saptashati Path, Navratri & Chandi Hawan in Hyderabad (₹4,100 onwards). Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/chandi-hawan-durga-puja-pandit-hyderabad`
  },
  {
    slug: 'services/custom-vedic-puja-hawan-hyderabad',
    title: 'Sundarkand & Custom Puja | North Hindi Pandit',
    description:
      'Book verified Hindi Pandit for Sundarkand Path, Mundan, Janeu, Pitru Paksha & Custom Vedic Puja in Hyderabad with Samagri. Call +91 91830 89880.',
    canonical: `${SITE_URL}/services/custom-vedic-puja-hawan-hyderabad`
  },
  {
    slug: 'services/online-puja',
    title: 'Online Puja by Hindi Pandit | Video Call Puja',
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
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta property="og:description"\n    content="${route.description}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:title" content="${route.title}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/i,
    `<meta name="twitter:description"\n    content="${route.description}" />`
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
