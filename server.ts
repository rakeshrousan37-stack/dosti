import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import QRCode from 'qrcode';
import {
  COUPON_VALIDITY_DAYS,
  db,
  expireOutdatedCoupons,
  generateUniqueCouponCode,
  hasAnyAdmin,
  hashPassword,
  isValidPhone,
  maskPhone,
  normalizePhone,
  revokeSessionToken,
  sanitizeCsvCell,
  signSessionToken,
  type TokenPayload,
  verifyPassword,
  verifySessionToken,
} from './server/db.ts';

interface AuthedRequest extends Request {
  admin?: TokenPayload;
}

interface RawCouponRow {
  id: number;
  code: string;
  customer_id: number;
  customer_name: string;
  customer_phone: string;
  friend_id: number;
  friend_name: string;
  friend_phone: string;
  gift_type: 'tea' | 'coffee';
  status: 'active' | 'redeemed' | 'expired' | 'cancelled';
  created_at: string;
  expires_at: string;
  redeemed_at: string | null;
  redeemed_by_admin_id: number | null;
  redeemed_by_username?: string | null;
  cancelled_at: string | null;
  cancelled_reason: string | null;
}

function toPublicCoupon(row: RawCouponRow, qrDataUrl?: string) {
  return {
    id: row.id,
    code: row.code,
    customerName: row.customer_name,
    customerPhoneMasked: maskPhone(row.customer_phone),
    friendName: row.friend_name,
    friendPhoneMasked: maskPhone(row.friend_phone),
    giftType: row.gift_type,
    status: row.status,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    redeemedAt: row.redeemed_at,
    cancelledAt: row.cancelled_at,
    cancelledReason: row.cancelled_reason,
    ...(qrDataUrl ? { qrDataUrl } : {}),
  };
}

function toAdminCoupon(row: RawCouponRow) {
  return {
    id: row.id,
    code: row.code,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    friendId: row.friend_id,
    friendName: row.friend_name,
    friendPhone: row.friend_phone,
    giftType: row.gift_type,
    status: row.status,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    redeemedAt: row.redeemed_at,
    redeemedByAdminId: row.redeemed_by_admin_id,
    redeemedByUsername: row.redeemed_by_username ?? null,
    cancelledAt: row.cancelled_at,
    cancelledReason: row.cancelled_reason,
  };
}

// Simple in-memory rate limiter for auth & registration routes
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(keyPrefix: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const current = rateBuckets.get(key);
    if (!current || now > current.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (current.count >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }
    current.count += 1;
    return next();
  };
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = authHeader.slice(7).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
  const exists = db.prepare('SELECT id, role FROM admins WHERE id = ?').get(payload.sub) as
    | { id: number; role: 'super_admin' | 'staff' }
    | undefined;
  if (!exists) {
    return res.status(401).json({ error: 'Administrator account no longer exists.' });
  }
  req.admin = { ...payload, role: exists.role };
  return next();
}

function requireSuperAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.admin || req.admin.role !== 'super_admin') {
    return res.status(403).json({ error: 'Only super administrators can perform this action.' });
  }
  return next();
}

async function makeQrDataUrl(code: string): Promise<string> {
  return QRCode.toDataURL(`DOSTI:${code}`, {
    width: 360,
    margin: 2,
    color: {
      dark: '#1B3B2B',
      light: '#FBF9F4',
    },
  });
}

function cleanName(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, 80);
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// Return clean JSON errors for malformed request bodies instead of HTML stack traces
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
  if (err && (err.type === 'entity.parse.failed' || err.status === 400)) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return next(err);
});

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ------------------------------------------------------------
// Health check
// ------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// ------------------------------------------------------------
// Public Customer Routes (No sensitive PII lists exposed)
// ------------------------------------------------------------
app.post('/api/coupons/register', rateLimit('register', 20, 60_000), async (req, res) => {
  try {
    expireOutdatedCoupons();

    const customerName = cleanName(req.body?.customerName);
    const friendName = cleanName(req.body?.friendName);
    const rawCustomerPhone = typeof req.body?.customerPhone === 'string' ? req.body.customerPhone : '';
    const rawFriendPhone = typeof req.body?.friendPhone === 'string' ? req.body.friendPhone : '';
    const giftType = req.body?.giftType;
    const purchaseConfirmed = req.body?.purchaseConfirmed === true;

    if (!purchaseConfirmed) {
      return res.status(400).json({
        error: 'Please confirm that you have purchased a cup of tea at DOSTI.',
      });
    }
    if (customerName.length < 2) {
      return res.status(400).json({ error: 'Please enter a valid customer name.' });
    }
    if (friendName.length < 2) {
      return res.status(400).json({ error: "Please enter a valid friend's name." });
    }
    if (giftType !== 'tea' && giftType !== 'coffee') {
      return res.status(400).json({ error: 'Please choose either One Free Tea or One Free Coffee.' });
    }

    const customerPhone = normalizePhone(rawCustomerPhone);
    const friendPhone = normalizePhone(rawFriendPhone);

    if (!isValidPhone(customerPhone)) {
      return res.status(400).json({
        error: 'Please enter a valid customer mobile number (e.g. 01712345678).',
      });
    }
    if (!isValidPhone(friendPhone)) {
      return res.status(400).json({
        error: "Please enter a valid friend's mobile number (e.g. 01812345678).",
      });
    }
    if (customerPhone === friendPhone) {
      return res.status(400).json({
        error: "Your friend's mobile number must be different from your own mobile number.",
      });
    }

    const createdCoupon = db.transaction(() => {
      const nowIso = new Date().toISOString();
      const expiresAt = new Date(Date.now() + COUPON_VALIDITY_DAYS * 24 * 60 * 60 * 1000).toISOString();

      // Prevent duplicate active coupon for the same friend phone
      const existingActiveForFriend = db
        .prepare(
          "SELECT code FROM coupons WHERE friend_phone = ? AND status = 'active' AND expires_at > ? LIMIT 1"
        )
        .get(friendPhone, nowIso) as { code: string } | undefined;

      if (existingActiveForFriend) {
        const err = new Error(
          'This friend already has an active unredeemed Friend Treat coupon. They can redeem it before receiving a new one.'
        ) as Error & { statusCode?: number; existingCode?: string };
        err.statusCode = 409;
        throw err;
      }

      // Upsert customer record
      let customer = db
        .prepare('SELECT id FROM customers WHERE phone = ?')
        .get(customerPhone) as { id: number } | undefined;

      if (customer) {
        db.prepare('UPDATE customers SET name = ?, total_purchases = total_purchases + 1 WHERE id = ?').run(
          customerName,
          customer.id
        );
      } else {
        const info = db
          .prepare('INSERT INTO customers (name, phone, total_purchases, created_at) VALUES (?, ?, 1, ?)')
          .run(customerName, customerPhone, nowIso);
        customer = { id: Number(info.lastInsertRowid) };
        db.prepare('INSERT INTO users (name, phone, role, created_at) VALUES (?, ?, ?, ?)').run(
          customerName,
          customerPhone,
          'customer',
          nowIso
        );
      }

      // Record friend entry
      const friendInsert = db
        .prepare('INSERT INTO friends (name, phone, created_at) VALUES (?, ?, ?)')
        .run(friendName, friendPhone, nowIso);
      const friendId = Number(friendInsert.lastInsertRowid);

      const code = generateUniqueCouponCode();
      const insertCoupon = db
        .prepare(
          `INSERT INTO coupons (
            code, customer_id, customer_name, customer_phone,
            friend_id, friend_name, friend_phone,
            gift_type, status, created_at, expires_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`
        )
        .run(
          code,
          customer.id,
          customerName,
          customerPhone,
          friendId,
          friendName,
          friendPhone,
          giftType,
          nowIso,
          expiresAt
        );

      return db
        .prepare('SELECT * FROM coupons WHERE id = ?')
        .get(Number(insertCoupon.lastInsertRowid)) as RawCouponRow;
    })();

    const qrDataUrl = await makeQrDataUrl(createdCoupon.code);
    return res.status(201).json({
      coupon: toPublicCoupon(createdCoupon, qrDataUrl),
    });
  } catch (err) {
    const errorObj = err as Error & { statusCode?: number };
    if (errorObj.statusCode === 409) {
      return res.status(409).json({ error: errorObj.message });
    }
    console.error('Register coupon error:', errorObj.message);
    return res.status(500).json({ error: 'Unable to generate coupon right now. Please try again.' });
  }
});

app.get('/api/coupons/lookup', rateLimit('lookup', 40, 60_000), async (req, res) => {
  try {
    expireOutdatedCoupons();
    const rawCode = typeof req.query.code === 'string' ? req.query.code : '';
    const cleanedCode = rawCode.trim().toUpperCase().replace(/^(?:DOSTI|CHAKHOR):/, '');
    if (!/^(?:DS|CK)-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(cleanedCode)) {
      return res.status(400).json({ error: 'Please enter a valid coupon code (format: DS-XXXX-XXXX).' });
    }

    const row = db
      .prepare('SELECT * FROM coupons WHERE code = ?')
      .get(cleanedCode) as RawCouponRow | undefined;

    if (!row) {
      return res.status(404).json({ error: 'No coupon matched that code.' });
    }

    const qrDataUrl = await makeQrDataUrl(row.code);
    return res.json({ coupon: toPublicCoupon(row, qrDataUrl) });
  } catch (err) {
    console.error('Lookup coupon error:', (err as Error).message);
    return res.status(500).json({ error: 'Could not look up coupon right now.' });
  }
});

app.post('/api/coupons/history', rateLimit('history', 25, 60_000), async (req, res) => {
  try {
    expireOutdatedCoupons();
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone : '';
    const phone = normalizePhone(rawPhone);
    if (!isValidPhone(phone)) {
      return res.status(400).json({
        error: 'Please enter a valid mobile number (e.g. 01712345678).',
      });
    }

    const rows = db
      .prepare('SELECT * FROM coupons WHERE customer_phone = ? ORDER BY created_at DESC LIMIT 30')
      .all(phone) as RawCouponRow[];

    const coupons = await Promise.all(
      rows.map(async (row) => {
        const qrDataUrl = await makeQrDataUrl(row.code);
        return toPublicCoupon(row, qrDataUrl);
      })
    );

    return res.json({ coupons });
  } catch (err) {
    console.error('Coupon history error:', (err as Error).message);
    return res.status(500).json({ error: 'Could not load past coupons right now.' });
  }
});

// ------------------------------------------------------------
// Customer Testimonials (Public Read & Rate-Limited Submit)
// ------------------------------------------------------------
app.get('/api/testimonials', (_req, res) => {
  try {
    const rows = db
      .prepare(
        `SELECT id, customer_name AS customerName, favorite_drink AS favoriteDrink,
                rating, message, created_at AS createdAt
         FROM testimonials
         ORDER BY created_at DESC
         LIMIT 24`
      )
      .all() as Array<{
      id: number;
      customerName: string;
      favoriteDrink: 'tea' | 'coffee';
      rating: number;
      message: string;
      createdAt: string;
    }>;

    const statsRow = db
      .prepare('SELECT COUNT(*) AS totalCount, AVG(rating) AS averageRating FROM testimonials')
      .get() as { totalCount: number; averageRating: number | null };

    return res.json({
      testimonials: rows,
      totalCount: statsRow.totalCount ?? 0,
      averageRating:
        statsRow.averageRating != null ? Math.round(statsRow.averageRating * 10) / 10 : 0,
    });
  } catch (err) {
    console.error('Testimonials fetch error:', (err as Error).message);
    return res.status(500).json({ error: 'Could not load customer stories right now.' });
  }
});

app.post('/api/testimonials', rateLimit('testimonials', 10, 60_000), (req, res) => {
  try {
    const customerName = cleanName(req.body?.customerName).slice(0, 60);
    const favoriteDrink = req.body?.favoriteDrink;
    const rawRating = Number(req.body?.rating);
    const rating = Number.isInteger(rawRating) ? rawRating : NaN;
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const message = rawMessage.replace(/\s+/g, ' ').slice(0, 360);

    if (customerName.length < 2) {
      return res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
    }
    if (favoriteDrink !== 'tea' && favoriteDrink !== 'coffee') {
      return res.status(400).json({ error: 'Please choose your favorite drink (Tea or Coffee).' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Please select a star rating from 1 to 5.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ error: 'Please write at least 10 characters about your visit.' });
    }

    const createdAt = new Date().toISOString();
    const info = db
      .prepare(
        'INSERT INTO testimonials (customer_name, favorite_drink, rating, message, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(customerName, favoriteDrink, rating, message, createdAt);

    return res.status(201).json({
      testimonial: {
        id: Number(info.lastInsertRowid),
        customerName,
        favoriteDrink,
        rating,
        message,
        createdAt,
      },
    });
  } catch (err) {
    console.error('Testimonial create error:', (err as Error).message);
    return res.status(500).json({ error: 'Unable to save your story right now. Please try again.' });
  }
});

// ------------------------------------------------------------
// Admin Authentication & First-Run Setup Routes
// ------------------------------------------------------------
app.get('/api/admin/status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
  const needsSetup = !envConfigured && !hasAnyAdmin();
  return res.json({ needsSetup, envConfigured });
});

app.post('/api/admin/setup', rateLimit('admin-setup', 10, 60_000), (req, res) => {
  if (process.env.ADMIN_PASSWORD?.trim()) {
    return res.status(403).json({ error: 'Admin account is already configured by environment secrets.' });
  }

  const fullName = cleanName(req.body?.fullName);
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return res.status(400).json({ error: 'Username must be 3–32 characters (letters, numbers, ., _, -).' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  try {
    const createdAdmin = db.transaction(() => {
      if (hasAnyAdmin()) {
        const err = new Error('Initial admin setup has already been completed.') as Error & {
          statusCode?: number;
        };
        err.statusCode = 403;
        throw err;
      }
      const nowIso = new Date().toISOString();
      const hash = hashPassword(password);
      const info = db
        .prepare(
          'INSERT INTO admins (username, email, full_name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .run(username, email, fullName, hash, 'super_admin', nowIso);
      return db
        .prepare('SELECT id, username, email, full_name, role, created_at FROM admins WHERE id = ?')
        .get(Number(info.lastInsertRowid)) as {
        id: number;
        username: string;
        email: string;
        full_name: string;
        role: 'super_admin' | 'staff';
        created_at: string;
      };
    })();

    const token = signSessionToken(createdAdmin);
    return res.status(201).json({
      token,
      admin: {
        id: createdAdmin.id,
        username: createdAdmin.username,
        email: createdAdmin.email,
        fullName: createdAdmin.full_name,
        role: createdAdmin.role,
        createdAt: createdAdmin.created_at,
      },
    });
  } catch (err) {
    const errorObj = err as Error & { statusCode?: number };
    if (errorObj.statusCode === 403) {
      return res.status(403).json({ error: errorObj.message });
    }
    return res.status(500).json({ error: 'Could not complete admin setup.' });
  }
});

app.post('/api/admin/login', rateLimit('admin-login', 15, 60_000), (req, res) => {
  const identifier =
    typeof req.body?.identifier === 'string' ? req.body.identifier.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Please enter both username/email and password.' });
  }

  const admin = db
    .prepare(
      'SELECT id, username, email, full_name, password_hash, role, created_at FROM admins WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1'
    )
    .get(identifier, identifier) as
    | {
        id: number;
        username: string;
        email: string;
        full_name: string;
        password_hash: string;
        role: 'super_admin' | 'staff';
        created_at: string;
      }
    | undefined;

  if (!admin || !verifyPassword(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid username/email or password.' });
  }

  const token = signSessionToken(admin);
  return res.json({
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      fullName: admin.full_name,
      role: admin.role,
      createdAt: admin.created_at,
    },
  });
});

app.post('/api/admin/logout', requireAdmin, (req: AuthedRequest, res) => {
  if (req.admin) {
    revokeSessionToken(req.admin.jti, req.admin.exp);
  }
  return res.json({ ok: true });
});

app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res) => {
  const row = db
    .prepare('SELECT id, username, email, full_name, role, created_at FROM admins WHERE id = ?')
    .get(req.admin!.sub) as
    | {
        id: number;
        username: string;
        email: string;
        full_name: string;
        role: 'super_admin' | 'staff';
        created_at: string;
      }
    | undefined;

  if (!row) {
    return res.status(401).json({ error: 'Session invalid.' });
  }

  return res.json({
    admin: {
      id: row.id,
      username: row.username,
      email: row.email,
      fullName: row.full_name,
      role: row.role,
      createdAt: row.created_at,
    },
  });
});

// ------------------------------------------------------------
// Protected Admin Dashboard, Verification, Redemption & Reports
// ------------------------------------------------------------
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  expireOutdatedCoupons();

  // Optional browser timezone offset (minutes: UTC - local, e.g. -360 for UTC+6)
  const rawTz = typeof req.query.tzOffset === 'string' ? Number(req.query.tzOffset) : 0;
  const tzOffsetMinutes =
    Number.isFinite(rawTz) && rawTz >= -840 && rawTz <= 840 ? Math.trunc(rawTz) : 0;

  const toLocalDate = (ms: number) => new Date(ms - tzOffsetMinutes * 60_000);
  const formatYmd = (d: Date) => d.toISOString().slice(0, 10);
  const formatHourLabel = (h: number) =>
    h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;
  const monthShortNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const dayShortNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const summary = db
    .prepare(
      `SELECT
        COUNT(*) AS totalCoupons,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeCoupons,
        SUM(CASE WHEN status = 'redeemed' THEN 1 ELSE 0 END) AS redeemedCoupons,
        SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) AS expiredCoupons,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelledCoupons,
        SUM(CASE WHEN gift_type = 'tea' THEN 1 ELSE 0 END) AS totalTeaGifts,
        SUM(CASE WHEN gift_type = 'coffee' THEN 1 ELSE 0 END) AS totalCoffeeGifts
      FROM coupons`
    )
    .get() as Record<string, number | null>;

  const customerCount = db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number };

  const soonThreshold = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const expiringRow = db
    .prepare("SELECT COUNT(*) as count FROM coupons WHERE status = 'active' AND expires_at > ? AND expires_at <= ?")
    .get(nowIso, soonThreshold) as { count: number };

  // Daily report for last 14 days
  const dailyMap = new Map<string, { date: string; issued: number; redeemed: number }>();
  for (let i = 13; i >= 0; i--) {
    const d = toLocalDate(nowMs - i * 24 * 60 * 60 * 1000);
    const key = formatYmd(d);
    dailyMap.set(key, { date: key, issued: 0, redeemed: 0 });
  }

  const allCouponDates = db
    .prepare('SELECT created_at FROM coupons')
    .all() as Array<{ created_at: string }>;
  for (const r of allCouponDates) {
    const ms = Date.parse(r.created_at);
    if (Number.isNaN(ms)) continue;
    const key = formatYmd(toLocalDate(ms));
    const bucket = dailyMap.get(key);
    if (bucket) bucket.issued += 1;
  }

  // Monthly report for last 6 months
  const monthlyMap = new Map<string, { month: string; issued: number; redeemed: number }>();
  const nowLocal = toLocalDate(nowMs);
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(nowLocal.getUTCFullYear(), nowLocal.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, { month: key, issued: 0, redeemed: 0 });
  }

  for (const r of allCouponDates) {
    const ms = Date.parse(r.created_at);
    if (Number.isNaN(ms)) continue;
    const mo = formatYmd(toLocalDate(ms)).slice(0, 7);
    const bucket = monthlyMap.get(mo);
    if (bucket) bucket.issued += 1;
  }

  // Hourly (all-time & today), last 7 days, last 8 weeks, and redeemed gift breakdown
  const hourlyAll = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: formatHourLabel(hour),
    tea: 0,
    coffee: 0,
    total: 0,
  }));
  const hourlyToday = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: formatHourLabel(hour),
    tea: 0,
    coffee: 0,
    total: 0,
  }));

  const todayKey = formatYmd(nowLocal);

  const last7Map = new Map<string, { date: string; label: string; tea: number; coffee: number; total: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = toLocalDate(nowMs - i * 24 * 60 * 60 * 1000);
    const key = formatYmd(d);
    const label = `${dayShortNames[d.getUTCDay()]} ${d.getUTCDate()}`;
    last7Map.set(key, { date: key, label, tea: 0, coffee: 0, total: 0 });
  }

  // Current week's Monday (in local timezone)
  const getWeekStartYmd = (localDate: Date): string => {
    const dow = localDate.getUTCDay();
    const daysSinceMonday = (dow + 6) % 7;
    const monday = new Date(
      Date.UTC(localDate.getUTCFullYear(), localDate.getUTCMonth(), localDate.getUTCDate() - daysSinceMonday)
    );
    return formatYmd(monday);
  };

  const weeklyMap = new Map<string, { weekStart: string; label: string; tea: number; coffee: number; total: number }>();
  const currentMonday = new Date(`${getWeekStartYmd(nowLocal)}T00:00:00.000Z`);
  for (let i = 7; i >= 0; i--) {
    const wkDate = new Date(currentMonday.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    const wkKey = formatYmd(wkDate);
    const label = `${monthShortNames[wkDate.getUTCMonth()]} ${wkDate.getUTCDate()}`;
    weeklyMap.set(wkKey, { weekStart: wkKey, label, tea: 0, coffee: 0, total: 0 });
  }

  let teaRedeemed = 0;
  let coffeeRedeemed = 0;

  const redemptionRows = db
    .prepare('SELECT gift_type, redeemed_at FROM redemption_history')
    .all() as Array<{ gift_type: 'tea' | 'coffee'; redeemed_at: string }>;

  for (const row of redemptionRows) {
    const isTea = row.gift_type === 'tea';
    if (isTea) teaRedeemed += 1;
    else coffeeRedeemed += 1;

    const ms = Date.parse(row.redeemed_at);
    if (Number.isNaN(ms)) continue;
    const localDate = toLocalDate(ms);
    const ymd = formatYmd(localDate);
    const hour = localDate.getUTCHours();

    const dailyBucket = dailyMap.get(ymd);
    if (dailyBucket) dailyBucket.redeemed += 1;

    const monthlyBucket = monthlyMap.get(ymd.slice(0, 7));
    if (monthlyBucket) monthlyBucket.redeemed += 1;

    const hBucket = hourlyAll[hour];
    if (hBucket) {
      if (isTea) hBucket.tea += 1;
      else hBucket.coffee += 1;
      hBucket.total += 1;
    }

    if (ymd === todayKey) {
      const htBucket = hourlyToday[hour];
      if (htBucket) {
        if (isTea) htBucket.tea += 1;
        else htBucket.coffee += 1;
        htBucket.total += 1;
      }
    }

    const day7Bucket = last7Map.get(ymd);
    if (day7Bucket) {
      if (isTea) day7Bucket.tea += 1;
      else day7Bucket.coffee += 1;
      day7Bucket.total += 1;
    }

    const wkKey = getWeekStartYmd(localDate);
    const wkBucket = weeklyMap.get(wkKey);
    if (wkBucket) {
      if (isTea) wkBucket.tea += 1;
      else wkBucket.coffee += 1;
      wkBucket.total += 1;
    }
  }

  return res.json({
    totalCoupons: summary.totalCoupons ?? 0,
    activeCoupons: summary.activeCoupons ?? 0,
    redeemedCoupons: summary.redeemedCoupons ?? 0,
    expiredCoupons: summary.expiredCoupons ?? 0,
    cancelledCoupons: summary.cancelledCoupons ?? 0,
    totalCustomers: customerCount.count,
    totalTeaGifts: summary.totalTeaGifts ?? 0,
    totalCoffeeGifts: summary.totalCoffeeGifts ?? 0,
    expiringSoonCoupons: expiringRow.count,
    dailyReport: Array.from(dailyMap.values()),
    monthlyReport: Array.from(monthlyMap.values()),
    hourlyRedemptions: hourlyAll,
    hourlyTodayRedemptions: hourlyToday,
    last7DaysRedemptions: Array.from(last7Map.values()),
    weeklyRedemptions: Array.from(weeklyMap.values()),
    giftBreakdown: {
      teaIssued: summary.totalTeaGifts ?? 0,
      coffeeIssued: summary.totalCoffeeGifts ?? 0,
      teaRedeemed,
      coffeeRedeemed,
    },
  });
});

app.get('/api/admin/coupons', requireAdmin, (req, res) => {
  expireOutdatedCoupons();

  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : 'all';
  const gift = typeof req.query.gift === 'string' ? req.query.gift.trim() : 'all';

  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (['active', 'redeemed', 'expired', 'cancelled'].includes(status)) {
    clauses.push('c.status = ?');
    params.push(status);
  }
  if (gift === 'tea' || gift === 'coffee') {
    clauses.push('c.gift_type = ?');
    params.push(gift);
  }
  if (search) {
    clauses.push(
      '(LOWER(c.code) LIKE ? OR LOWER(c.customer_name) LIKE ? OR LOWER(c.friend_name) LIKE ? OR c.customer_phone LIKE ? OR c.friend_phone LIKE ?)'
    );
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT c.*, a.username AS redeemed_by_username
       FROM coupons c
       LEFT JOIN admins a ON a.id = c.redeemed_by_admin_id
       ${whereSql}
       ORDER BY c.created_at DESC
       LIMIT 300`
    )
    .all(...params) as RawCouponRow[];

  return res.json({ coupons: rows.map(toAdminCoupon) });
});

app.get('/api/admin/coupons/verify/:code', requireAdmin, async (req, res) => {
  expireOutdatedCoupons();
  const rawCode = String(req.params.code || '');
  const code = rawCode.trim().toUpperCase().replace(/^(?:DOSTI|CHAKHOR):/, '');
  if (!/^(?:DS|CK)-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) {
    return res.status(400).json({ error: 'Invalid coupon code format. Expected DS-XXXX-XXXX.' });
  }

  const row = db
    .prepare(
      `SELECT c.*, a.username AS redeemed_by_username
       FROM coupons c
       LEFT JOIN admins a ON a.id = c.redeemed_by_admin_id
       WHERE c.code = ?`
    )
    .get(code) as RawCouponRow | undefined;

  if (!row) {
    return res.status(404).json({ error: 'Coupon code not found in the database.' });
  }

  return res.json({ coupon: toAdminCoupon(row) });
});

app.post('/api/admin/coupons/:code/redeem', requireAdmin, (req: AuthedRequest, res) => {
  const rawCode = String(req.params.code || '');
  const code = rawCode.trim().toUpperCase().replace(/^(?:DOSTI|CHAKHOR):/, '');
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 200) : null;

  if (!/^(?:DS|CK)-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) {
    return res.status(400).json({ error: 'Invalid coupon code format.' });
  }

  try {
    const redeemedRow = db.transaction(() => {
      const nowIso = new Date().toISOString();

      // Ensure expired rows are flagged first
      db.prepare("UPDATE coupons SET status = 'expired' WHERE code = ? AND status = 'active' AND expires_at <= ?").run(
        code,
        nowIso
      );

      const existing = db.prepare('SELECT * FROM coupons WHERE code = ?').get(code) as RawCouponRow | undefined;
      if (!existing) {
        const err = new Error('Coupon code not found.') as Error & { statusCode?: number };
        err.statusCode = 404;
        throw err;
      }
      if (existing.status === 'redeemed') {
        const err = new Error('This coupon has already been redeemed and cannot be used again.') as Error & {
          statusCode?: number;
        };
        err.statusCode = 409;
        throw err;
      }
      if (existing.status === 'expired') {
        const err = new Error('This coupon has expired and can no longer be redeemed.') as Error & {
          statusCode?: number;
        };
        err.statusCode = 409;
        throw err;
      }
      if (existing.status === 'cancelled') {
        const err = new Error('This coupon was cancelled and cannot be redeemed.') as Error & {
          statusCode?: number;
        };
        err.statusCode = 409;
        throw err;
      }

      // Atomic conditional update to prevent concurrent double redemption
      const updateResult = db
        .prepare(
          `UPDATE coupons
           SET status = 'redeemed', redeemed_at = ?, redeemed_by_admin_id = ?
           WHERE code = ? AND status = 'active' AND expires_at > ?`
        )
        .run(nowIso, req.admin!.sub, code, nowIso);

      if (updateResult.changes !== 1) {
        const err = new Error('Coupon could not be redeemed because its status changed.') as Error & {
          statusCode?: number;
        };
        err.statusCode = 409;
        throw err;
      }

      db.prepare(
        `INSERT INTO redemption_history (
          coupon_id, coupon_code, admin_id, admin_username, gift_type,
          customer_name, friend_name, redeemed_at, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        existing.id,
        existing.code,
        req.admin!.sub,
        req.admin!.username,
        existing.gift_type,
        existing.customer_name,
        existing.friend_name,
        nowIso,
        notes || null
      );

      return db
        .prepare(
          `SELECT c.*, a.username AS redeemed_by_username
           FROM coupons c
           LEFT JOIN admins a ON a.id = c.redeemed_by_admin_id
           WHERE c.id = ?`
        )
        .get(existing.id) as RawCouponRow;
    })();

    return res.json({ coupon: toAdminCoupon(redeemedRow) });
  } catch (err) {
    const errorObj = err as Error & { statusCode?: number };
    if (errorObj.statusCode) {
      return res.status(errorObj.statusCode).json({ error: errorObj.message });
    }
    console.error('Redeem error:', errorObj.message);
    return res.status(500).json({ error: 'Unable to redeem coupon right now.' });
  }
});

app.post('/api/admin/coupons/:code/cancel', requireAdmin, requireSuperAdmin, (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 200) : 'Cancelled by admin';

  const existing = db.prepare('SELECT id, status FROM coupons WHERE code = ?').get(code) as
    | { id: number; status: string }
    | undefined;
  if (!existing) {
    return res.status(404).json({ error: 'Coupon not found.' });
  }
  if (existing.status === 'redeemed') {
    return res.status(409).json({ error: 'Redeemed coupons cannot be cancelled.' });
  }
  if (existing.status === 'cancelled') {
    return res.status(409).json({ error: 'Coupon is already cancelled.' });
  }

  const nowIso = new Date().toISOString();
  const result = db
    .prepare(
      "UPDATE coupons SET status = 'cancelled', cancelled_at = ?, cancelled_reason = ? WHERE id = ? AND status IN ('active', 'expired')"
    )
    .run(nowIso, reason || 'Cancelled by admin', existing.id);

  if (result.changes !== 1) {
    return res.status(409).json({ error: 'Coupon status changed; unable to cancel.' });
  }

  const updated = db
    .prepare(
      `SELECT c.*, a.username AS redeemed_by_username
       FROM coupons c
       LEFT JOIN admins a ON a.id = c.redeemed_by_admin_id
       WHERE c.id = ?`
    )
    .get(existing.id) as RawCouponRow;

  return res.json({ coupon: toAdminCoupon(updated) });
});

app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT cu.id, cu.name, cu.phone, cu.total_purchases AS totalPurchases, cu.created_at AS createdAt,
              MAX(co.created_at) AS lastCouponAt
       FROM customers cu
       LEFT JOIN coupons co ON co.customer_id = cu.id
       GROUP BY cu.id
       ORDER BY cu.created_at DESC
       LIMIT 300`
    )
    .all();
  return res.json({ customers: rows });
});

app.get('/api/admin/redemptions', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, coupon_id AS couponId, coupon_code AS couponCode, admin_id AS adminId,
              admin_username AS adminUsername, gift_type AS giftType,
              customer_name AS customerName, friend_name AS friendName,
              redeemed_at AS redeemedAt, notes
       FROM redemption_history
       ORDER BY redeemed_at DESC
       LIMIT 300`
    )
    .all();
  return res.json({ redemptions: rows });
});

app.get('/api/admin/staff', requireAdmin, requireSuperAdmin, (_req, res) => {
  const rows = db
    .prepare(
      'SELECT id, username, email, full_name AS fullName, role, created_at AS createdAt FROM admins ORDER BY created_at ASC'
    )
    .all();
  return res.json({ staff: rows });
});

app.post('/api/admin/staff', requireAdmin, requireSuperAdmin, (req, res) => {
  const fullName = cleanName(req.body?.fullName);
  const username = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const role = req.body?.role === 'super_admin' ? 'super_admin' : 'staff';

  if (fullName.length < 2) return res.status(400).json({ error: 'Please enter a full name.' });
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    return res.status(400).json({ error: 'Username must be 3–32 characters.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const duplicate = db
    .prepare('SELECT id FROM admins WHERE username = ? OR email = ?')
    .get(username, email);
  if (duplicate) {
    return res.status(409).json({ error: 'An account with that username or email already exists.' });
  }

  const nowIso = new Date().toISOString();
  const info = db
    .prepare(
      'INSERT INTO admins (username, email, full_name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(username, email, fullName, hashPassword(password), role, nowIso);

  const created = db
    .prepare(
      'SELECT id, username, email, full_name AS fullName, role, created_at AS createdAt FROM admins WHERE id = ?'
    )
    .get(Number(info.lastInsertRowid));

  return res.status(201).json({ staffMember: created });
});

app.get('/api/admin/coupons/export.csv', requireAdmin, (_req, res) => {
  expireOutdatedCoupons();
  const rows = db
    .prepare(
      `SELECT c.code, c.customer_name, c.customer_phone, c.friend_name, c.friend_phone,
              c.gift_type, c.status, c.created_at, c.expires_at, c.redeemed_at,
              a.username AS redeemed_by_username, c.cancelled_reason
       FROM coupons c
       LEFT JOIN admins a ON a.id = c.redeemed_by_admin_id
       ORDER BY c.created_at DESC`
    )
    .all() as Array<Record<string, unknown>>;

  const headers = [
    'Coupon Code',
    'Customer Name',
    'Customer Phone',
    'Friend Name',
    'Friend Phone',
    'Gift Type',
    'Status',
    'Created At',
    'Expires At',
    'Redeemed At',
    'Redeemed By',
    'Cancel Reason',
  ];

  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.code,
        r.customer_name,
        r.customer_phone,
        r.friend_name,
        r.friend_phone,
        r.gift_type === 'tea' ? 'One Free Tea' : 'One Free Coffee',
        r.status,
        r.created_at,
        r.expires_at,
        r.redeemed_at ?? '',
        r.redeemed_by_username ?? '',
        r.cancelled_reason ?? '',
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="dosti-friend-treat-coupons.csv"');
  return res.send(`\uFEFF${lines.join('\r\n')}`);
});

// ------------------------------------------------------------
// Vite Dev Middleware or Static Production Build
// ------------------------------------------------------------
async function start() {
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found.' });
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DOSTI server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
