import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import {
  getDBStatus,
  Booking,
  Inquiry,
  Service,
  Pandit,
  Review,
  GalleryItem,
  SeoMeta,
  BlogPost,
  Media
} from '../db.js';
import {
  FILES,
  readJSON,
  writeJSON,
  uploadsDir,
  getCollection,
  getSettingsData,
  saveSettingsData,
  getAdminByUsername,
  upsertAdminUser,
  DEFAULT_SERVICES,
  DEFAULT_PANDITS,
  DEFAULT_GALLERY,
  DEFAULT_SEO,
  DEFAULT_BLOG
} from '../storage.js';
import {
  ADMIN_COOKIE_NAME,
  signAdminToken,
  getCookieOptions,
  requireAdminAuth
} from '../middleware/auth.js';

const router = express.Router();

// Rate limiter for admin login: 5 attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes and try again.'
  }
});

// Multer configuration for image uploads (jpg/png/webp only, max 3 MB, memory storage for MongoDB persistence)
const allowedMimeTypes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
    cb(null, true);
  }
});

function sanitizeStr(val, max = 500) {
  return String(val ?? '').replace(/[<>]/g, (ch) => (ch === '<' ? '&lt;' : '&gt;')).trim().slice(0, max);
}

function makeSlug(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function paginateAndFilter(items, { search = '', page = 1, limit = 20, searchFields = [] }) {
  const q = String(search || '').toLowerCase().trim();
  const filtered = q
    ? items.filter((item) =>
        searchFields.some((f) => String(item[f] || '').toLowerCase().includes(q))
      )
    : items;

  const p = Math.max(1, Number(page) || 1);
  const l = Math.min(100, Math.max(1, Number(limit) || 20));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / l));
  const paged = filtered.slice((p - 1) * l, p * l);
  return { items: paged, total, page: p, totalPages };
}

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================
const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(60),
  password: z.string().min(1, 'Password is required').max(120)
});

router.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || 'Invalid credentials format.'
    });
  }

  const { username, password } = parsed.data;
  const envUsername = (process.env.ADMIN_USERNAME || 'admin').trim();
  const dbAdmin = await getAdminByUsername(username);
  const validHash = dbAdmin?.passwordHash || (username === envUsername ? process.env.ADMIN_PASSWORD_HASH : '');

  if (!validHash) {
    return res.status(401).json({
      success: false,
      message: 'Invalid username or password.'
    });
  }

  const match = await bcrypt.compare(password, validHash);
  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Invalid username or password.'
    });
  }

  const token = signAdminToken({ username, role: 'admin' });
  res.cookie(ADMIN_COOKIE_NAME, token, getCookieOptions());
  res.json({
    success: true,
    user: { username, role: 'admin' }
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { ...getCookieOptions(), maxAge: undefined });
  res.json({ success: true });
});

router.get('/me', requireAdminAuth, (req, res) => {
  res.json({
    success: true,
    user: { username: req.admin.username, role: req.admin.role }
  });
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(100)
});

router.post('/change-password', requireAdminAuth, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: parsed.error.issues[0]?.message || 'Invalid password input.'
    });
  }

  const { currentPassword, newPassword } = parsed.data;
  const username = req.admin.username;
  const dbAdmin = await getAdminByUsername(username);
  const currentHash = dbAdmin?.passwordHash || process.env.ADMIN_PASSWORD_HASH || '';

  if (!currentHash || !(await bcrypt.compare(currentPassword, currentHash))) {
    return res.status(400).json({
      success: false,
      message: 'Current password is incorrect.'
    });
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await upsertAdminUser(username, newHash);
  res.json({
    success: true,
    message: 'Password updated successfully.'
  });
});

// Protect all routes below
router.use(requireAdminAuth);

// ==========================================
// 2. IMAGE UPLOAD ROUTE
// ==========================================
router.post('/upload', (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Image upload failed (max 3 MB, jpg/png/webp only).'
      });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }
    try {
      const ext = path.extname(req.file.originalname || '').toLowerCase();
      const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
      const id = crypto.randomUUID();
      const filename = `${id}${safeExt}`;

      if (getDBStatus()) {
        await Media.create({
          id,
          filename,
          contentType: req.file.mimetype,
          data: req.file.buffer
        });
        return res.json({
          success: true,
          url: `/api/media/${id}`,
          filename
        });
      }

      await fs.promises.writeFile(path.join(uploadsDir, filename), req.file.buffer);
      return res.json({
        success: true,
        url: `/uploads/${filename}`,
        filename
      });
    } catch (uploadErr) {
      return res.status(500).json({
        success: false,
        message: uploadErr.message || 'Failed to store uploaded image.'
      });
    }
  });
});

// ==========================================
// 3. DASHBOARD SUMMARY
// ==========================================
router.get('/dashboard', async (_req, res) => {
  const bookings = await getCollection('bookings', Booking, [], { createdAt: -1 });
  const inquiries = await getCollection('inquiries', Inquiry, [], { createdAt: -1 });
  const services = await getCollection('services', Service, DEFAULT_SERVICES, { sortOrder: 1 });
  const pandits = await getCollection('pandits', Pandit, DEFAULT_PANDITS, { sortOrder: 1 });
  const reviews = await getCollection('reviews', Review, [], { createdAt: -1 });

  const todayPrefix = new Date().toISOString().split('T')[0];
  const allLeads = [
    ...bookings.map((b) => ({
      id: b.bookingId || b._id,
      type: 'Booking',
      name: b.devoteeName,
      phone: b.phoneNumber,
      pujaType: b.pujaType,
      pujaDate: b.pujaDate,
      area: b.cityArea,
      status: b.status || 'New',
      createdAt: b.createdAt
    })),
    ...inquiries.map((i) => ({
      id: i.inquiryId || i._id,
      type: 'Enquiry',
      name: i.name,
      phone: i.phone,
      pujaType: i.preferredPuja || 'Consultation',
      pujaDate: '-',
      area: '-',
      status: i.status || 'New',
      createdAt: i.createdAt
    }))
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const newToday = allLeads.filter((l) => String(l.createdAt || '').startsWith(todayPrefix)).length;
  const pending = allLeads.filter((l) => ['New', 'Pending Confirmation', 'Contacted'].includes(l.status)).length;
  const completed = allLeads.filter((l) => l.status === 'Completed' || l.status === 'Confirmed').length;

  res.json({
    success: true,
    storageMode: getDBStatus() ? 'mongodb' : 'temporary',
    stats: {
      totalEnquiries: allLeads.length,
      newToday,
      pending,
      completed,
      totalServices: services.length,
      totalPandits: pandits.length,
      totalReviews: reviews.length
    },
    latestEnquiries: allLeads.slice(0, 10)
  });
});

// ==========================================
// 4. UNIFIED LEADS (BOOKINGS + INQUIRIES) & BULK CLEANUP
// ==========================================
router.get('/all-leads', async (req, res) => {
  const { search = '', status = 'All', date = '', page = 1, limit = 20 } = req.query;
  const [bookings, inquiries] = await Promise.all([
    getCollection('bookings', Booking, [], { createdAt: -1 }),
    getCollection('inquiries', Inquiry, [], { createdAt: -1 })
  ]);

  const unified = [
    ...bookings.map((b) => ({
      id: b.bookingId || b._id,
      leadType: 'booking',
      devoteeName: b.devoteeName || 'Devotee',
      phoneNumber: b.phoneNumber || '',
      pujaType: b.pujaType || 'Vedic Puja',
      pujaDate: b.pujaDate || 'Flexible',
      cityArea: b.cityArea || 'Hyderabad',
      message: b.message || b.notes || '',
      notes: b.notes || '',
      status: b.status || 'New',
      createdAt: b.createdAt
    })),
    ...inquiries.map((i) => ({
      id: i.inquiryId || i._id,
      leadType: 'inquiry',
      devoteeName: i.name || 'Devotee',
      phoneNumber: i.phone || '',
      pujaType: i.preferredPuja || 'General Consultation',
      pujaDate: '-',
      cityArea: 'Hyderabad',
      message: i.message || '',
      notes: '',
      status: i.status || 'New',
      createdAt: i.createdAt
    }))
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const filtered = unified.filter((item) => {
    if (status !== 'All' && item.status !== status) return false;
    if (date && item.pujaDate !== date && !String(item.createdAt || '').startsWith(date)) return false;
    return true;
  });

  res.json({
    success: true,
    ...paginateAndFilter(filtered, {
      search,
      page,
      limit,
      searchFields: ['devoteeName', 'phoneNumber', 'pujaType', 'cityArea', 'id', 'message']
    })
  });
});

router.post('/leads/bulk-delete', async (req, res) => {
  const { ids = [], clearStatuses = [] } = req.body || {};
  let deletedCount = 0;

  if (Array.isArray(clearStatuses) && clearStatuses.length > 0) {
    if (getDBStatus()) {
      const bRes = await Booking.deleteMany({ status: { $in: clearStatuses } });
      const iRes = await Inquiry.deleteMany({ status: { $in: clearStatuses } });
      deletedCount += (bRes.deletedCount || 0) + (iRes.deletedCount || 0);
    }
    const bookings = readJSON(FILES.bookings, []);
    const nextB = bookings.filter((b) => !clearStatuses.includes(b.status || 'New'));
    deletedCount += bookings.length - nextB.length;
    writeJSON(FILES.bookings, nextB);

    const inquiries = readJSON(FILES.inquiries, []);
    const nextI = inquiries.filter((i) => !clearStatuses.includes(i.status || 'New'));
    deletedCount += inquiries.length - nextI.length;
    writeJSON(FILES.inquiries, nextI);
    return res.json({ success: true, deletedCount });
  }

  if (Array.isArray(ids) && ids.length > 0) {
    const idSet = new Set(ids.map(String));
    if (getDBStatus()) {
      const bRes = await Booking.deleteMany({ bookingId: { $in: [...idSet] } });
      const iRes = await Inquiry.deleteMany({ inquiryId: { $in: [...idSet] } });
      deletedCount += (bRes.deletedCount || 0) + (iRes.deletedCount || 0);
    }
    const bookings = readJSON(FILES.bookings, []);
    const nextB = bookings.filter((b) => !idSet.has(String(b.bookingId || b._id)));
    writeJSON(FILES.bookings, nextB);

    const inquiries = readJSON(FILES.inquiries, []);
    const nextI = inquiries.filter((i) => !idSet.has(String(i.inquiryId || i._id)));
    writeJSON(FILES.inquiries, nextI);
    deletedCount = ids.length;
  }

  res.json({ success: true, deletedCount });
});

router.get('/bookings', async (req, res) => {
  const { search = '', status = 'All', puja = 'All', date = '', page = 1, limit = 20 } = req.query;
  const bookings = await getCollection('bookings', Booking, [], { createdAt: -1 });
  const filtered = bookings.filter((b) => {
    const st = b.status || 'New';
    if (status !== 'All' && st !== status) return false;
    if (puja !== 'All' && b.pujaType !== puja) return false;
    if (date && b.pujaDate !== date) return false;
    return true;
  });

  const result = paginateAndFilter(filtered, {
    search,
    page,
    limit,
    searchFields: ['devoteeName', 'phoneNumber', 'pujaType', 'cityArea', 'bookingId', 'message']
  });
  res.json({ success: true, ...result });
});

const bookingUpdateSchema = z.object({
  status: z.enum(['New', 'Pending Confirmation', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']).optional(),
  notes: z.string().max(1000).optional(),
  assignedPandit: z.string().max(100).optional()
});

router.patch('/bookings/:id', async (req, res) => {
  const parsed = bookingUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid update' });
  }
  const { id } = req.params;
  const updates = {};
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.notes !== undefined) updates.notes = sanitizeStr(parsed.data.notes, 1000);
  if (parsed.data.assignedPandit !== undefined) updates.assignedPandit = sanitizeStr(parsed.data.assignedPandit, 100);

  if (getDBStatus()) {
    try {
      const updated = await Booking.findOneAndUpdate(
        { $or: [{ bookingId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
        { $set: updates },
        { new: true }
      ).lean();
      if (updated) return res.json({ success: true, booking: updated });
    } catch {}
  }

  const list = readJSON(FILES.bookings, []);
  const idx = list.findIndex((b) => b.bookingId === id || b._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Booking not found' });
  list[idx] = { ...list[idx], ...updates };
  writeJSON(FILES.bookings, list);
  res.json({ success: true, booking: list[idx] });
});

router.delete('/bookings/:id', async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    try {
      await Booking.findOneAndDelete({
        $or: [{ bookingId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])]
      });
      return res.json({ success: true });
    } catch {}
  }
  const list = readJSON(FILES.bookings, []);
  writeJSON(FILES.bookings, list.filter((b) => b.bookingId !== id && b._id !== id));
  res.json({ success: true });
});

// Inquiries sub-routes
router.get('/inquiries', async (req, res) => {
  const { search = '', page = 1, limit = 20 } = req.query;
  const list = await getCollection('inquiries', Inquiry, [], { createdAt: -1 });
  res.json({
    success: true,
    ...paginateAndFilter(list, { search, page, limit, searchFields: ['name', 'phone', 'preferredPuja', 'message'] })
  });
});

router.patch('/inquiries/:id', async (req, res) => {
  const { id } = req.params;
  const status = z.enum(['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']).parse(req.body?.status || 'Contacted');
  if (getDBStatus()) {
    try {
      const updated = await Inquiry.findOneAndUpdate(
        { $or: [{ inquiryId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
        { $set: { status } },
        { new: true }
      ).lean();
      if (updated) return res.json({ success: true, inquiry: updated });
    } catch {}
  }
  const list = readJSON(FILES.inquiries, []);
  const idx = list.findIndex((i) => i.inquiryId === id || i._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Inquiry not found' });
  list[idx] = { ...list[idx], status };
  writeJSON(FILES.inquiries, list);
  res.json({ success: true, inquiry: list[idx] });
});

router.delete('/inquiries/:id', async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    try {
      await Inquiry.findOneAndDelete({
        $or: [{ inquiryId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])]
      });
      return res.json({ success: true });
    } catch {}
  }
  const list = readJSON(FILES.inquiries, []);
  writeJSON(FILES.inquiries, list.filter((i) => i.inquiryId !== id && i._id !== id));
  res.json({ success: true });
});

// ==========================================
// 5. SERVICES / PUJAS CRUD
// ==========================================
const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Service title is required').max(140),
  slug: z.string().trim().max(140).optional(),
  shortDescription: z.string().max(500).optional().default(''),
  fullDescription: z.string().max(25000).optional().default(''),
  image: z.string().max(400).optional().default(''),
  price: z.string().max(80).optional().default(''),
  duration: z.string().max(80).optional().default(''),
  samagriList: z.array(z.string().max(120)).optional().default([]),
  faqs: z.array(z.object({ q: z.string().max(300), a: z.string().max(1000) })).optional().default([]),
  active: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
  metaTitle: z.string().max(160).optional().default(''),
  metaDescription: z.string().max(320).optional().default(''),
  ogImage: z.string().max(400).optional().default(''),
  canonicalUrl: z.string().max(400).optional().default('')
});

router.get('/services', async (req, res) => {
  const { search = '', page = 1, limit = 50 } = req.query;
  const list = await getCollection('services', Service, DEFAULT_SERVICES, { sortOrder: 1 });
  res.json({
    success: true,
    ...paginateAndFilter(list, { search, page, limit, searchFields: ['title', 'slug', 'shortDescription'] })
  });
});

router.post('/services', async (req, res) => {
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid service data' });
  }
  const d = parsed.data;
  const slug = makeSlug(d.slug || d.title);
  const newItem = {
    id: `srv-${Date.now()}`,
    ...d,
    title: sanitizeStr(d.title, 140),
    slug,
    shortDescription: sanitizeStr(d.shortDescription, 500),
    metaTitle: sanitizeStr(d.metaTitle || `${d.title} | North Hindi Pandit`, 160),
    metaDescription: sanitizeStr(d.metaDescription || d.shortDescription, 320),
    canonicalUrl: d.canonicalUrl || `https://www.northhindipandit.in/services/${slug}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (getDBStatus()) {
    try {
      const created = await Service.create(newItem);
      return res.status(201).json({ success: true, item: created });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }
  const list = await getCollection('services', null, DEFAULT_SERVICES);
  list.push(newItem);
  list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  writeJSON(FILES.services, list);
  res.status(201).json({ success: true, item: newItem });
});

router.put('/services/:id', async (req, res) => {
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message || 'Invalid service data' });
  }
  const { id } = req.params;
  const d = parsed.data;
  const slug = makeSlug(d.slug || d.title);
  const updates = {
    ...d,
    title: sanitizeStr(d.title, 140),
    slug,
    shortDescription: sanitizeStr(d.shortDescription, 500),
    updatedAt: new Date().toISOString()
  };

  if (getDBStatus()) {
    try {
      const updated = await Service.findOneAndUpdate(
        { $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
        { $set: updates },
        { new: true }
      ).lean();
      if (updated) return res.json({ success: true, item: updated });
    } catch {}
  }
  const list = await getCollection('services', null, DEFAULT_SERVICES);
  const idx = list.findIndex((s) => s.id === id || s._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Service not found' });
  list[idx] = { ...list[idx], ...updates };
  list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  writeJSON(FILES.services, list);
  res.json({ success: true, item: list[idx] });
});

router.delete('/services/:id', async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    try {
      await Service.findOneAndDelete({ $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] });
      return res.json({ success: true });
    } catch {}
  }
  const list = await getCollection('services', null, DEFAULT_SERVICES);
  writeJSON(FILES.services, list.filter((s) => s.id !== id && s._id !== id));
  res.json({ success: true });
});

// ==========================================
// 6. PANDITS CRUD
// ==========================================
const panditSchema = z.object({
  name: z.string().trim().min(2, 'Pandit name is required').max(120),
  photo: z.string().max(400).optional().default(''),
  experience: z.string().max(120).optional().default(''),
  languages: z.array(z.string().max(60)).optional().default([]),
  specialities: z.array(z.string().max(120)).optional().default([]),
  areasCovered: z.array(z.string().max(120)).optional().default([]),
  active: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0)
});

router.get('/pandits', async (req, res) => {
  const { search = '', page = 1, limit = 50 } = req.query;
  const list = await getCollection('pandits', Pandit, DEFAULT_PANDITS, { sortOrder: 1 });
  res.json({
    success: true,
    ...paginateAndFilter(list, { search, page, limit, searchFields: ['name', 'experience'] })
  });
});

router.post('/pandits', async (req, res) => {
  const parsed = panditSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const newItem = { id: `pandit-${Date.now()}`, ...parsed.data, name: sanitizeStr(parsed.data.name, 120), createdAt: new Date().toISOString() };
  if (getDBStatus()) {
    const created = await Pandit.create(newItem);
    return res.status(201).json({ success: true, item: created });
  }
  const list = await getCollection('pandits', null, DEFAULT_PANDITS);
  list.push(newItem);
  writeJSON(FILES.pandits, list);
  res.status(201).json({ success: true, item: newItem });
});

router.put('/pandits/:id', async (req, res) => {
  const parsed = panditSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const { id } = req.params;
  if (getDBStatus()) {
    const updated = await Pandit.findOneAndUpdate(
      { $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
      { $set: parsed.data },
      { new: true }
    ).lean();
    if (updated) return res.json({ success: true, item: updated });
  }
  const list = await getCollection('pandits', null, DEFAULT_PANDITS);
  const idx = list.findIndex((p) => p.id === id || p._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Pandit not found' });
  list[idx] = { ...list[idx], ...parsed.data };
  writeJSON(FILES.pandits, list);
  res.json({ success: true, item: list[idx] });
});

router.delete('/pandits/:id', async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    await Pandit.findOneAndDelete({ $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] });
    return res.json({ success: true });
  }
  const list = await getCollection('pandits', null, DEFAULT_PANDITS);
  writeJSON(FILES.pandits, list.filter((p) => p.id !== id && p._id !== id));
  res.json({ success: true });
});

// ==========================================
// 7. REVIEWS / TESTIMONIALS CRUD
// ==========================================
const reviewSchema = z.object({
  name: z.string().trim().min(2, 'Reviewer name is required').max(100),
  loc: z.string().max(100).optional().default('Hyderabad'),
  puja: z.string().max(100).optional().default('Vedic Puja'),
  rating: z.coerce.number().min(1).max(5).optional().default(5),
  text: z.string().trim().min(5, 'Review text is required').max(1200),
  photo: z.string().max(400).optional().default(''),
  approved: z.boolean().optional().default(true)
});

router.get('/reviews', async (req, res) => {
  const { search = '', page = 1, limit = 30 } = req.query;
  const list = await getCollection('reviews', Review, [], { createdAt: -1 });
  res.json({
    success: true,
    ...paginateAndFilter(list, { search, page, limit, searchFields: ['name', 'loc', 'puja', 'text'] })
  });
});

router.post('/reviews', async (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const newItem = {
    id: `REV-${Date.now()}`,
    ...parsed.data,
    name: sanitizeStr(parsed.data.name, 100),
    text: sanitizeStr(parsed.data.text, 1200),
    verified: true,
    color: '#800020',
    createdAt: new Date().toISOString()
  };
  if (getDBStatus()) {
    const created = await Review.create(newItem);
    return res.status(201).json({ success: true, item: created });
  }
  const list = readJSON(FILES.reviews, []);
  list.unshift(newItem);
  writeJSON(FILES.reviews, list);
  res.status(201).json({ success: true, item: newItem });
});

router.put('/reviews/:id', async (req, res) => {
  const parsed = reviewSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const { id } = req.params;
  if (getDBStatus()) {
    const updated = await Review.findOneAndUpdate(
      { $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
      { $set: parsed.data },
      { new: true }
    ).lean();
    if (updated) return res.json({ success: true, item: updated });
  }
  const list = readJSON(FILES.reviews, []);
  const idx = list.findIndex((r) => r.id === id || r._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Review not found' });
  list[idx] = { ...list[idx], ...parsed.data };
  writeJSON(FILES.reviews, list);
  res.json({ success: true, item: list[idx] });
});

router.delete('/reviews/:id', async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    await Review.findOneAndDelete({ $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] });
    return res.json({ success: true });
  }
  const list = readJSON(FILES.reviews, []);
  writeJSON(FILES.reviews, list.filter((r) => r.id !== id && r._id !== id));
  res.json({ success: true });
});

// ==========================================
// 8. GALLERY CRUD
// ==========================================
const gallerySchema = z.object({
  imageUrl: z.string().min(1, 'Image URL is required').max(500),
  caption: z.string().max(200).optional().default(''),
  category: z.string().max(80).optional().default('Puja Ceremony'),
  sortOrder: z.coerce.number().int().optional().default(0)
});

router.get('/gallery', async (req, res) => {
  const { search = '', page = 1, limit = 50 } = req.query;
  const list = await getCollection('gallery', GalleryItem, DEFAULT_GALLERY, { sortOrder: 1 });
  res.json({
    success: true,
    ...paginateAndFilter(list, { search, page, limit, searchFields: ['caption', 'category'] })
  });
});

router.post('/gallery', async (req, res) => {
  const parsed = gallerySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const newItem = { id: `gal-${Date.now()}`, ...parsed.data, createdAt: new Date().toISOString() };
  if (getDBStatus()) {
    const created = await GalleryItem.create(newItem);
    return res.status(201).json({ success: true, item: created });
  }
  const list = await getCollection('gallery', null, DEFAULT_GALLERY);
  list.push(newItem);
  writeJSON(FILES.gallery, list);
  res.status(201).json({ success: true, item: newItem });
});

router.put('/gallery/:id', async (req, res) => {
  const parsed = gallerySchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const { id } = req.params;
  if (getDBStatus()) {
    const updated = await GalleryItem.findOneAndUpdate(
      { $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
      { $set: parsed.data },
      { new: true }
    ).lean();
    if (updated) return res.json({ success: true, item: updated });
  }
  const list = await getCollection('gallery', null, DEFAULT_GALLERY);
  const idx = list.findIndex((g) => g.id === id || g._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Gallery item not found' });
  list[idx] = { ...list[idx], ...parsed.data };
  list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  writeJSON(FILES.gallery, list);
  res.json({ success: true, item: list[idx] });
});

router.delete('/gallery/:id', async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    await GalleryItem.findOneAndDelete({ $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] });
    return res.json({ success: true });
  }
  const list = await getCollection('gallery', null, DEFAULT_GALLERY);
  writeJSON(FILES.gallery, list.filter((g) => g.id !== id && g._id !== id));
  res.json({ success: true });
});

// ==========================================
// 9. SITE SETTINGS & ANNOUNCEMENT BANNER
// ==========================================
router.get('/settings', async (_req, res) => {
  const settings = await getSettingsData();
  res.json({ success: true, settings });
});

router.put('/settings', async (req, res) => {
  const settings = await saveSettingsData(req.body || {});
  res.json({ success: true, settings });
});

// ==========================================
// 10. SEO MANAGER
// ==========================================
router.get('/seo', async (_req, res) => {
  const pages = await getCollection('seo', SeoMeta, DEFAULT_SEO, { pageKey: 1 });
  res.json({ success: true, items: pages });
});

router.put('/seo/:id', async (req, res) => {
  const { id } = req.params;
  const updates = {
    metaTitle: sanitizeStr(req.body?.metaTitle, 160),
    metaDescription: sanitizeStr(req.body?.metaDescription, 320),
    ogImage: String(req.body?.ogImage || '').trim().slice(0, 400),
    canonicalUrl: String(req.body?.canonicalUrl || '').trim().slice(0, 400),
    updatedAt: new Date().toISOString()
  };
  if (getDBStatus()) {
    const updated = await SeoMeta.findOneAndUpdate(
      { $or: [{ id }, { pageKey: id }] },
      { $set: updates },
      { new: true }
    ).lean();
    if (updated) return res.json({ success: true, item: updated });
  }
  const list = await getCollection('seo', null, DEFAULT_SEO);
  const idx = list.findIndex((s) => s.id === id || s.pageKey === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'SEO entry not found' });
  list[idx] = { ...list[idx], ...updates };
  writeJSON(FILES.seo, list);
  res.json({ success: true, item: list[idx] });
});

// ==========================================
// 11. BLOG / ARTICLES CRUD
// ==========================================
const blogSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(180),
  slug: z.string().max(180).optional(),
  coverImage: z.string().max(400).optional().default(''),
  excerpt: z.string().max(400).optional().default(''),
  content: z.string().max(50000).optional().default(''),
  published: z.boolean().optional().default(true),
  metaTitle: z.string().max(160).optional().default(''),
  metaDescription: z.string().max(320).optional().default(''),
  ogImage: z.string().max(400).optional().default(''),
  canonicalUrl: z.string().max(400).optional().default('')
});

router.get('/blog', async (req, res) => {
  const { search = '', page = 1, limit = 20 } = req.query;
  const list = await getCollection('blog', BlogPost, DEFAULT_BLOG, { createdAt: -1 });
  res.json({
    success: true,
    ...paginateAndFilter(list, { search, page, limit, searchFields: ['title', 'slug', 'excerpt'] })
  });
});

router.post('/blog', async (req, res) => {
  const parsed = blogSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const d = parsed.data;
  const slug = makeSlug(d.slug || d.title);
  const newItem = {
    id: `blog-${Date.now()}`,
    ...d,
    title: sanitizeStr(d.title, 180),
    slug,
    metaTitle: sanitizeStr(d.metaTitle || `${d.title} | North Hindi Pandit`, 160),
    metaDescription: sanitizeStr(d.metaDescription || d.excerpt, 320),
    canonicalUrl: d.canonicalUrl || `https://www.northhindipandit.in/blog/${slug}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  if (getDBStatus()) {
    const created = await BlogPost.create(newItem);
    return res.status(201).json({ success: true, item: created });
  }
  const list = await getCollection('blog', null, DEFAULT_BLOG);
  list.unshift(newItem);
  writeJSON(FILES.blog, list);
  res.status(201).json({ success: true, item: newItem });
});

router.put('/blog/:id', async (req, res) => {
  const parsed = blogSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message });
  const { id } = req.params;
  const d = parsed.data;
  const slug = makeSlug(d.slug || d.title);
  const updates = { ...d, title: sanitizeStr(d.title, 180), slug, updatedAt: new Date().toISOString() };
  if (getDBStatus()) {
    const updated = await BlogPost.findOneAndUpdate(
      { $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
      { $set: updates },
      { new: true }
    ).lean();
    if (updated) return res.json({ success: true, item: updated });
  }
  const list = await getCollection('blog', null, DEFAULT_BLOG);
  const idx = list.findIndex((b) => b.id === id || b._id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Article not found' });
  list[idx] = { ...list[idx], ...updates };
  writeJSON(FILES.blog, list);
  res.json({ success: true, item: list[idx] });
});

router.delete('/blog/:id', async (req, res) => {
  const { id } = req.params;
  if (getDBStatus()) {
    await BlogPost.findOneAndDelete({ $or: [{ id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] });
    return res.json({ success: true });
  }
  const list = await getCollection('blog', null, DEFAULT_BLOG);
  writeJSON(FILES.blog, list.filter((b) => b.id !== id && b._id !== id));
  res.json({ success: true });
});

export default router;
