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
    title: 'Grihapravesh & Vastu Shanti Puja',
    slug: 'griha-pravesh-pandit-hyderabad',
    shortDescription: 'Sacred house warming ceremony with Vastu Shanti, Navagraha Homa, and Hawan to sanctify your new home with divine energy, health, and prosperity.',
    fullDescription: '<p>Griha Pravesh is the sacred Vedic ceremony performed before entering a new home or apartment. Our Varanasi and Ayodhya scholars perform Dwar Puja, Kalash Sthapana, Ganapati Puja, Vastu Purusha invocation, and Navagraha Hawan with 100% pure Samagri.</p>',
    image: '/images/grihapravesh_puja.jpg',
    price: '₹3,100 onwards',
    duration: '3.5 - 4.5 Hrs',
    samagriList: ['Kalash & Coconut', 'Mango Leaves & Marigold', 'Pure Desi Cow Ghee', 'Hawan Samidha & Herbs', 'Navadhanya & Gangajal'],
    faqs: [{ q: 'Do you bring complete Grihapravesh Samagri?', a: 'Yes, our Acharyas bring 100% authentic Vedic Samagri.' }],
    active: true,
    sortOrder: 1,
    metaTitle: 'Griha Pravesh Puja in Hyderabad | North Indian Hindi Pandit',
    metaDescription: 'Book verified North Indian Hindi Pandit for Griha Pravesh & Vastu Shanti Puja in Hyderabad with pure Samagri.',
    ogImage: 'https://www.northhindipandit.in/images/grihapravesh_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/griha-pravesh-pandit-hyderabad'
  },
  {
    id: 'satyanarayan-katha',
    title: 'Satyanarayan Puja & Katha',
    slug: 'satyanarayan-puja-pandit-hyderabad',
    shortDescription: 'Lord Vishnu katha, panchamrit snan, and prasad vidhi for family wellbeing, mental peace, milestone celebrations, and fulfillment of heartfelt wishes.',
    fullDescription: '<p>Lord Satyanarayan Puja brings peace, prosperity, and harmony to the family. Performed in authentic North Indian Hindi and Sanskrit vidhi with all five Adhyayas of Katha, Panchamrit, and Havan.</p>',
    image: '/images/satyanarayan_puja.jpg',
    price: '₹2,100 onwards',
    duration: '2.0 - 2.5 Hrs',
    samagriList: ['Shri Satyanarayan Photo', 'Kalash, Supari & Betel Leaves', 'Panchamrit Ingredients', 'Dhoop, Deep & Kapur'],
    faqs: [{ q: 'How long does Satyanarayan Katha take?', a: 'Complete Puja, five chapters of Katha, and Aarti typically take 2 hours.' }],
    active: true,
    sortOrder: 2,
    metaTitle: 'Satyanarayan Puja & Katha Pandit in Hyderabad | North Hindi Pandit',
    metaDescription: 'Book experienced Hindi Pandit for Satyanarayan Puja & Katha in Hyderabad & Secunderabad.',
    ogImage: 'https://www.northhindipandit.in/images/satyanarayan_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/satyanarayan-puja-pandit-hyderabad'
  },
  {
    id: 'rudrabhishek-puja',
    title: 'Maha Rudrabhishek Puja',
    slug: 'rudrabhishek-puja-pandit-hyderabad',
    shortDescription: 'Potent Vedic abhishek of Shivling with milk, honey, sugarcane juice, and sacred bel patra while chanting Namakam & Chamakam stotrams.',
    fullDescription: '<p>Maha Rudrabhishek invokes Lord Shiva for health, obstacle removal, and spiritual peace. Performed strictly according to Shukla Yajurveda Rudrashtadhyayi mantras.</p>',
    image: '/images/rudrabhishek_puja.jpg',
    price: '₹2,500 onwards',
    duration: '2.5 - 3.0 Hrs',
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
    id: 'vivah-sanskar',
    title: 'Hindu Marriage (Vivah Sanskar) Pandit in Hyderabad',
    slug: 'hindu-marriage-pandit-hyderabad',
    shortDescription: 'Authentic North Indian, Banarasi, Bihari & UP Hindu marriage (Vivah Sanskar) with Saptapadi, Kanyadaan, Jaimala, and Vedic Hawan by senior Acharyas.',
    fullDescription: '<p>Complete North Indian, UP, Bihari, and Banarasi Hindu Wedding (Vivah Sanskar) conducted in Hyderabad & Secunderabad with clear Hindi explanation of every Vedic mantra, Kanyadaan, Panigrahan, and Saptapadi (7 Pheras).</p>',
    image: '/images/marriage_sanskar.jpg',
    price: 'Price ke liye call karein',
    duration: '4.0 - 6.0 Hrs',
    samagriList: ['Complete Vivah Hawan Samagri', 'Varmala & Gathbandhan', 'Kalash, Haldi, Kumkum & Sindoor Daan Samagri', 'Pure Desi Cow Ghee & Samidha'],
    faqs: [
      { q: 'Kya aap North Indian / Bihari / Banarasi Vidhi se Vivah karate hain?', a: 'Haan, hamare Acharya UP, Bihar, Banaras, Uttarakhand aur North Indian sabhi paramparaon se Vivah Sanskar sampann karate hain.' },
      { q: 'Vivah Sanskar mein kitna samay lagta hai?', a: 'Samanya Vivah Sanskar aur Saptapadi vidhi mein lagbhag 4 se 6 ghante lagte hain.' },
      { q: 'Kya Vivah Pujan ki samagri aap laate hain?', a: 'Haan, hawan aur mukhya pujan samagri hum laate hain; mandap, phoolmala aur kuch parivarik vastra yajman dwara arrange kiye jaate hain.' },
      { q: 'Vivah ki dakshina / price kaise tay hoti hai?', a: 'Venue, samay, aur rituals (Tilak, Haldi, Mandap, Vivah) ke hisaab se dakshina tay hoti hai — sahi price ke liye +91 91830 89880 par call karein.' }
    ],
    active: true,
    sortOrder: 4,
    metaTitle: 'Hindu Marriage (Vivah Sanskar) Pandit in Hyderabad | North Hindi Pandit',
    metaDescription: 'Book experienced North Indian Hindi Pandit for Hindu Marriage (Vivah Sanskar) in Hyderabad with Saptapadi, Kanyadaan & complete Vedic vidhi. Call +91 91830 89880.',
    ogImage: 'https://www.northhindipandit.in/images/marriage_sanskar.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/hindu-marriage-pandit-hyderabad'
  },
  {
    id: 'ganesh-puja-hawan',
    title: 'Ganesh Puja & Hawan',
    slug: 'ganesh-puja-hawan-pandit-hyderabad',
    shortDescription: 'Invoking Lord Ganesha to dissolve obstacles, bless new vehicles, academic endeavors, and bring auspicious beginnings to every venture.',
    fullDescription: '<p>Vedic Ganapati Puja & Hawan performed for new beginnings, vehicle puja, home blessings, and obstacle removal.</p>',
    image: '/images/ganesh_hawan.jpg',
    price: '₹2,100 onwards',
    duration: '1.5 - 2.0 Hrs',
    samagriList: ['Durva Grass & Modak', 'Red Hibiscus & Kalash', 'Pure Cow Ghee & Hawan Samagri'],
    faqs: [],
    active: true,
    sortOrder: 5,
    metaTitle: 'Ganesh Puja & Hawan Pandit in Hyderabad | North Hindi Pandit',
    metaDescription: 'Book North Indian Hindi Pandit for Ganesh Puja & Hawan in Hyderabad with authentic Samagri.',
    ogImage: 'https://www.northhindipandit.in/images/ganesh_hawan.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/ganesh-puja-hawan-pandit-hyderabad'
  },
  {
    id: 'office-opening-puja',
    title: 'Office & Business Opening Puja',
    slug: 'office-opening-puja-pandit-hyderabad',
    shortDescription: 'Vastu archana, Ganapati homa, and Lakshmi puja to purify commercial spaces, attract positive footfall, and ensure prosperous business growth.',
    fullDescription: '<p>Bless your new office, IT workspace, clinic, or retail showroom in Hyderabad with Ganapati, Maha Lakshmi, and Kuber Puja for growth and prosperity.</p>',
    image: '/images/office_opening_puja.jpg',
    price: '₹2,500 onwards',
    duration: '2.5 - 3.0 Hrs',
    samagriList: ['Ganesh-Lakshmi Kalash', 'Shubh Labh & Swastik Samagri', 'Hawan Kund & Pure Ghee'],
    faqs: [],
    active: true,
    sortOrder: 6,
    metaTitle: 'Office Opening Puja Pandit in Hyderabad | Business & Shop Puja',
    metaDescription: 'Book North Indian Hindi Pandit for Office Opening, Shop Inauguration & Ganesh Lakshmi Puja across Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/office_opening_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/office-opening-puja-pandit-hyderabad'
  },
  {
    id: 'navagraha-shanti',
    title: 'Navagraha Shanti Puja',
    slug: 'vastu-shanti-navagraha-pandit-hyderabad',
    shortDescription: 'Calm malefic planetary afflictions (doshas) and invoke favorable celestial blessings through specialized herb ahutis and navagraha homa.',
    fullDescription: '<p>Appease all nine celestial planets (Surya, Chandra, Mangal, Budha, Guru, Shukra, Shani, Rahu, Ketu) with authentic Navagraha Jap and nine-wood Hawan.</p>',
    image: '/images/navagraha_puja.jpg',
    price: '₹3,100 onwards',
    duration: '2.5 - 3.0 Hrs',
    samagriList: ['9 Sacred Navagraha Woods', 'Navadhanya', 'Pure Cow Ghee', 'Vastu Yantra & Kalash'],
    faqs: [],
    active: true,
    sortOrder: 7,
    metaTitle: 'Vastu Shanti & Navagraha Puja Pandit in Hyderabad',
    metaDescription: 'Authentic Navagraha Shanti and Vastu Dosh Nivaran Hawan by North Indian Hindi Pandits in Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/navagraha_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/vastu-shanti-navagraha-pandit-hyderabad'
  },
  {
    id: 'maha-lakshmi-kuber',
    title: 'Maha Lakshmi & Kuber Puja',
    slug: 'maha-lakshmi-kuber-puja-pandit-hyderabad',
    shortDescription: 'Special Vedic archana with Shree Suktam path, lotus offerings, and Kuber mantra chanting for persistent financial abundance and business wealth.',
    fullDescription: '<p>Vedic Maha Lakshmi & Kuber Puja with Shree Suktam & Kanakadhara Stotram for prosperity and financial stability.</p>',
    image: '/images/lakshmi_kuber_puja.jpg',
    price: '₹2,500 onwards',
    duration: '2.0 - 2.5 Hrs',
    samagriList: ['Lotus Flowers & Kamal Gatta', 'Kuber Yantra', 'Pure Desi Ghee & Hawan Samagri'],
    faqs: [],
    active: true,
    sortOrder: 8,
    metaTitle: 'Maha Lakshmi & Kuber Puja Pandit in Hyderabad',
    metaDescription: 'Book Hindi Pandit for Maha Lakshmi & Kuber Puja in Hyderabad with Shree Suktam chanting.',
    ogImage: 'https://www.northhindipandit.in/images/lakshmi_kuber_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/maha-lakshmi-kuber-puja-pandit-hyderabad'
  },
  {
    id: 'namkaran-sanskar',
    title: 'Namkaran Sanskar (Baby Naming)',
    slug: 'namkaran-sanskar-pandit-hyderabad',
    shortDescription: 'Auspicious newborn naming ceremony with astrological nakshatra calculation, ayushya hawan, and divine blessings for a vibrant future.',
    fullDescription: '<p>Sacred Vedic Namkaran & Annaprashan Sanskar for newborns with Nakshatra consultation and Ayushya Hawan.</p>',
    image: '/images/namkaran_sanskar.jpg',
    price: '₹2,100 onwards',
    duration: '1.5 - 2.0 Hrs',
    samagriList: ['Kalash & Akshata', 'Honey & Ghee', 'Ayushya Hawan Samagri'],
    faqs: [],
    active: true,
    sortOrder: 9,
    metaTitle: 'Namkaran Sanskar Baby Naming Pandit in Hyderabad',
    metaDescription: 'Book North Indian Pandit for Namkaran Sanskar & Baby Naming Ceremony in Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/namkaran_sanskar.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/namkaran-sanskar-pandit-hyderabad'
  },
  {
    id: 'maha-mrityunjaya-jaap',
    title: 'Maha Mrityunjaya Jaap & Hawan',
    slug: 'maha-mrityunjaya-jaap-pandit-hyderabad',
    shortDescription: 'Potent Vedic chant and sacred hawan for rapid recovery from prolonged illness, negative energies, and long, healthy life protection.',
    fullDescription: '<p>Authentic Maha Mrityunjaya Mantra Jaap and Dashansh Hawan performed by senior Kashi Acharyas for health and longevity.</p>',
    image: '/images/mrityunjaya_hawan.jpg',
    price: '₹3,500 onwards',
    duration: '3.0 - 4.0 Hrs',
    samagriList: ['Bilva Patra & Giloy', 'Black Sesame & Pure Ghee', 'Rudra Hawan Samagri'],
    faqs: [],
    active: true,
    sortOrder: 10,
    metaTitle: 'Maha Mrityunjaya Jaap & Hawan Pandit in Hyderabad',
    metaDescription: 'Book Vedic Acharyas for Maha Mrityunjaya Jaap & Hawan in Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/mrityunjaya_hawan.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/maha-mrityunjaya-jaap-pandit-hyderabad'
  },
  {
    id: 'chandi-durga-puja',
    title: 'Chandi Hawan & Durga Puja',
    slug: 'chandi-hawan-durga-puja-pandit-hyderabad',
    shortDescription: 'Grand Shakti yagya for overcoming complex obstacles, legal matters, family harmony, and enveloping your family in divine protection.',
    fullDescription: '<p>Complete Durga Saptashati Path & Chandi Hawan performed by learned Shakti scholars.</p>',
    image: '/images/chandi_durga_puja.jpg',
    price: '₹4,100 onwards',
    duration: '4.0 - 5.0 Hrs',
    samagriList: ['Red Chunari & Sindoor', 'Panchmeva & Pure Ghee', 'Navadurga Hawan Samagri'],
    faqs: [],
    active: true,
    sortOrder: 11,
    metaTitle: 'Chandi Hawan & Durga Puja Pandit in Hyderabad',
    metaDescription: 'Book North Indian Pandit for Durga Saptashati & Chandi Hawan in Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/chandi_durga_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/chandi-hawan-durga-puja-pandit-hyderabad'
  },
  {
    id: 'other-puja-hawan',
    title: 'Other Puja & Hawan',
    slug: 'custom-vedic-puja-hawan-hyderabad',
    shortDescription: 'Looking for a specific ritual? We conduct Mundan, Janeu, Shradh, Sundarkand Path, and all regional UP/Bihar/Rajasthan family anushthans.',
    fullDescription: '<p>Customized Vedic Anushthans including Sundarkand Path, Ramayan Path, Mundan, Janeu, Bhoomi Pujan, and Shraddh rituals.</p>',
    image: '/images/sundarkand_hanuman.jpg',
    price: 'Flexible',
    duration: 'Flexible',
    samagriList: ['Custom Puja Samagri Included'],
    faqs: [],
    active: true,
    sortOrder: 12,
    metaTitle: 'Sundarkand Path & Custom Puja Pandit in Hyderabad',
    metaDescription: 'Book Hindi Pandit for Sundarkand, Mundan, Janeu & Custom Vedic Puja in Hyderabad.',
    ogImage: 'https://www.northhindipandit.in/images/sundarkand_hanuman.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/custom-vedic-puja-hawan-hyderabad'
  },
  {
    id: 'online-puja',
    title: 'Online Puja (Live Video Call Pandit)',
    slug: 'online-puja',
    shortDescription: 'Live video call Vedic Puja & Sankalp conducted by verified North Indian Pandits for families across Hyderabad, India, and abroad.',
    fullDescription: '<p>Unable to host a Pandit Ji in person? Book an authentic Online Puja via WhatsApp Video, Zoom, or Google Meet. Our senior Acharya performs full Sankalp with your family gotra and guides every ritual step-by-step live.</p>',
    image: '/images/satyanarayan_puja.jpg',
    price: 'Price ke liye call karein',
    duration: '1.0 - 2.0 Hrs',
    samagriList: ['Kalash & Coconut', 'Diya, Ghee, Agarbatti & Kapur', 'Haldi, Kumkum, Akshat & Flowers', 'Prasad & Fruits'],
    faqs: [
      { q: 'Online Puja kis tarah hoti hai?', a: 'Aapke ghar par setup ke baad Pandit Ji live WhatsApp Video / Zoom / Google Meet ke zariye poori vidhi, sankalp aur mantra uchcharan karate hain.' },
      { q: 'Kaun-kaun si Puja Online ho sakti hai?', a: 'Satyanarayan Katha, Ganesh Puja, Rudrabhishek, Navgraha Jaap, Sundarkand Path, Pitru Tarpan aur Birthday/Anniversary Puja online hoti hain.' },
      { q: 'Ghar par kya samagri rakhni hogi?', a: 'Booking ke turant baad hum aapko simple PDF/WhatsApp checklist bhejte hain (Kalash, Diya, Phool, Fal, Prasad).' },
      { q: 'Online Puja ka charge kya hai?', a: 'Puja ke prakar aur samay ke hisaab se dakshina tay hoti hai — sahi jaankari ke liye +91 91830 89880 par call karein.' }
    ],
    active: true,
    sortOrder: 13,
    metaTitle: 'Online Puja by North Indian Hindi Pandit | Live Video Call Puja',
    metaDescription: 'Book Online Puja via live video call with verified North Indian Hindi Pandits for Satyanarayan Katha, Rudrabhishek, Jaap & Sankalp. Call +91 91830 89880.',
    ogImage: 'https://www.northhindipandit.in/images/satyanarayan_puja.jpg',
    canonicalUrl: 'https://www.northhindipandit.in/services/online-puja'
  }
];

export const DEFAULT_PANDITS = [
  {
    id: 'pandit-1',
    name: 'Pt. Deepak Shukla',
    photo: '/vedic_pandit_hawan.jpg',
    experience: '22+ Years Exp',
    languages: ['Hindi', 'English', 'Sanskrit', 'Bhojpuri'],
    specialities: ['Senior Head Acharya', 'Karmakand Specialist'],
    areasCovered: ['Gachibowli & Madhapur (Varanasi Vidwath)'],
    active: true,
    sortOrder: 1
  },
  {
    id: 'pandit-2',
    name: 'Pt. Amit Dwivedi',
    photo: '/images/satyanarayan_puja.jpg',
    experience: '19+ Years Exp',
    languages: ['Hindi', 'Sanskrit', 'Garhwali', 'English'],
    specialities: ['Vedic Hawan', 'Chandi Path Vidwan'],
    areasCovered: ['Kondapur & Hitec City (Uttarakhand Vidwan)'],
    active: true,
    sortOrder: 2
  },
  {
    id: 'pandit-3',
    name: 'Pt. Sri Ram Jha',
    photo: '/images/rudrabhishek_puja.jpg',
    experience: '24+ Years Exp',
    languages: ['Hindi', 'Sanskrit', 'Maithili', 'Bhojpuri'],
    specialities: ['Maithil Purohit', 'Shastra Vidwan'],
    areasCovered: ['Kukatpally & Miyapur (Mithila Purohit)'],
    active: true,
    sortOrder: 3
  },
  {
    id: 'pandit-4',
    name: 'Pt. Prashant Tiwari',
    photo: '/images/sundarkand_hanuman.jpg',
    experience: '18+ Years Exp',
    languages: ['Hindi', 'Sanskrit', 'Bundelkhandi', 'English'],
    specialities: ['Ramcharitmanas', 'Vedic Anushthan Acharya'],
    areasCovered: ['Secunderabad & Bowenpally (Chitrakoot Acharya)'],
    active: true,
    sortOrder: 4
  },
  {
    id: 'pandit-5',
    name: 'Pt. Vikas Joshi',
    photo: '/images/ganesh_hawan.jpg',
    experience: '17+ Years Exp',
    languages: ['Marathi', 'Hindi', 'Sanskrit', 'English'],
    specialities: ['Rigvedic Acharya', 'Ganesh Puja Specialist'],
    areasCovered: ['Jubilee Hills & Banjara Hills (Maharashtra Parampara)'],
    active: true,
    sortOrder: 5
  },
  {
    id: 'pandit-6',
    name: 'Pt. Durga Prashad Sharma',
    photo: '/images/grihapravesh_puja.jpg',
    experience: '21+ Years Exp',
    languages: ['Telugu', 'Hindi', 'Sanskrit', 'English'],
    specialities: ['Smartha & Vedic Acharya', 'North & South Vidhi'],
    areasCovered: ['Financial District & Manikonda (Telugu / Smartha)'],
    active: true,
    sortOrder: 6
  },
  {
    id: 'pandit-7',
    name: 'Pt. Hemant Mishra',
    photo: '/images/navagraha_puja.jpg',
    experience: '16+ Years Exp',
    languages: ['Odia', 'Hindi', 'Sanskrit', 'English'],
    specialities: ['Jagannath Parampara', 'Vedic Hawan Scholar'],
    areasCovered: ['Uppal, Begumpet & LB Nagar (Odisha Scholar)'],
    active: true,
    sortOrder: 7
  }
];

export const DEFAULT_SETTINGS = {
  key: 'main',
  businessName: 'North Hindi Pandit',
  logoUrl: '/logo.png',
  primaryPhone: '+91 91830 89880',
  secondaryPhone: '+91 91830 89880',
  whatsappNumber: '919183089880',
  email: 'northhindipandit.hyd80@gmail.com',
  address: 'Sri Bangaru Maisamma Thalli Devalayam, Bogulkunta, Tilak Rd, Ramkoti, Sultan Bazar, Koti, Hyderabad, Telangana 500001',
  serviceAreas: 'HITEC City, Gachibowli, Kondapur, Madhapur, Kukatpally, Miyapur, Jubilee Hills, Banjara Hills, Secunderabad, Financial District, Manikonda, Tellapur, Narsingi, Kokapet',
  workingHours: '6:00 AM - 10:00 PM (All Days)',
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
      let docs = await Model.find().sort(sortOpts).lean();
      if (docs.length > 0) {
        // Auto-upgrade partial initial seed (6 services or 3 pandits) to full catalog once
        if (
          (key === 'services' && docs.length <= 6 && defaultData.length > 6) ||
          (key === 'pandits' && docs.length <= 3 && defaultData.length > 3)
        ) {
          const existingIds = new Set(docs.map((d) => d.id));
          const missing = defaultData.filter((d) => !existingIds.has(d.id));
          if (missing.length > 0) {
            await Model.insertMany(missing, { ordered: false }).catch(() => {});
            docs = await Model.find().sort(sortOpts).lean();
          }
        }
        return docs;
      }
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
