import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const configuredDbPath = process.env.DB_PATH?.trim();
const defaultDir = path.resolve(process.cwd(), 'data');
const dbPath = configuredDbPath ? path.resolve(configuredDbPath) : path.join(defaultDir, 'chakhor.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize relational schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('customer', 'friend', 'admin', 'staff')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    total_purchases INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS friends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('super_admin', 'staff')) DEFAULT 'super_admin',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    customer_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    friend_id INTEGER NOT NULL,
    friend_name TEXT NOT NULL,
    friend_phone TEXT NOT NULL,
    gift_type TEXT NOT NULL CHECK(gift_type IN ('tea', 'coffee')),
    status TEXT NOT NULL CHECK(status IN ('active', 'redeemed', 'expired', 'cancelled')) DEFAULT 'active',
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    redeemed_at TEXT,
    redeemed_by_admin_id INTEGER,
    cancelled_at TEXT,
    cancelled_reason TEXT,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (friend_id) REFERENCES friends(id),
    FOREIGN KEY (redeemed_by_admin_id) REFERENCES admins(id)
  );

  CREATE TABLE IF NOT EXISTS redemption_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    coupon_id INTEGER NOT NULL,
    coupon_code TEXT NOT NULL,
    admin_id INTEGER NOT NULL,
    admin_username TEXT NOT NULL,
    gift_type TEXT NOT NULL CHECK(gift_type IN ('tea', 'coffee')),
    customer_name TEXT NOT NULL,
    friend_name TEXT NOT NULL,
    redeemed_at TEXT NOT NULL,
    notes TEXT,
    FOREIGN KEY (coupon_id) REFERENCES coupons(id),
    FOREIGN KEY (admin_id) REFERENCES admins(id)
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    favorite_drink TEXT NOT NULL CHECK(favorite_drink IN ('tea', 'coffee')),
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
  CREATE INDEX IF NOT EXISTS idx_coupons_status ON coupons(status);
  CREATE INDEX IF NOT EXISTS idx_coupons_friend_phone ON coupons(friend_phone);
  CREATE INDEX IF NOT EXISTS idx_coupons_customer_phone ON coupons(customer_phone);
  CREATE INDEX IF NOT EXISTS idx_coupons_created_at ON coupons(created_at);
  CREATE INDEX IF NOT EXISTS idx_redemption_redeemed_at ON redemption_history(redeemed_at);
  CREATE INDEX IF NOT EXISTS idx_testimonials_created_at ON testimonials(created_at);
`);

export const COUPON_VALIDITY_DAYS = 14;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

// Session token signing using server-side secret or in-memory random fallback
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const revokedTokenIds = new Map<string, number>();

export interface TokenPayload {
  sub: number;
  username: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'staff';
  jti: string;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signSessionToken(admin: {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: 'super_admin' | 'staff';
}): string {
  const jti = crypto.randomUUID();
  const payload: TokenPayload = {
    sub: admin.id,
    username: admin.username,
    email: admin.email,
    fullName: admin.full_name,
    role: admin.role,
    jti,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const body = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(base64UrlDecode(body)) as TokenPayload;
    if (!payload.exp || Date.now() > payload.exp) return null;
    if (revokedTokenIds.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function revokeSessionToken(jti: string, exp: number): void {
  revokedTokenIds.set(jti, exp);
  const now = Date.now();
  for (const [id, expiry] of revokedTokenIds.entries()) {
    if (expiry < now) revokedTokenIds.delete(id);
  }
}

// Keep env-configured admin synced if ADMIN_PASSWORD is provided
export function syncEnvAdmin(): boolean {
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!envPassword) return false;
  const envUsername = (process.env.ADMIN_USERNAME?.trim() || 'admin').toLowerCase();
  const envEmail = (process.env.ADMIN_EMAIL?.trim() || 'admin@dosti.local').toLowerCase();

  const passwordHash = hashPassword(envPassword);
  db.transaction(() => {
    const byUsername = db
      .prepare('SELECT id FROM admins WHERE LOWER(username) = ?')
      .get(envUsername) as { id: number } | undefined;
    const byEmail = db
      .prepare('SELECT id FROM admins WHERE LOWER(email) = ?')
      .get(envEmail) as { id: number } | undefined;

    if (byUsername && byEmail && byUsername.id !== byEmail.id) {
      db.prepare('UPDATE admins SET password_hash = ?, role = ? WHERE id = ?').run(
        passwordHash,
        'super_admin',
        byEmail.id
      );
      return;
    }

    const existing = byUsername ?? byEmail;
    if (existing) {
      db.prepare(
        'UPDATE admins SET password_hash = ?, role = ?, username = ?, email = ? WHERE id = ?'
      ).run(passwordHash, 'super_admin', envUsername, envEmail, existing.id);
    } else {
      db.prepare(
        'INSERT INTO admins (username, email, full_name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(
        envUsername,
        envEmail,
        'DOSTI Administrator',
        passwordHash,
        'super_admin',
        new Date().toISOString()
      );
    }
  })();
  return true;
}

syncEnvAdmin();

export function hasAnyAdmin(): boolean {
  const row = db.prepare('SELECT COUNT(*) as count FROM admins').get() as { count: number };
  return row.count > 0;
}

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function normalizePhone(raw: string): string {
  const ascii = raw.replace(/[০-৯]/g, (ch) => BENGALI_DIGITS[ch] ?? ch);
  const digitsOnly = ascii.replace(/\D/g, '');
  // Normalize Bangladesh +8801XXXXXXXXX or 8801XXXXXXXXX to 01XXXXXXXXX
  if (digitsOnly.length === 13 && digitsOnly.startsWith('8801')) {
    return digitsOnly.slice(2);
  }
  return digitsOnly;
}

export function isValidPhone(normalized: string): boolean {
  // Supports Bangladesh mobile numbers (01[3-9]XXXXXXXX) and standard 10-15 digit international numbers
  if (/^01[3-9]\d{8}$/.test(normalized)) return true;
  return normalized.length >= 10 && normalized.length <= 15;
}

export function maskPhone(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 4) return '****';
  return `${'*'.repeat(Math.max(clean.length - 4, 4))}${clean.slice(-4)}`;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateUniqueCouponCode(): string {
  for (let attempt = 0; attempt < 20; attempt++) {
    const bytes = crypto.randomBytes(8);
    let chars = '';
    for (let i = 0; i < 8; i++) {
      chars += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    const code = `DS-${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
    const exists = db.prepare('SELECT 1 FROM coupons WHERE code = ?').get(code);
    if (!exists) return code;
  }
  throw new Error('Could not generate unique coupon code');
}

export function expireOutdatedCoupons(): number {
  const nowIso = new Date().toISOString();
  const result = db
    .prepare("UPDATE coupons SET status = 'expired' WHERE status = 'active' AND expires_at <= ?")
    .run(nowIso);
  return result.changes;
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  if (/[",]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}
