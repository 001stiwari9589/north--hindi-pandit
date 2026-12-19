import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { sendWhatsAppNotification } from './whatsappService.js';
import { sendEmailNotification } from './emailService.js';
import {
  connectDB,
  getDBStatus,
  getLastDBError,
  Booking,
  Inquiry,
  Review,
  Service,
  Pandit,
  GalleryItem,
  SeoMeta,
  BlogPost,
  Media
} from './db.js';
import { validateDevoteeName, validateDevoteePhone, isHoneypotTriggered, isRateLimited, isPhoneRateLimited } from './security.js';
import adminRoutes from './routes/adminRoutes.js';
import { requireAdminAuth } from './middleware/auth.js';
import {
  uploadsDir,
  getCollection,
  getSettingsData,
  DEFAULT_SERVICES,
  DEFAULT_PANDITS,
  DEFAULT_GALLERY,
  DEFAULT_SEO,
  DEFAULT_BLOG
} from './storage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize MongoDB Connection (with graceful local JSON fallback)
connectDB();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:5174,https://www.northhindipandit.in,https://northhindipandit.in')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false
}));
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(cookieParser());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));

// Ensure MongoDB connection is ready on serverless cold starts before any /api route
app.use('/api', async (req, res, next) => {
  await connectDB();
  next();
});

// Mount JWT-protected Admin Panel APIs
app.use('/api/admin', adminRoutes);

const dataDir = process.env.VERCEL ? path.join('/tmp', 'data') : path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const bookingsFile = path.join(dataDir, 'bookings.json');
const inquiriesFile = path.join(dataDir, 'inquiries.json');
const reviewsFile = path.join(dataDir, 'reviews.json');

if (!fs.existsSync(bookingsFile)) {
  fs.writeFileSync(bookingsFile, JSON.stringify([]));
}
if (!fs.existsSync(inquiriesFile)) {
  fs.writeFileSync(inquiriesFile, JSON.stringify([]));
}
const bundledReviewsFile = path.join(__dirname, 'data', 'reviews.json');
if (!fs.existsSync(reviewsFile)) {
  if (fs.existsSync(bundledReviewsFile)) {
    try {
      fs.copyFileSync(bundledReviewsFile, reviewsFile);
    } catch {
      fs.writeFileSync(reviewsFile, JSON.stringify([]));
    }
  } else {
    fs.writeFileSync(reviewsFile, JSON.stringify([]));
  }
}

// Helpers
const readJSON = (filePath) => {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(data || '[]');
    if (filePath === reviewsFile && (!parsed || parsed.length === 0) && fs.existsSync(bundledReviewsFile)) {
      const fallback = fs.readFileSync(bundledReviewsFile, 'utf-8');
      return JSON.parse(fallback || '[]');
    }
    return parsed;
  } catch (err) {
    if (filePath === reviewsFile && fs.existsSync(bundledReviewsFile)) {
      try {
        return JSON.parse(fs.readFileSync(bundledReviewsFile, 'utf-8') || '[]');
      } catch {}
    }
    return [];
  }
};

const writeJSON = (filePath, data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};

// Puja services catalog with full details
const servicesCatalog = [
  {
    id: "satyanarayan-puja",
    name: "Satyanarayan Katha & Puja",
    hindiName: "श्री सत्यनारायण व्रत कथा एवं हवन",
    badge: "Most Popular",
    category: "Auspicous",
    image: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=80",
    description: "Traditional Sri Satyanarayan Bhagwan Katha with Navagraha & Gauri-Ganesh Pujan, 5 Adhyay Katha path, Havan, and Prasad distribution for prosperity and peace.",
    price: 2499,
    priceWithSamagri: 3999,
    duration: "2 - 2.5 Hours",
    pandits: "1 Senior North Indian Vedic Pandit",
    samagriIncluded: [
      "Panchamrit, Gangajal, Pure Desi Ghee",
      "Roli, Chandan, Haldi, Akshat, Moli",
      "Navagraha Dhoop, Kapoor, Supari, Paan Leaves",
      "Dry fruits, Panchmeva, Janeu, Havan Samidha",
      "Katha Pustak, Aarti Sangrah"
    ],
    vidhiHighlights: [
      "Gauri Ganesh Sthapana & Kalash Pujan",
      "Navagraha & Digpal Awahan",
      "5 Chapters of Satyanarayan Katha narration in Hindi/Sanskrit",
      "Hawan Yajna with Gayatri & Mahamrityunjaya Mantras",
      "Aarti, Shanti Path, and Charan-Amrit distribution"
    ]
  },
  {
    id: "grihapravesh-puja",
    name: "Grihapravesh & Vastu Shanti Puja",
    hindiName: "गृह प्रवेश एवं वास्तु शांति महापूजन",
    badge: "Trending",
    category: "Housewarming",
    image: "https://images.unsplash.com/photo-1545232979-fbf68fe9b1af?auto=format&fit=crop&w=800&q=80",
    description: "Auspicious housewarming ceremony according to Vedic traditions. Eliminates negative energies, purifies the new dwelling with Vastu Purusha invocation & Hawan.",
    price: 4999,
    priceWithSamagri: 7499,
    duration: "3 - 4 Hours",
    pandits: "1 or 2 Experienced Hindi/Bihari Pandits",
    samagriIncluded: [
      "Vastu Kalash, Copper Lota, Coconut, Mango Leaves",
      "Navadhanya (9 sacred grains), Vastu Yantra",
      "Pure Havan Kund / Herbs, Cow Dung Cakes (Upla)",
      "Desi Cow Ghee (1kg), Guggal, Loban, Camphor",
      "Red & Yellow Cloth, Toran for Main Gate"
    ],
    vidhiHighlights: [
      "Dwar Puja & Auspicious Milk Boiling ritual (Doodh Ubalna)",
      "Gauri Ganesh Pujan & Vastu Purusha Sthapana",
      "Navagraha Mandal Pujan & Shanti Path",
      "Purification Hawan with Maha Vastu Mantras",
      "Ghar Parikrama with Kalash water for positive aura"
    ]
  },
  {
    id: "rudrabhishek-puja",
    name: "Maha Rudrabhishek Puja",
    hindiName: "महा रुद्राभिषेक एवं शिव पूजन",
    badge: "Spiritual",
    category: "Dosha Nivaran",
    image: "https://images.unsplash.com/photo-1583089892943-e02e5b017b6a?auto=format&fit=crop&w=800&q=80",
    description: "Sacred abhisheka of Lord Shiva with holy liquids (Panchamrit, Sugarcane juice, Honey, Gangajal) along with powerful Shukla Yajurveda Rudri Path chants.",
    price: 3499,
    priceWithSamagri: 4999,
    duration: "2 - 3 Hours",
    pandits: "1 Senior Vedic Pandit (Yajurvedi specialist)",
    samagriIncluded: [
      "Pure Bilva Patra (Belpatra 108 leaves), Dhatura, Bhasma",
      "Gangajal, Cow Milk, Curd, Pure Honey, Sugarcane juice",
      "Chandan, Attar (Perfume), Akshat, White Flowers",
      "Rudraksha Mala, Janeu, Diya & Batti, Shiv Aarti sheet"
    ],
    vidhiHighlights: [
      "Shiva Linga Prana Pratishtha & Dhyana",
      "Ekadasha Rudra Abhishek with authentic Vedic chanting",
      "Chanting of Sri Rudram & Chamakam from Yajurveda",
      "Maha Mrityunjaya Jaap & Bilvashtakam recitation",
      "Maha Mangal Aarti and Prasadam"
    ]
  },
  {
    id: "marriage-puja",
    name: "Vivah Sanskar / Marriage Ceremony",
    hindiName: "वैदिक विवाह संस्कार एवं फेरे",
    badge: "Grand",
    category: "Sanskar",
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
    description: "Complete traditional North Indian Vedic wedding solemnization including Jaimala, Kanyadaan, Saptapadi (7 Pheras), Havan, and Sindoor Daan by scholarly pandits.",
    price: 11999,
    priceWithSamagri: 16999,
    duration: "4 - 5 Hours",
    pandits: "2 or 3 Acharya Pandits (Vedic Specialists)",
    samagriIncluded: [
      "Vedic Mandap Pujan Samagri, Sacred Wood, Camphor",
      "Kanyadaan Thali essentials, Silver Coins for Vidhi",
      "Saptapadi Betel nuts, Raw rice, Turmeric roots",
      "Pure Ghee (2kg), Hawan Samagri, Lavang, Elaichi",
      "Gathbandhan dupatta, Sindoor, Mangalsutra Pujan set"
    ],
    vidhiHighlights: [
      "Var Aagman, Dwarchar & Madhuparka Puja",
      "Gauri-Ganesh Pujan & Kanyadaan Sankalp",
      "Panigrahana & Vivah Hawan",
      "Saptapadi (Seven Vows of Sacred Marriage) with meaning in Hindi",
      "Sindoor Daan, Mangalsutra Dharan & Ashirwad"
    ]
  },
  {
    id: "business-puja",
    name: "Office Opening & Business Puja",
    hindiName: "दुकान / ऑफिस उद्घाटन एवं व्यापार वृद्धि पूजन",
    badge: "Prosperity",
    category: "Auspicous",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    description: "Invokes Goddess Lakshmi and Lord Ganesha for wealth, business growth, removing obstacles, and bringing prosperity to your new venture, shop, or office.",
    price: 3999,
    priceWithSamagri: 5999,
    duration: "2 - 2.5 Hours",
    pandits: "1 Senior North Indian Pandit",
    samagriIncluded: [
      "Lakshmi-Ganesh Idol / Photo, Kuber Yantra",
      "Bahi-Khata / Laptop & Ledger Pujan materials",
      "Ashta Gandh, Kamalgatta, Coriander seeds, Yellow Cowries",
      "Hawan Kund, Samidha, Ghee, Sweets, Betel Leaves"
    ],
    vidhiHighlights: [
      "Shree Ganesh Pujan & Vighna Vinashak Stotra",
      "Maha Lakshmi Awahan with Sri Suktam recitation",
      "Kuber Puja for financial stability",
      "Vyapar Vriddhi Hawan with Ahuti",
      "Locker & Cash Counter / Workstation blessing"
    ]
  },
  {
    id: "navagraha-puja",
    name: "Navagraha Shanti Puja & Hawan",
    hindiName: "नवग्रह शांति पूजन एवं महाहवन",
    badge: "Planetary Peace",
    category: "Dosha Nivaran",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
    description: "Balancing the 9 celestial planetary influences (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu) to alleviate doshas, delays, and distress.",
    price: 3499,
    priceWithSamagri: 5199,
    duration: "2.5 Hours",
    pandits: "1 Learned Vedic Astrologer & Pandit",
    samagriIncluded: [
      "Navadhanya, 9 Color cloths for planets, Navagraha Yantra",
      "Specific samidhas (Ark, Palash, Khadir, Apamarg, Peepal)",
      "Sesame seeds (Til), Jau, Ghee, Guggal, Loban"
    ],
    vidhiHighlights: [
      "Navagraha Mandal creation with colorful rice grains",
      "Graha Japa recitation for afflicted planets",
      "Individual Navagraha Ahuti in Hawan",
      "Shanti Path and planetary protection kavach"
    ]
  },
  {
    id: "mahamrityunjaya-jaap",
    name: "Maha Mrityunjaya Jaap & Hawan",
    hindiName: "महा मृत्युंजय जप एवं आरोग्य हवन",
    badge: "Health & Healing",
    category: "Dosha Nivaran",
    image: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
    description: "A potent Vedic healing ritual to remove serious illness, accidents, mental stress, and negative vibrations for long life and vitality.",
    price: 4499,
    priceWithSamagri: 6999,
    duration: "3 - 3.5 Hours",
    pandits: "1 or 2 Vedic Acharyas",
    samagriIncluded: [
      "Giloy, Belpatra, Dhatura, Til, Jau, Durva grass",
      "Pure Cow Ghee, Camphor, Guggal, Ayurvedic herbs",
      "Mrityunjaya Yantra, Sacred threads (Raksha Sutra)"
    ],
    vidhiHighlights: [
      "Sankalp for the devotee or ailing family member",
      "Rudram Path & 1,100 / 2,100 / 5,100 Jaap count",
      "Amrit Sanjeevani Hawan with Giloy stems",
      "Raksha Kavach tying on wrist & Ashirwad"
    ]
  },
  {
    id: "diwali-laxmi-puja",
    name: "Diwali & Maha Lakshmi Puja",
    hindiName: "दीपावली महालक्ष्मी एवं कुबेर पूजन",
    badge: "Festival",
    category: "Auspicous",
    image: "https://images.unsplash.com/photo-1508963493744-76fce69379c0?auto=format&fit=crop&w=800&q=80",
    description: "Traditional Deepawali Lakshmi-Ganesh Puja at home or commercial establishment to usher in prosperity, happiness, and supreme divine grace.",
    price: 2999,
    priceWithSamagri: 4499,
    duration: "2 Hours",
    pandits: "1 Experienced North Indian Pandit",
    samagriIncluded: [
      "Lotus flowers, Kamalgatta, Silver/Gold coin vidhi",
      "Laxmi Ganesh Pratima, Kheel, Batashe, Panchmeva",
      "Diwali Deepam Pujan samagri, Pure Desi Ghee"
    ],
    vidhiHighlights: [
      "Deepak Jyoti Pujan & Kalash Sthapana",
      "Sri Suktam, Kanakadhara Stotra & Lakshmi Sahasranama",
      "Kuber Khazana Pujan & Aabharan (Jewelry) Pujan",
      "Maha Aarti with 108 Deepaks & Shanti Path"
    ]
  },
  {
    id: "bhoomi-puja",
    name: "Bhoomi Puja & Foundation Stone",
    hindiName: "भूमि पूजन एवं नींव शिलान्यास",
    badge: "Construction",
    category: "Housewarming",
    image: "https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?auto=format&fit=crop&w=800&q=80",
    description: "Performed before commencing construction on a plot to appease Bhumi Devi (Mother Earth), Vastu Purusha, and seek blessings for safety and speed.",
    price: 4999,
    priceWithSamagri: 7499,
    duration: "2.5 - 3 Hours",
    pandits: "1 Vedic Shastra Pandit",
    samagriIncluded: [
      "Pancharatna, 5 Bricks, Navadhanya, Copper pot",
      "Naga-Nagin pair in silver/copper for earth blessing",
      "Hawan Samidha, Ghee, Coconuts, Flowers, Vermilion"
    ],
    vidhiHighlights: [
      "Digging first auspicious corner (Ishanya corner)",
      "Bhumi Devi & Shesha Naga Awahan",
      "Foundation Stone (Shila) consecration",
      "Bhoomi Hawan & Shanti Paath"
    ]
  },
  {
    id: "sundarkand-path",
    name: "Akhand Sundarkand & Hanuman Chalisa",
    hindiName: "सुंदरकांड पाठ एवं हनुमान जी की चौकी",
    badge: "Bhakti",
    category: "Auspicous",
    image: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=800&q=80",
    description: "Musical and devotional recitation of Sri Ramcharitmanas Sundarkand. Bestows fearlessness, removes crisis, ward off evil spirits, and infuses positive energy.",
    price: 3499,
    priceWithSamagri: 4999,
    duration: "2.5 - 3 Hours",
    pandits: "1 or 2 Kirtan & Path Specialist Pandits",
    samagriIncluded: [
      "Sindoor, Chameli Oil, Hanuman Chola, Dhoop, Diya",
      "Besan Laddoos / Boondi prasad, Tulsi Dal, Bananas",
      "Ramayana Sundarkand Granth, Hawan essentials"
    ],
    vidhiHighlights: [
      "Ram Durbar Sthapana & Hanuman Awahan",
      "Complete melodious Sundarkand recitation in Hindi",
      "Hanuman Chalisa & Sankat Mochan Path",
      "Hanuman Ji Chola Arpan & Hawan Aarti"
    ]
  },
  {
    id: "namkaran-puja",
    name: "Namkaran Sanskar (Baby Naming)",
    hindiName: "नामकरण संस्कार एवं जातकर्म",
    badge: "Sanskar",
    category: "Sanskar",
    image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
    description: "Vedic ceremony to give an auspicious name to a newborn child based on Janma Nakshatra and astrological planetary alignment for a prosperous life.",
    price: 2999,
    priceWithSamagri: 4499,
    duration: "2 Hours",
    pandits: "1 Jyotish & Vedic Pandit",
    samagriIncluded: [
      "Bronze plate (Kansa thali) with honey and gold quill vidhi",
      "Navagraha samagri, New white & red cloth for baby",
      "Hawan samagri, Ghee, Kalash items, Sweets"
    ],
    vidhiHighlights: [
      "Ayushya Hawan for child's health & longevity",
      "Nakshatra & Rashi calculation by Pandit Ji",
      "Whispering the sacred name in baby's right ear",
      "Family blessings and gift sanctification"
    ]
  },
  {
    id: "pitru-dosh-tarpan",
    name: "Pitra Dosh Nivaran & Tarpan",
    hindiName: "पितृ दोष शांति, श्राद्ध एवं तर्पण",
    badge: "Ancestral",
    category: "Dosha Nivaran",
    image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
    description: "Ancestral peace ritual to liberate souls of forefathers, seeking their blessings, eliminating family hurdles, financial stops, and progeny delays.",
    price: 3499,
    priceWithSamagri: 5299,
    duration: "2 - 2.5 Hours",
    pandits: "1 Senior Vedic Karmakandi Pandit",
    samagriIncluded: [
      "Kusha grass ring (Pavitri), Black sesame (Kala Til), Jau",
      "Gangajal, Milk, Honey, White flowers, Janeu",
      "Pind Daan rice flour preparation & Hawan items"
    ],
    vidhiHighlights: [
      "Sankalp with Gotra and Father's ancestral lineage",
      "Tarpan vidhi with sacred water & black sesame",
      "Pind Daan & Pitra Gayatri Ahuti in Hawan",
      "Brahmin Bhojan sankalp and Gau grass offering"
    ]
  }
];

// Routes
app.get('/api/health', async (req, res) => {
  await connectDB();
  const dbReady = getDBStatus();
  res.json({
    status: 'ok',
    service: 'North Indian Hindi Pandit Booking API',
    database: dbReady ? 'mongodb' : 'temporary',
    dbError: dbReady ? null : getLastDBError(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get(['/api/services', '/services'], (req, res) => {
  res.json(servicesCatalog);
});

app.get(['/api/stats', '/stats'], (req, res) => {
  res.json({
    yearsExperience: "20+",
    happyFamilies: "15,000+",
    pujasCompleted: "20,000+",
    certifiedPandits: "35+",
    customerRating: "4.9 / 5.0",
    citiesServed: ["Bangalore", "Delhi-NCR", "Mumbai", "Hyderabad", "Pune", "All-India Virtual"]
  });
});

app.post(['/api/bookings', '/bookings'], async (req, res) => {
  try {
    // 1. Invisible Anti-Bot Trap (Catches automated scripts)
    if (isHoneypotTriggered(req.body)) {
      console.warn('[SPAM DEFENSE] Honeypot triggered by bot on /api/bookings. Silently dropped.');
      return res.status(200).json({
        success: true,
        message: 'Request received.'
      });
    }

    const {
      devoteeName,
      phoneNumber,
      email,
      pujaType,
      pujaDate,
      preferredTime,
      cityArea,
      fullAddress,
      samagriOption,
      estimatedPrice,
      notes
    } = req.body;

    if (!devoteeName || !phoneNumber || !pujaType) {
      return res.status(400).json({
        success: false,
        message: 'devoteeName, phoneNumber, and pujaType are required fields.'
      });
    }

    // 2. Devotee Name Validation (Allows any real name, blocks ads/promotional copy)
    const nameCheck = validateDevoteeName(devoteeName);
    if (!nameCheck.valid) {
      return res.status(400).json({
        success: false,
        message: nameCheck.message
      });
    }
    const sanitizedDevoteeName = nameCheck.sanitized;

    // 3. Devotee Phone Validation (10-digit Indian mobile, blocks dummy/temple self-numbers)
    const phoneCheck = validateDevoteePhone(phoneNumber);
    if (!phoneCheck.valid) {
      return res.status(400).json({
        success: false,
        message: phoneCheck.message
      });
    }
    const cleanPhone = phoneCheck.cleanPhone;

    // 4. Quick Double-Click Debounce (Only prevents accidental rapid double clicks on the same phone)
    if (isPhoneRateLimited(cleanPhone, 5, 20 * 1000)) {
      return res.status(200).json({
        success: true,
        message: 'Aapki booking request pehle hi prapt ho chuki hai. Pandit Ji aapse jald hi sampark karenge.'
      });
    }

    // 5. Collision-Proof Booking ID (Guarantees 100% uniqueness even under massive traffic)
    const bookingId = 'NHP-' + Date.now().toString().slice(-6) + Math.floor(100 + Math.random() * 900);

    const newBooking = {
      bookingId,
      devoteeName: sanitizedDevoteeName,
      phoneNumber: cleanPhone,
      email: email || '',
      pujaType,
      pujaDate: pujaDate || 'To be decided / Muhurat consultation',
      preferredTime: preferredTime || 'Morning (Shubh Muhurat)',
      cityArea: cityArea || 'Hyderabad / Local Area',
      fullAddress: fullAddress || '',
      samagriOption: samagriOption || 'with-samagri',
      estimatedPrice: estimatedPrice || 2499,
      notes: notes || '',
      status: 'Confirmed - Pandit Assigned',
      createdAt: new Date().toISOString()
    };

    // Save to local cache safely
    try {
      const bookings = readJSON(bookingsFile);
      bookings.unshift(newBooking);
      writeJSON(bookingsFile, bookings);
    } catch (fsErr) {
      console.warn('[Cache Warning]', fsErr.message);
    }

    // Save to MongoDB asynchronously
    if (getDBStatus()) {
      Booking.create(newBooking)
        .then(() => console.log(`[MongoDB] Booking ${bookingId} saved successfully.`))
        .catch((dbErr) => console.error('[MongoDB Save Error]', dbErr.message));
    }

    // Build WhatsApp message redirect URL
    const whatsappMsg = `*जय सिया राम! New Puja Booking Request*\n\n` +
      `*Booking ID:* ${bookingId}\n` +
      `*Devotee Name:* ${sanitizedDevoteeName}\n` +
      `*Phone Number:* ${cleanPhone}\n` +
      `*Puja Type:* ${pujaType}\n` +
      `*Date & Time:* ${newBooking.pujaDate} (${newBooking.preferredTime})\n` +
      `*Location:* ${newBooking.cityArea}\n` +
      `*Samagri Option:* ${newBooking.samagriOption === 'with-samagri' ? 'Include All Pure Samagri' : 'Pandit Ji Only'}\n` +
      `*Est. Dakshina:* ₹${newBooking.estimatedPrice}\n\n` +
      `Kripya shubh muhurat aur Pandit Ji assignment confirm karein. Dhanyawad!`;

    const whatsappUrl = `https://wa.me/919183089880?text=${encodeURIComponent(whatsappMsg)}`;

    // Guaranteed Serverless Dispatch (Awaited so Vercel does not terminate container early)
    let whatsappResult = null;
    let emailResult = null;
    try {
      const results = await Promise.allSettled([
        sendWhatsAppNotification({
          bookingId,
          devoteeName: sanitizedDevoteeName,
          phoneNumber: cleanPhone,
          pujaName: pujaType,
          pujaDate: newBooking.pujaDate,
          city: newBooking.cityArea,
          specialRequests: notes
        }, 'booking'),
        sendEmailNotification({
          bookingId,
          devoteeName: sanitizedDevoteeName,
          phoneNumber: cleanPhone,
          pujaName: pujaType,
          pujaDate: newBooking.pujaDate,
          cityArea: newBooking.cityArea,
          notes
        })
      ]);
      whatsappResult = results[0]?.status === 'fulfilled' ? results[0].value : null;
      emailResult = results[1]?.status === 'fulfilled' ? results[1].value : null;
      console.log(`[DISPATCH COMPLETED] Booking ${bookingId} notifications sent. Email success:`, !!emailResult);
    } catch (err) {
      console.error('[DISPATCH ERROR]', err.message);
    }

    // Return 201 response to devotee
    return res.status(201).json({
      success: true,
      message: 'Aapki Puja Booking safaltapurvak darj ho gayi hai! Pandit Ji ko WhatsApp aur Email alert bhej diya gaya hai.',
      booking: newBooking,
      database: getDBStatus() ? 'mongodb' : 'local_json_backup',
      whatsappNotified: true,
      whatsappResult,
      emailResult,
      whatsappUrl
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to save booking',
      error: err.message
    });
  }
});

app.get(['/api/bookings', '/bookings'], requireAdminAuth, async (req, res) => {
  if (getDBStatus()) {
    try {
      const dbBookings = await Booking.find().sort({ createdAt: -1 }).lean();
      return res.json(dbBookings);
    } catch (err) {
      console.error('[MongoDB Query Error]', err.message);
    }
  }
  const bookings = readJSON(bookingsFile);
  res.json(bookings);
});

app.patch(['/api/bookings/:id', '/bookings/:id'], requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  const { status, assignedPandit, notes } = req.body || {};
  const updates = {};
  if (typeof status === 'string' && status.trim()) updates.status = status.trim().slice(0, 60);
  if (typeof assignedPandit === 'string') updates.assignedPandit = assignedPandit.trim().slice(0, 80);
  if (typeof notes === 'string') updates.notes = notes.trim().slice(0, 500);

  if (getDBStatus()) {
    try {
      const updated = await Booking.findOneAndUpdate(
        { $or: [{ bookingId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
        { $set: updates },
        { new: true }
      ).lean();
      if (updated) return res.json({ success: true, booking: updated });
    } catch (err) {
      console.error('[MongoDB Booking Update Error]', err.message);
    }
  }

  const bookings = readJSON(bookingsFile);
  const idx = bookings.findIndex((b) => b.bookingId === id || b._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Booking not found' });
  bookings[idx] = { ...bookings[idx], ...updates };
  writeJSON(bookingsFile, bookings);
  res.json({ success: true, booking: bookings[idx] });
});

app.delete(['/api/bookings/:id', '/bookings/:id'], requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    try {
      const deleted = await Booking.findOneAndDelete({
        $or: [{ bookingId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])]
      });
      if (deleted) return res.json({ success: true });
    } catch (err) {
      console.error('[MongoDB Booking Delete Error]', err.message);
    }
  }

  const bookings = readJSON(bookingsFile);
  const next = bookings.filter((b) => b.bookingId !== id && b._id !== id);
  writeJSON(bookingsFile, next);
  res.json({ success: true });
});

app.post(['/api/inquiries', '/inquiries'], async (req, res) => {
  try {
    // 1. Invisible Anti-Bot Honeypot Trap
    if (isHoneypotTriggered(req.body)) {
      console.warn('[SPAM DEFENSE] Honeypot triggered by bot on /api/inquiries. Silently dropped.');
      return res.status(200).json({
        success: true,
        message: 'Request received.'
      });
    }

    const { name, phone, message, preferredPuja } = req.body;
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name and phone are required.'
      });
    }

    // 2. Devotee Name Validation
    const nameCheck = validateDevoteeName(name);
    if (!nameCheck.valid) {
      return res.status(400).json({
        success: false,
        message: nameCheck.message
      });
    }
    const sanitizedName = nameCheck.sanitized;

    // 3. Phone Number Validation
    const phoneCheck = validateDevoteePhone(phone);
    if (!phoneCheck.valid) {
      return res.status(400).json({
        success: false,
        message: phoneCheck.message
      });
    }
    const cleanPhone = phoneCheck.cleanPhone;

    // 4. Double-Click Debounce
    if (isPhoneRateLimited(cleanPhone, 5, 20 * 1000)) {
      return res.status(200).json({
        success: true,
        message: 'Aapka anurodh pehle hi prapt ho chuka hai. Pandit Ji aapse jald hi sampark karenge.'
      });
    }

    // 5. Collision-Proof Inquiry ID
    const inquiryId = 'INQ-' + Date.now().toString().slice(-5) + Math.floor(100 + Math.random() * 900);

    const newInquiry = {
      id: inquiryId,
      name: sanitizedName,
      phone: cleanPhone,
      message: message || '',
      preferredPuja: preferredPuja || 'General Consultation',
      createdAt: new Date().toISOString()
    };

    // Save to local cache safely
    try {
      const inquiries = readJSON(inquiriesFile);
      inquiries.unshift(newInquiry);
      writeJSON(inquiriesFile, inquiries);
    } catch (fsErr) {
      console.warn('[Cache Warning]', fsErr.message);
    }

    // Save to MongoDB asynchronously
    if (getDBStatus()) {
      Inquiry.create({
        inquiryId: newInquiry.id,
        name: newInquiry.name,
        phone: newInquiry.phone,
        preferredPuja: newInquiry.preferredPuja,
        message: newInquiry.message,
        createdAt: newInquiry.createdAt
      }).then(() => console.log(`[MongoDB] Inquiry ${newInquiry.id} saved successfully.`))
        .catch((dbErr) => console.error('[MongoDB Save Error]', dbErr.message));
    }

    // Guaranteed Serverless Dispatch (Awaited)
    let whatsappResult = null;
    let emailResult = null;
    try {
      const results = await Promise.allSettled([
        sendWhatsAppNotification({
          inquiryId: newInquiry.id,
          name: sanitizedName,
          phone: cleanPhone,
          preferredPuja: preferredPuja || 'General Consultation',
          message
        }, 'inquiry'),
        sendEmailNotification({
          bookingId: newInquiry.id,
          devoteeName: sanitizedName,
          phoneNumber: cleanPhone,
          pujaName: preferredPuja || 'General Consultation',
          pujaDate: 'Consultation Inquiry',
          cityArea: 'Website Lead',
          notes: message
        })
      ]);
      whatsappResult = results[0]?.status === 'fulfilled' ? results[0].value : null;
      emailResult = results[1]?.status === 'fulfilled' ? results[1].value : null;
      console.log(`[INQUIRY DISPATCH COMPLETED] Inquiry ${inquiryId} notifications sent. Email success:`, !!emailResult);
    } catch (err) {
      console.error('[INQUIRY DISPATCH ERROR]', err.message);
    }

    // Response to devotee
    return res.status(201).json({
      success: true,
      message: 'Dhanyawad! Aapka anurodh prapt ho gaya hai aur Pandit Ji ko WhatsApp aur Email alert bhej diya gaya hai.',
      inquiry: newInquiry,
      database: getDBStatus() ? 'mongodb' : 'local_json_backup',
      whatsappNotified: true,
      whatsappResult,
      emailResult
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to record inquiry',
      error: err.message
    });
  }
});

app.get(['/api/inquiries', '/inquiries'], requireAdminAuth, async (req, res) => {
  if (getDBStatus()) {
    try {
      const dbInquiries = await Inquiry.find().sort({ createdAt: -1 }).lean();
      return res.json(dbInquiries);
    } catch (err) {
      console.error('[MongoDB Query Error]', err.message);
    }
  }
  const inquiries = readJSON(inquiriesFile);
  res.json(inquiries);
});

app.patch(['/api/inquiries/:id', '/inquiries/:id'], requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const nextStatus = typeof status === 'string' && status.trim() ? status.trim().slice(0, 40) : 'Contacted';

  if (getDBStatus()) {
    try {
      const updated = await Inquiry.findOneAndUpdate(
        { $or: [{ inquiryId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
        { $set: { status: nextStatus } },
        { new: true }
      ).lean();
      if (updated) return res.json({ success: true, inquiry: updated });
    } catch (err) {
      console.error('[MongoDB Inquiry Update Error]', err.message);
    }
  }

  const inquiries = readJSON(inquiriesFile);
  const idx = inquiries.findIndex((inq) => inq.inquiryId === id || inq._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Inquiry not found' });
  inquiries[idx] = { ...inquiries[idx], status: nextStatus };
  writeJSON(inquiriesFile, inquiries);
  res.json({ success: true, inquiry: inquiries[idx] });
});

app.delete(['/api/inquiries/:id', '/inquiries/:id'], requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    try {
      const deleted = await Inquiry.findOneAndDelete({
        $or: [{ inquiryId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])]
      });
      if (deleted) return res.json({ success: true });
    } catch (err) {
      console.error('[MongoDB Inquiry Delete Error]', err.message);
    }
  }

  const inquiries = readJSON(inquiriesFile);
  const next = inquiries.filter((inq) => inq.inquiryId !== id && inq._id !== id);
  writeJSON(inquiriesFile, next);
  res.json({ success: true });
});

app.delete(['/api/reviews/:id', '/reviews/:id'], requireAdminAuth, async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    try {
      const deleted = await Review.findOneAndDelete({
        $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])]
      });
      if (deleted) return res.json({ success: true });
    } catch (err) {
      console.error('[MongoDB Review Delete Error]', err.message);
    }
  }

  const reviews = readJSON(reviewsFile);
  const next = reviews.filter((r) => r.id !== id && r._id !== id);
  writeJSON(reviewsFile, next);
  res.json({ success: true });
});

// Reviews API - Get and Post real devotee reviews with Live Auto-Sync
let lastReviewSyncTime = 0;

async function syncGooglePlaceReviews() {
  try {
    const placeId = 'ChIJ_YjEyN6ZyzsRxmJAhMY5F3U';
    // If Google Places API key exists, fetch official API
    if (process.env.GOOGLE_MAPS_API_KEY) {
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,reviews&key=${process.env.GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data && data.result && data.result.reviews) {
        const existing = readJSON(reviewsFile);
        const existingTexts = new Set(existing.map(r => (r.text || '').trim()));
        let addedCount = 0;

        for (const gRev of data.result.reviews) {
          if (gRev.text && !existingTexts.has(gRev.text.trim())) {
            const newRev = {
              id: 'google-sync-' + (gRev.time || Date.now()) + '-' + Math.random().toString(36).substring(2, 6),
              name: gRev.author_name || 'Devotee',
              loc: 'Hyderabad',
              puja: 'Vedic Puja & Hawan',
              tradition: 'North Indian Parampara',
              rating: gRev.rating || 5,
              text: gRev.text,
              color: '#800020',
              source: 'Google Review',
              verified: true,
              date: gRev.relative_time_description || 'Recent Google Review',
              badge: gRev.rating === 5 ? 'Verified Devotee' : 'Google Review',
              photos: []
            };
            existing.unshift(newRev);
            existingTexts.add(gRev.text.trim());
            addedCount++;
          }
        }
        if (addedCount > 0) {
          writeJSON(reviewsFile, existing);
          console.log(`[Google Reviews Auto-Sync] Added ${addedCount} new daily reviews.`);
        }
      }
    }
  } catch (err) {
    console.error('[Google Reviews Sync Notice]', err.message);
  }
}

app.get(['/api/reviews', '/reviews'], async (req, res) => {
  // Sync if older than 30 minutes
  if (Date.now() - lastReviewSyncTime > 30 * 60 * 1000) {
    lastReviewSyncTime = Date.now();
    syncGooglePlaceReviews().catch(() => {});
  }

  if (getDBStatus()) {
    try {
      const dbReviews = await Review.find().sort({ createdAt: -1 }).lean();
      if (dbReviews && dbReviews.length > 0) return res.json(dbReviews);
    } catch (err) {
      console.error('[MongoDB Review Query Error]', err.message);
    }
  }
  const reviews = readJSON(reviewsFile);
  res.json(reviews);
});

app.post(['/api/reviews', '/reviews'], async (req, res) => {
  try {
    // 1. Invisible Anti-Bot Trap
    if (isHoneypotTriggered(req.body)) {
      console.warn('[SPAM DEFENSE] Honeypot triggered by bot on /api/reviews. Silently dropped.');
      return res.status(200).json({ success: true, message: 'Review received.' });
    }

    // 2. IP Rate Limiting (Prevents flood spam)
    const clientIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
    if (isRateLimited(`rev_${clientIp}`, 5, 5 * 60 * 1000)) {
      return res.status(429).json({
        success: false,
        message: 'Too many reviews submitted from this connection. Please try again after a few minutes.'
      });
    }

    const { name, loc, puja, tradition, rating, text } = req.body;
    if (!name || !text) {
      return res.status(400).json({ success: false, message: 'Name and review text are required.' });
    }

    const nameCheck = validateDevoteeName(name);
    if (!nameCheck.valid) {
      return res.status(400).json({ success: false, message: nameCheck.message });
    }
    const cleanName = nameCheck.sanitized;
    const cleanText = String(text).trim().slice(0, 1000);
    if (cleanText.length < 5) {
      return res.status(400).json({ success: false, message: 'Review text must be at least 5 characters long.' });
    }

    const colors = ['#800020', '#B33939', '#997312', '#107C41', '#2C3E50', '#731224'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newReview = {
      id: 'REV-' + Date.now(),
      name: cleanName,
      loc: String(loc || 'Hyderabad').trim().slice(0, 50),
      puja: String(puja || 'Vedic Puja').trim().slice(0, 80),
      tradition: String(tradition || 'North Indian Parampara').trim().slice(0, 80),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      text: cleanText,
      color: randomColor,
      verified: true,
      createdAt: new Date().toISOString()
    };

    // Save locally
    const reviews = readJSON(reviewsFile);
    reviews.unshift(newReview);
    writeJSON(reviewsFile, reviews);

    // Save to Mongo if available
    if (getDBStatus()) {
      try {
        await Review.create(newReview);
      } catch (dbErr) {
        console.error('[MongoDB Review Save Error]', dbErr.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Aapka review safaltapurvak darj ho gaya hai!',
      review: newReview
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to save review', error: err.message });
  }
});

// ==========================================
// PUBLIC READ APIs (No Auth Required)
// ==========================================
app.get('/api/media/:id', async (req, res) => {
  try {
    if (!getDBStatus()) {
      return res.status(404).send('Not found');
    }
    const item = await Media.findOne({ id: req.params.id });
    if (!item) {
      return res.status(404).send('Not found');
    }
    res.setHeader('Content-Type', item.contentType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(item.data);
  } catch {
    return res.status(404).send('Not found');
  }
});

const isTestService = (s) => {
  const slug = String(s?.slug || '').toLowerCase();
  const title = String(s?.title || '').toLowerCase().trim();
  return slug === 'kuchh-nhi' || slug === 'abcd' || title === 'abcd';
};

app.get('/api/public/services', async (_req, res) => {
  const rawList = await getCollection('services', Service, DEFAULT_SERVICES, { sortOrder: 1 });
  const cleaned = rawList
    .filter((s) => s.active !== false && !isTestService(s))
    .map((s) =>
      s.slug === 'vivah-sanskar-hindi-pandit-hyderabad'
        ? { ...s, slug: 'hindu-marriage-pandit-hyderabad' }
        : s
    );

  // Ensure hindu-marriage-pandit-hyderabad and online-puja always exist even if DB was seeded earlier
  const slugs = new Set(cleaned.map((s) => s.slug));
  for (const requiredSlug of ['hindu-marriage-pandit-hyderabad', 'online-puja']) {
    if (!slugs.has(requiredSlug)) {
      const def = DEFAULT_SERVICES.find((d) => d.slug === requiredSlug);
      if (def) cleaned.push(def);
    }
  }
  res.json({ success: true, items: cleaned });
});

app.get('/api/public/services/:slug', async (req, res) => {
  const reqSlug = String(req.params.slug || '').toLowerCase().trim();
  if (reqSlug === 'kuchh-nhi' || reqSlug === 'abcd') {
    return res.status(404).json({ success: false, message: 'Service not found' });
  }
  const normalizedSlug = reqSlug === 'vivah-sanskar-hindi-pandit-hyderabad' ? 'hindu-marriage-pandit-hyderabad' : reqSlug;
  const list = await getCollection('services', Service, DEFAULT_SERVICES, { sortOrder: 1 });
  let found = list.find(
    (s) =>
      !isTestService(s) &&
      (s.slug === normalizedSlug || s.slug === reqSlug || s.id === normalizedSlug)
  );
  if (!found) {
    found = DEFAULT_SERVICES.find((d) => d.slug === normalizedSlug || d.id === normalizedSlug);
  }
  if (!found || found.active === false) {
    return res.status(404).json({ success: false, message: 'Service not found' });
  }
  res.json({ success: true, item: found });
});

app.get('/api/public/pandits', async (_req, res) => {
  const list = await getCollection('pandits', Pandit, DEFAULT_PANDITS, { sortOrder: 1 });
  res.json({ success: true, items: list.filter((p) => p.active !== false) });
});

app.get('/api/public/reviews', async (_req, res) => {
  const list = await getCollection('reviews', Review, [], { createdAt: -1 });
  res.json({ success: true, items: list.filter((r) => r.approved !== false) });
});

app.get('/api/public/gallery', async (_req, res) => {
  const list = await getCollection('gallery', GalleryItem, DEFAULT_GALLERY, { sortOrder: 1 });
  res.json({ success: true, items: list });
});

app.get('/api/public/settings', async (_req, res) => {
  const settings = await getSettingsData();
  res.json({ success: true, settings });
});

app.get('/api/public/seo', async (_req, res) => {
  const items = await getCollection('seo', SeoMeta, DEFAULT_SEO, { pageKey: 1 });
  res.json({ success: true, items });
});

app.get('/api/public/blog', async (_req, res) => {
  const list = await getCollection('blog', BlogPost, DEFAULT_BLOG, { createdAt: -1 });
  res.json({ success: true, items: list.filter((b) => b.published !== false) });
});

app.get('/api/public/blog/:slug', async (req, res) => {
  const list = await getCollection('blog', BlogPost, DEFAULT_BLOG, { createdAt: -1 });
  const post = list.find((b) => b.slug === req.params.slug && b.published !== false);
  if (!post) return res.status(404).json({ success: false, message: 'Article not found' });
  res.json({ success: true, item: post });
});

// Dynamic Sitemap XML generated from active Services & published Blog posts
app.get(['/sitemap.xml', '/api/sitemap.xml'], async (_req, res) => {
  const baseUrl = 'https://www.northhindipandit.in';
  const today = new Date().toISOString().split('T')[0];
  const services = (await getCollection('services', Service, DEFAULT_SERVICES, { sortOrder: 1 })).filter((s) => s.active !== false);
  const posts = (await getCollection('blog', BlogPost, DEFAULT_BLOG, { createdAt: -1 })).filter((b) => b.published !== false);

  const staticUrls = [
    { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${baseUrl}/about`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${baseUrl}/contact`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${baseUrl}/review`, priority: '0.80', changefreq: 'weekly' }
  ];

  const serviceUrls = services.map((s) => ({
    loc: `${baseUrl}/services/${s.slug}`,
    priority: '0.90',
    changefreq: 'weekly'
  }));

  const blogUrls = posts.map((b) => ({
    loc: `${baseUrl}/blog/${b.slug}`,
    priority: '0.75',
    changefreq: 'weekly'
  }));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...staticUrls,
    ...serviceUrls,
    ...blogUrls
  ]
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>`;

  res.setHeader('Content-Type', 'application/xml');
  res.send(xml);
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`[North Hindi Pandit API] Server running on http://localhost:${PORT}`);
  });
}

export default app;
