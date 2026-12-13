import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getDBStatus,
  AdminUser,
  Service,
  Pandit,
  Review,
  GalleryItem,
  SiteSetting,
  SeoMeta,
  BlogPost
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const dataDir = process.env.VERCEL ? path.join('/tmp', 'data') : path.join(__dirname, 'data');
export const uploadsDir = process.env.VERCEL ? path.join('/tmp', 'uploads') : path.join(__dirname, 'uploads');

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

export function readJSON(filePath, fallback = []) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

export function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export const FILES = {
  admin: path.join(dataDir, 'admin.json'),
  bookings: path.join(dataDir, 'bookings.json'),
  inquiries: path.join(dataDir, 'inquiries.json'),
  reviews: path.join(dataDir, 'reviews.json'),
  services: path.join(dataDir, 'services.json'),
  pandits: path.join(dataDir, 'pandits.json'),
  gallery: path.join(dataDir, 'gallery.json'),
  settings: path.join(dataDir, 'settings.json'),
  seo: path.join(dataDir, 'seo.json'),
  blog: path.join(dataDir, 'blog.json')
};

export const DEFAULT_SERVICES = [
  {
    id: 'griha-pravesh-puja',
    title: 'Griha Pravesh & Vastu Shanti',
    slug: 'griha-pravesh-pandit-hyderabad',
    shortDescription: 'Complete housewarming rituals with Kalash Sthapana, Vastu Shanti, Navagraha Hawan & pure Samagri.',
    fullDescription: '<p>Griha Pravesh is the sacred Vedic ceremony performed before entering a new home or apartment. Our Varanasi and Ayodhya scholars perform Dwar Puja, Kalash Sthapana, Ganapati Puja, Vastu Purusha invocation, and Navagraha Hawan with 100% pure Samagri.</p>',
    image: '/images/grihapravesh_puja.jpg',
    price: '₹3,100 onwards',
    duration: '2.5 - 3 Hours',
    samagriList: ['Kalash & Coconut', 'Mango Leaves & Marigold', 'Pure Desi Cow Ghee', 'Hawan Samidha & Herbs', 'Navadhanya & Gangajal'],
    faqs: [
      { q: 'Do you bring complete Grihapravesh Samagri?', a: 'Yes, our Acharyas bring 100% authentic Vedic Samagri. Devotees only arrange fresh milk and sweets.' },
      { q: 'Can you help find Shubh Muhurat?', a: 'Yes, we calculate the auspicious Grihapravesh Muhurat based on your Nakshatra and Panchang.' }
    ],
    active: true,
    sortOrder: 1,
    metaTitle: 'Griha Pravesh Puja in Hyderabad | North Indian Hindi Pandit',
    metaDescription: 'Book verified North Indian Hindi Pandit for Griha Pravesh & Vastu Shanti Puja in Hyderabad with pure Samagri. Call +91 91830 89880.',
    ogImage: 'https://www.northhindipandit.in/images/grihapravesh_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/griha-pravesh-pandit-hyderabad'
  },
  {
    id: 'satyanarayan-katha',
    title: 'Satyanarayan Puja & Katha',
    slug: 'satyanarayan-puja-pandit-hyderabad',
    shortDescription: 'Traditional Purnima & Ekadashi Satyanarayan Katha in Hindi/Sanskrit with Prasad & Aarti.',
    fullDescription: '<p>Lord Satyanarayan Puja brings peace, prosperity, and harmony to the family. Performed in authentic North Indian Hindi and Sanskrit vidhi with all five Adhyayas of Katha, Panchamrit, and Havan.</p>',
    image: '/images/satyanarayan_puja.jpg',
    price: '₹2,100 onwards',
    duration: '1.5 - 2 Hours',
    samagriList: ['Shri Satyanarayan Photo & Chowki Cloth', 'Kalash, Supari & Betel Leaves', 'Panchamrit Ingredients', 'Dhoop, Deep & Kapur'],
    faqs: [
      { q: 'How long does Satyanarayan Katha take?', a: 'Complete Puja, five chapters of Katha, and Aarti typically take 1.5 to 2 hours.' }
    ],
    active: true,
    sortOrder: 2,
    metaTitle: 'Satyanarayan Puja & Katha Pandit in Hyderabad | North Hindi Pandit',
    metaDescription: 'Book experienced Hindi Pandit for Satyanarayan Puja & Katha in Hyderabad & Secunderabad. Pure Samagri & punctual arrival.',
    ogImage: 'https://www.northhindipandit.in/images/satyanarayan_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/satyanarayan-puja-pandit-hyderabad'
  },
  {
    id: 'rudrabhishek-puja',
    title: 'Maha Rudrabhishek & Shiv Puja',
    slug: 'rudrabhishek-puja-pandit-hyderabad',
    shortDescription: 'Shukla Yajurveda Rudrashtadhyayi path with Panchamrit, Bilva Patra & Rudra Hawan.',
    fullDescription: '<p>Maha Rudrabhishek invokes Lord Shiva for health, obstacle removal, and spiritual peace. Performed strictly according to Shukla Yajurveda Rudrashtadhyayi mantras.</p>',
    image: '/images/rudrabhishek_puja.jpg',
    price: '₹2,500 onwards',
    duration: '2 Hours',
    samagriList: ['Bilva Patra & Dhatura', 'Bhasma & Rudraksha', 'Panchamrit & Gangajal', 'Shringi & Hawan Samagri'],
    faqs: [],
    active: true,
    sortOrder: 3,
    metaTitle: 'Maha Rudrabhishek Pandit in Hyderabad | Vedic Shiv Puja',
    metaDescription: 'Book Kashi & Ayodhya Pandits for Maha Rudrabhishek Puja in Hyderabad with Shukla Yajurveda chanting.',
    ogImage: 'https://www.northhindipandit.in/images/rudrabhishek_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/rudrabhishek-puja-pandit-hyderabad'
  },
  {
    id: 'navagraha-shanti',
    title: 'Navagraha & Vastu Shanti Hawan',
    slug: 'vastu-shanti-navagraha-pandit-hyderabad',
    shortDescription: 'Nine-planet appeasement, Vastu Dosh Nivaran & Vedic Hawan with Navagraha Samidha.',
    fullDescription: '<p>Appease all nine celestial planets (Surya, Chandra, Mangal, Budha, Guru, Shukra, Shani, Rahu, Ketu) with authentic Navagraha Jap and nine-wood Hawan.</p>',
    image: '/images/navagraha_puja.jpg',
    price: '₹3,100 onwards',
    duration: '2.5 Hours',
    samagriList: ['9 Sacred Navagraha Woods', 'Navadhanya', 'Pure Cow Ghee', 'Vastu Yantra & Kalash'],
    faqs: [],
    active: true,
    sortOrder: 4,
    metaTitle: 'Vastu Shanti & Navagraha Puja Pandit in Hyderabad',
    metaDescription: 'Authentic Navagraha Shanti and Vastu Dosh Nivaran Hawan by North Indian Hindi Pandits in Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/navagraha_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/vastu-shanti-navagraha-pandit-hyderabad'
  },
  {
    id: 'office-opening-puja',
    title: 'Office & Business Opening Puja',
    slug: 'office-opening-puja-pandit-hyderabad',
    shortDescription: 'Ganesh-Lakshmi Puja, Vastu Sankalp & auspicious Shubh Labh ceremony for new offices & shops.',
    fullDescription: '<p>Bless your new office, IT workspace, clinic, or retail showroom in Hyderabad with Ganapati, Maha Lakshmi, and Kuber Puja for growth and prosperity.</p>',
    image: '/images/office_opening_puja.jpg',
    price: '₹2,500 onwards',
    duration: '1.5 - 2 Hours',
    samagriList: ['Ganesh-Lakshmi Kalash', 'Shubh Labh & Swastik Samagri', 'Hawan Kund & Pure Ghee'],
    faqs: [],
    active: true,
    sortOrder: 5,
    metaTitle: 'Office Opening Puja Pandit in Hyderabad | Business & Shop Puja',
    metaDescription: 'Book North Indian Hindi Pandit for Office Opening, Shop Inauguration & Ganesh Lakshmi Puja across Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/office_opening_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/office-opening-puja-pandit-hyderabad'
  },
  {
    id: 'vivah-sanskar',
    title: 'Vivah Sanskar (North Indian Marriage)',
    slug: 'vivah-sanskar-hindi-pandit-hyderabad',
    shortDescription: 'Complete Vedic wedding rituals: Tilak, Haldi, Jaimala, Kanyadaan, Saptapadi & Bidaai.',
    fullDescription: '<p>Complete North Indian, UP, Bihari, and Banarasi wedding ceremony conducted with clear Hindi explanations of every Vedic Mantra and Saptapadi vow.</p>',
    image: '/images/marriage_sanskar.jpg',
    price: 'Custom Package',
    duration: '4 - 5 Hours',
    samagriList: ['Complete Vivah Hawan Samagri', 'Varmala & Gathbandhan', 'Kalash & Sindoor Daan Samagri'],
    faqs: [],
    active: true,
    sortOrder: 6,
    metaTitle: 'North Indian Marriage Pandit in Hyderabad | Vivah Sanskar',
    metaDescription: 'Experienced Hindi & Banarasi Pandits for North Indian Vivah Sanskar in Hyderabad with complete Vedic mantras.',
    ogImage: 'https://www.northhindipandit.in/images/marriage_sanskar.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/vivah-sanskar-hindi-pandit-hyderabad'
  }
];

export const DEFAULT_PANDITS = [
  {
    id: 'pandit-1',
    name: 'Acharya Pandit Ramshankar Tiwari',
    photo: '/vedic_pandit_hawan.jpg',
    experience: '22+ Years (Kashi Vidwan)',
    languages: ['Hindi', 'Sanskrit', 'Bhojpuri', 'English'],
    specialities: ['Griha Pravesh', 'Vastu Shanti', 'Maha Rudrabhishek', 'Vivah Sanskar'],
    areasCovered: ['Gachibowli', 'Hitec City', 'Kondapur', 'Madhapur', 'Jubilee Hills'],
    active: true,
    sortOrder: 1
  },
  {
    id: 'pandit-2',
    name: 'Acharya Pandit Devendra Mishra',
    photo: '/images/satyanarayan_puja.jpg',
    experience: '18+ Years (Ayodhya Parampara)',
    languages: ['Hindi', 'Sanskrit', 'Awadhi'],
    specialities: ['Satyanarayan Katha', 'Sundarkand Path', 'Navagraha Shanti', 'Namkaran'],
    areasCovered: ['Kukatpally', 'Miyapur', 'Chandanagar', 'Nizampet', 'Bachupally'],
    active: true,
    sortOrder: 2
  },
  {
    id: 'pandit-3',
    name: 'Pandit Vishwanath Shastri',
    photo: '/images/rudrabhishek_puja.jpg',
    experience: '15+ Years (Vedic Karmakand)',
    languages: ['Hindi', 'Sanskrit', 'Marathi', 'Telugu'],
    specialities: ['Office Opening Puja', 'Lakshmi Kuber Puja', 'Maha Mrityunjaya Jap'],
    areasCovered: ['Secunderabad', 'Begumpet', 'Banjara Hills', 'Uppal', 'Manikonda'],
    active: true,
    sortOrder: 3
  }
];

export const DEFAULT_SETTINGS = {
  key: 'main',
  businessName: 'Banarasi Pandit - North Hindi Pandit',
  logoUrl: '/logo.png',
  primaryPhone: '+91 91830 89880',
  secondaryPhone: '+91 77720 35222',
  whatsappNumber: '919183089880',
  email: 'contact@northhindipandit.in',
  address: 'Hyderabad & Secunderabad, Telangana, India',
  serviceAreas: 'Gachibowli, Kondapur, Madhapur, Kukatpally, Miyapur, Hitec City, Jubilee Hills, Banjara Hills, Secunderabad, Manikonda, Begumpet, Uppal',
  workingHours: 'Mon - Sun: 5:00 AM - 10:30 PM',
  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: ''
  },
  footerText: 'Authentic Vedic Puja & Hawan rituals performed by 20+ years experienced North Indian, Banarasi, Bihari & Marathi Pandits across Hyderabad with 100% pure Samagri.',
  heroHeading: 'Book Best North Indian Hindi & Banarasi Pandit in Hyderabad & Near You',
  heroSubheading: 'Experienced Vedic Pandits for Griha Pravesh, Satyanarayan Katha, Rudrabhishek & Hawan with 100% Pure Samagri.',
  heroCtaText: 'Book Now',
  announcementText: 'Shubh Muhurat Bookings Open — 100% Pure Vedic Samagri Included Across Hyderabad & Secunderabad',
  announcementEnabled: false
};

export const DEFAULT_SEO = [
  {
    id: 'seo-home',
    pageKey: 'home',
    pageLabel: 'Home Page (/)',
    metaTitle: 'North Indian Hindi Pandit in Hyderabad | Vedic Puja & Hawan',
    metaDescription: 'Book 20+ yrs experienced North Indian Hindi Pandits in Hyderabad for Grihapravesh, Satyanarayan & Hawan with pure Samagri. Call +91 91830 89880.',
    ogImage: 'https://www.northhindipandit.in/vedic_pandit_hawan.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/'
  },
  {
    id: 'seo-about',
    pageKey: 'about',
    pageLabel: 'About Page (/about)',
    metaTitle: 'About Us | North Indian Hindi Pandit in Hyderabad',
    metaDescription: 'Learn about our 20+ yrs experienced Varanasi & Ayodhya Vedic Pandits in Hyderabad & Secunderabad. Authentic Hindi Puja & pure Samagri.',
    ogImage: 'https://www.northhindipandit.in/vedic_pandit_hawan.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/about'
  },
  {
    id: 'seo-contact',
    pageKey: 'contact',
    pageLabel: 'Contact Page (/contact)',
    metaTitle: 'Contact Us | North Indian Hindi Pandit in Hyderabad',
    metaDescription: 'Contact our senior North Indian Hindi Pandits in Hyderabad for Shubh Muhurat, Grihapravesh, Satyanarayan Puja & Hawan. Call +91 91830 89880.',
    ogImage: 'https://www.northhindipandit.in/vedic_pandit_hawan.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/contact'
  },
  {
    id: 'seo-review',
    pageKey: 'review',
    pageLabel: 'Reviews Page (/review)',
    metaTitle: 'Devotee Reviews | North Indian Hindi Pandit Hyderabad',
    metaDescription: 'Read verified 5-star devotee reviews for our North Indian Hindi Pandits in Hyderabad across Grihapravesh, Satyanarayan Katha & Rudrabhishek.',
    ogImage: 'https://www.northhindipandit.in/vedic_pandit_hawan.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/review'
  }
];

export const DEFAULT_GALLERY = [
  { id: 'gal-1', imageUrl: '/vedic_pandit_hawan.jpg', caption: 'Sacred Vedic Hawan Ceremony', category: 'Hero & Hawan', sortOrder: 1 },
  { id: 'gal-2', imageUrl: '/images/grihapravesh_puja.jpg', caption: 'Griha Pravesh & Vastu Shanti', category: 'Griha Pravesh', sortOrder: 2 },
  { id: 'gal-3', imageUrl: '/images/satyanarayan_puja.jpg', caption: 'Satyanarayan Puja & Katha', category: 'Satyanarayan Puja', sortOrder: 3 },
  { id: 'gal-4', imageUrl: '/images/rudrabhishek_puja.jpg', caption: 'Maha Rudrabhishek Ceremony', category: 'Rudrabhishek', sortOrder: 4 },
  { id: 'gal-5', imageUrl: '/images/navagraha_puja.jpg', caption: 'Navagraha Shanti Hawan', category: 'Navagraha', sortOrder: 5 },
  { id: 'gal-6', imageUrl: '/images/office_opening_puja.jpg', caption: 'Office & Business Opening Puja', category: 'Office Puja', sortOrder: 6 },
  { id: 'gal-7', imageUrl: '/images/marriage_sanskar.jpg', caption: 'North Indian Vivah Sanskar', category: 'Vivah Sanskar', sortOrder: 7 },
  { id: 'gal-8', imageUrl: '/images/ganesh_hawan.jpg', caption: 'Ganesh Puja & Hawan', category: 'Ganesh Puja', sortOrder: 8 },
  { id: 'gal-9', imageUrl: '/images/lakshmi_kuber_puja.jpg', caption: 'Lakshmi Kuber Puja', category: 'Lakshmi Puja', sortOrder: 9 },
  { id: 'gal-10', imageUrl: '/images/mrityunjaya_hawan.jpg', caption: 'Maha Mrityunjaya Jap & Hawan', category: 'Mrityunjaya', sortOrder: 10 },
  { id: 'gal-11', imageUrl: '/images/namkaran_sanskar.jpg', caption: 'Namkaran & Annaprashan Sanskar', category: 'Sanskar', sortOrder: 11 },
  { id: 'gal-12', imageUrl: '/images/sundarkand_hanuman.jpg', caption: 'Sundarkand Path & Hanuman Puja', category: 'Sundarkand', sortOrder: 12 },
  { id: 'gal-13', imageUrl: '/images/chandi_durga_puja.jpg', caption: 'Chandi Path & Durga Puja', category: 'Durga Puja', sortOrder: 13 }
];

export const DEFAULT_BLOG = [
  {
    id: 'blog-1',
    title: 'Griha Pravesh Puja Vidhi & Samagri Checklist in Hyderabad',
    slug: 'griha-pravesh-puja-vidhi-samagri-checklist',
    coverImage: '/images/grihapravesh_puja.jpg',
    excerpt: 'Complete step-by-step guide to Griha Pravesh rituals, Shubh Muhurat selection, and authentic Vedic Samagri.',
    content: '<p>Entering a new home is one of life\'s most auspicious milestones. Before moving in, performing Vastu Shanti and Griha Pravesh Puja purifies the space and invites positive energy.</p><h3>Key Rituals Included</h3><ul><li>Dwar Puja &amp; Toran Bandhan</li><li>Kalash Sthapana &amp; Ganapati Puja</li><li>Vastu Purusha &amp; Navagraha Hawan</li></ul>',
    published: true,
    metaTitle: 'Griha Pravesh Puja Vidhi & Samagri Checklist | North Hindi Pandit',
    metaDescription: 'Complete Griha Pravesh Puja Vidhi, Shubh Muhurat guide, and Vedic Samagri checklist for families in Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/grihapravesh_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/blog/griha-pravesh-puja-vidhi-samagri-checklist'
  }
];

export async function getCollection(key, Model, defaultData = [], sortOpts = { sortOrder: 1 }) {
  if (getDBStatus() && Model) {
    try {
      const docs = await Model.find().sort(sortOpts).lean();
      if (docs.length > 0) return docs;
      if (defaultData.length > 0) {
        await Model.insertMany(defaultData).catch(() => {});
        return defaultData;
      }
      return [];
    } catch (err) {
      console.error(`[DB Read ${key}]`, err.message);
    }
  }
  const file = FILES[key];
  const existing = readJSON(file, null);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  if (defaultData.length > 0) {
    writeJSON(file, defaultData);
    return defaultData;
  }
  return Array.isArray(existing) ? existing : [];
}

export async function getSettingsData() {
  if (getDBStatus()) {
    try {
      let doc = await SiteSetting.findOne({ key: 'main' }).lean();
      if (!doc) {
        doc = await SiteSetting.create(DEFAULT_SETTINGS);
        return doc.toObject();
      }
      return doc;
    } catch (err) {
      console.error('[DB Settings Read]', err.message);
    }
  }
  const existing = readJSON(FILES.settings, null);
  if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
    return { ...DEFAULT_SETTINGS, ...existing };
  }
  writeJSON(FILES.settings, DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function saveSettingsData(updates) {
  const merged = { ...(await getSettingsData()), ...updates, key: 'main', updatedAt: new Date() };
  if (getDBStatus()) {
    try {
      const doc = await SiteSetting.findOneAndUpdate(
        { key: 'main' },
        { $set: merged },
        { upsert: true, new: true }
      ).lean();
      return doc;
    } catch (err) {
      console.error('[DB Settings Write]', err.message);
    }
  }
  writeJSON(FILES.settings, merged);
  return merged;
}

export async function getAdminByUsername(username) {
  if (getDBStatus()) {
    try {
      const doc = await AdminUser.findOne({ username }).lean();
      if (doc) return doc;
    } catch {}
  }
  const list = readJSON(FILES.admin, []);
  return list.find((u) => u.username === username) || null;
}

export async function upsertAdminUser(username, passwordHash) {
  if (getDBStatus()) {
    try {
      await AdminUser.findOneAndUpdate(
        { username },
        { $set: { username, passwordHash, role: 'admin', updatedAt: new Date() } },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.error('[DB Admin Upsert]', err.message);
    }
  }
  const list = readJSON(FILES.admin, []);
  const idx = list.findIndex((u) => u.username === username);
  const record = { username, passwordHash, role: 'admin', updatedAt: new Date().toISOString() };
  if (idx === -1) list.push(record);
  else list[idx] = record;
  writeJSON(FILES.admin, list);
  return record;
}
