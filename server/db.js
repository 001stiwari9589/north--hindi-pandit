import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

let isConnected = false;
let connectPromise = null;
let lastDbError = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    lastDbError = null;
    return true;
  }

  if (process.env.VERCEL && !process.env.MONGODB_URI) {
    isConnected = false;
    lastDbError = 'MONGODB_URI is not set in Vercel Environment Variables';
    return false;
  }

  if (connectPromise) {
    return connectPromise;
  }

  const mongoURI = (process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/north_hindi_pandit').trim();

  connectPromise = mongoose
    .connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
      bufferCommands: false
    })
    .then((conn) => {
      isConnected = true;
      lastDbError = null;
      console.log(`[MongoDB Connected] Host: ${conn.connection.host}, Database: ${conn.connection.name}`);
      return true;
    })
    .catch((err) => {
      isConnected = false;
      lastDbError = err.message;
      connectPromise = null;
      console.log(`[MongoDB Notice] Using local JSON storage fallback (${err.message}).`);
      return false;
    });

  return connectPromise;
};

export const getDBStatus = () => isConnected && mongoose.connection.readyState === 1;
export const getLastDBError = () => lastDbError;

const adminUserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'admin' },
  updatedAt: { type: Date, default: Date.now }
});

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  devoteeName: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  email: { type: String, default: '' },
  pujaType: { type: String, required: true },
  pujaDate: { type: String, default: 'To be decided' },
  preferredTime: { type: String, default: 'Morning' },
  cityArea: { type: String, default: '' },
  fullAddress: { type: String, default: '' },
  samagriOption: { type: String, default: 'with-samagri' },
  estimatedPrice: { type: Number, default: 2100 },
  notes: { type: String, default: '' },
  message: { type: String, default: '' },
  assignedPandit: { type: String, default: '' },
  status: { type: String, default: 'New' },
  createdAt: { type: Date, default: Date.now }
});

const inquirySchema = new mongoose.Schema({
  inquiryId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  preferredPuja: { type: String, default: 'General Consultation' },
  message: { type: String, default: '' },
  status: { type: String, default: 'New' },
  createdAt: { type: Date, default: Date.now }
});

const serviceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  shortDescription: { type: String, default: '' },
  fullDescription: { type: String, default: '' },
  image: { type: String, default: '' },
  price: { type: String, default: '' },
  duration: { type: String, default: '' },
  samagriList: { type: [String], default: [] },
  faqs: { type: [{ q: String, a: String }], default: [] },
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
  metaTitle: { type: String, default: '' },
  metaDescription: { type: String, default: '' },
  ogImage: { type: String, default: '' },
  canonicalUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const panditSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  photo: { type: String, default: '' },
  experience: { type: String, default: '' },
  languages: { type: [String], default: [] },
  specialities: { type: [String], default: [] },
  areasCovered: { type: [String], default: [] },
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const reviewSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  loc: { type: String, default: 'Hyderabad' },
  puja: { type: String, default: 'Vedic Puja' },
  tradition: { type: String, default: 'North Indian Parampara' },
  rating: { type: Number, default: 5 },
  text: { type: String, required: true },
  photo: { type: String, default: '' },
  color: { type: String, default: '#800020' },
  verified: { type: Boolean, default: true },
  approved: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const gallerySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  imageUrl: { type: String, required: true },
  caption: { type: String, default: '' },
  category: { type: String, default: 'Puja Ceremony' },
  sortOrder: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const siteSettingSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  businessName: { type: String, default: 'Banarasi Pandit - North Hindi Pandit' },
  logoUrl: { type: String, default: '/logo.png' },
  primaryPhone: { type: String, default: '+91 91830 89880' },
  secondaryPhone: { type: String, default: '+91 77720 35222' },
  whatsappNumber: { type: String, default: '919183089880' },
  email: { type: String, default: 'contact@northhindipandit.in' },
  address: { type: String, default: 'Hyderabad & Secunderabad, Telangana, India' },
  serviceAreas: { type: String, default: 'Gachibowli, Kondapur, Madhapur, Kukatpally, Miyapur, Hitec City, Jubilee Hills, Banjara Hills, Secunderabad' },
  workingHours: { type: String, default: 'Mon - Sun: 5:00 AM - 10:30 PM' },
  socialLinks: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube: { type: String, default: '' }
  },
  footerText: { type: String, default: 'Authentic Vedic Puja & Hawan rituals performed by 20+ years experienced Kashi & Ayodhya Pandits across Hyderabad.' },
  heroHeading: { type: String, default: 'Book Best North Indian Hindi & Banarasi Pandit in Hyderabad & Near You' },
  heroSubheading: { type: String, default: 'Experienced Vedic Pandits for Griha Pravesh, Satyanarayan Katha, Rudrabhishek & Hawan with 100% Pure Samagri.' },
  heroCtaText: { type: String, default: 'Book Your Puja' },
  announcementText: { type: String, default: 'Shubh Muhurat Bookings Open — 100% Pure Samagri Included Across Hyderabad & Secunderabad' },
  announcementEnabled: { type: Boolean, default: false },
  updatedAt: { type: Date, default: Date.now }
});

const seoMetaSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  pageKey: { type: String, required: true, unique: true },
  pageLabel: { type: String, required: true },
  metaTitle: { type: String, default: '' },
  metaDescription: { type: String, default: '' },
  ogImage: { type: String, default: '' },
  canonicalUrl: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
});

const blogPostSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  coverImage: { type: String, default: '' },
  excerpt: { type: String, default: '' },
  content: { type: String, default: '' },
  published: { type: Boolean, default: true },
  metaTitle: { type: String, default: '' },
  metaDescription: { type: String, default: '' },
  ogImage: { type: String, default: '' },
  canonicalUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const mediaSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  filename: { type: String, default: '' },
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);
export const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
export const Inquiry = mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema);
export const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
export const Pandit = mongoose.models.Pandit || mongoose.model('Pandit', panditSchema);
export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
export const GalleryItem = mongoose.models.GalleryItem || mongoose.model('GalleryItem', gallerySchema);
export const SiteSetting = mongoose.models.SiteSetting || mongoose.model('SiteSetting', siteSettingSchema);
export const SeoMeta = mongoose.models.SeoMeta || mongoose.model('SeoMeta', seoMetaSchema);
export const BlogPost = mongoose.models.BlogPost || mongoose.model('BlogPost', blogPostSchema);
export const Media = mongoose.models.Media || mongoose.model('Media', mediaSchema);
