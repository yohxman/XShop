// =====================================================================
// XShop DEMO data layer
// ---------------------------------------------------------------------
// Everything lives in the browser's localStorage so the demo runs with
// no backend. Every function here is a thin "service" call - when you
// move to Supabase / a real API, replace the bodies, keep the names.
//
// !! NOT SECURE: passwords are only lightly hashed, sessions are plain
// !! localStorage values and anyone can edit them in DevTools.
// !! Never use this approach for production.
// =====================================================================

import { DEFAULT_PRODUCT_IMAGES, receiptArt } from './productArt';

export const DB_KEY = 'xshop_db_v1';
const SESSION_KEY = 'xshop_session_v1';
const ADMIN_SESSION_KEY = 'xshop_admin_session_v1';
const PENDING_KEY = 'xshop_pending_signup_v1';
const RESET_KEY = 'xshop_pending_reset_v1';
const CHECKOUT_KEY = 'xshop_checkout_v1';
export const DB_EVENT = 'xshop-db-change';

export const ORDER_STATUSES = ['Pending', 'Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
export const PAYMENT_STATUSES = ['Pending', 'Approved', 'Rejected'];

export const DIVISIONS = ['Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];

export const PAYMENT_METHODS = [
  { id: 'bkash', name: 'bKash', short: 'bK', color: '#e2136e', kind: 'mobile', hint: 'Mobile wallet' },
  { id: 'nagad', name: 'Nagad', short: 'N', color: '#f26a21', kind: 'mobile', hint: 'Mobile wallet' },
  { id: 'rocket', name: 'Rocket', short: 'R', color: '#8c3494', kind: 'mobile', hint: 'Mobile wallet' },
  { id: 'upay', name: 'Upay', short: 'U', color: '#1d9a52', kind: 'mobile', hint: 'Mobile wallet' },
  { id: 'binance', name: 'Binance Pay', short: 'BP', color: '#e8a400', kind: 'crypto', hint: 'Crypto - Pay ID' },
  { id: 'usdt', name: 'USDT (BEP20)', short: '₮', color: '#26a17b', kind: 'crypto', hint: 'Crypto - BNB Smart Chain' },
];

export function methodById(id) {
  return PAYMENT_METHODS.find((m) => m.id === id) || { id, name: id, short: '?', color: '#6429c4', kind: 'mobile' };
}

// ---------------------------------------------------------------------
// small helpers
// ---------------------------------------------------------------------
const isBrowser = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
const DAY = 86400000;
const nowIso = () => new Date().toISOString();
const agoIso = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 3600000).toISOString();

export function hashPassword(pw) {
  // Demo-only. A real app must hash on the server (bcrypt/argon2).
  const s = 'xshop-demo-salt::' + String(pw);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'h' + (h >>> 0).toString(16);
}

export function genId(prefix) {
  return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

export function genOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
}

export function normalizePhone(v) {
  let d = String(v || '').replace(/[^\d+]/g, '');
  if (d.startsWith('+88')) d = d.slice(3);
  else if (d.startsWith('88') && d.length === 13) d = d.slice(2);
  return d;
}

export function isBdPhone(v) {
  return /^01[3-9]\d{8}$/.test(normalizePhone(v));
}

export function normalizeIdentifier(v) {
  const s = String(v || '').trim();
  if (s.includes('@')) return s.toLowerCase();
  return normalizePhone(s);
}

export function identifierKind(v) {
  return String(v || '').includes('@') ? 'email' : 'phone';
}

export function money(n) {
  return '৳' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function formatDate(iso, withTime = true) {
  if (!iso) return '-';
  const d = new Date(iso);
  const opts = withTime
    ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: 'short', year: 'numeric' };
  return d.toLocaleString('en-GB', opts);
}

export function maskIdentifier(id) {
  const s = String(id || '');
  if (s.includes('@')) {
    const [u, d] = s.split('@');
    return u.slice(0, 2) + '***@' + d;
  }
  return s.slice(0, 3) + '****' + s.slice(-3);
}

// ---------------------------------------------------------------------
// seed data
// ---------------------------------------------------------------------
function defaultPaymentSettings() {
  const steps = (first) =>
    `${first}\n2. Enter the exact amount shown on this page.\n3. Complete the payment and copy the Transaction ID.\n4. Paste the Transaction ID below and submit.`;
  return {
    bkash: {
      enabled: true,
      accountType: 'Personal',
      number: '01700-000001',
      instructions: steps('1. Open the bKash app and choose "Send Money" to the number above.'),
      note: 'DEMO ONLY - no real money is transferred.',
    },
    nagad: {
      enabled: true,
      accountType: 'Personal',
      number: '01800-000002',
      instructions: steps('1. Open the Nagad app and choose "Send Money" to the number above.'),
      note: 'DEMO ONLY - no real money is transferred.',
    },
    rocket: {
      enabled: true,
      accountType: 'Personal',
      number: '01900-0000030',
      instructions: steps('1. Dial *322# or open the Rocket app and choose "Send Money".'),
      note: 'DEMO ONLY - no real money is transferred.',
    },
    upay: {
      enabled: true,
      accountType: 'Personal',
      number: '01600-000004',
      instructions: steps('1. Open the Upay app and choose "Send Money" to the number above.'),
      note: 'DEMO ONLY - no real money is transferred.',
    },
    binance: {
      enabled: true,
      accountType: 'Pay ID',
      number: 'DEMO-PAYID-100200300',
      instructions:
        '1. Open Binance and go to Pay > Send.\n2. Enter the Pay ID shown above.\n3. Send the USDT amount shown on this page.\n4. Copy the Order/Transaction ID and paste it below.',
      note: 'DEMO ONLY - this Pay ID is a placeholder.',
    },
    usdt: {
      enabled: true,
      accountType: 'BNB Smart Chain (BEP20)',
      number: '0xDEM0000000000000000000000000000000000BEP',
      instructions:
        '1. Copy the wallet address above.\n2. Send USDT on the BNB Smart Chain (BEP20) network ONLY.\n3. Send the exact USDT amount shown on this page.\n4. Paste the blockchain transaction hash (TxHash) below.',
      note: 'DEMO ONLY - this wallet address is a placeholder. Never send real funds.',
    },
  };
}

function defaultSettings() {
  return {
    storeName: 'XShop',
    tagline: 'Shop Smart, Live Better',
    supportPhone: '+880 1700-000000',
    supportEmail: 'support@xshop.demo',
    deliveryInsideDhaka: 80,
    deliveryOutsideDhaka: 130,
    usdtRate: 122,
    otpResendSeconds: 60,
    otpValidMinutes: 5,
    demoMode: true,
  };
}

function defaultProduct() {
  return {
    id: 'p_iphone16pro',
    name: 'iPhone 16 Pro',
    tagline: '256GB · Desert Titanium · Official-style demo listing',
    price: 89999,
    originalPrice: 120000,
    discount: 25,
    available: true,
    stock: 25,
    rating: 4.8,
    reviews: 312,
    description:
      'Experience a flagship smartphone with a stunning edge-to-edge display, a powerful chip for everything from gaming to pro-level video, and an advanced triple camera system that captures every moment in rich detail. This is temporary DEMO product information - edit it any time from the Admin Panel.',
    details: [
      { label: 'Display', value: '6.3-inch Super Retina XDR OLED, 120Hz ProMotion' },
      { label: 'Chip', value: 'A18 Pro with 6-core CPU' },
      { label: 'Storage', value: '256GB' },
      { label: 'Rear Camera', value: '48MP Fusion + 48MP Ultra Wide + 12MP 5x Telephoto' },
      { label: 'Front Camera', value: '12MP TrueDepth' },
      { label: 'Battery', value: 'Up to 27 hours video playback' },
      { label: 'Connectivity', value: '5G, Wi-Fi 7, Bluetooth 5.3, USB-C' },
      { label: 'Durability', value: 'IP68 water & dust resistant, Titanium frame' },
      { label: 'Warranty', value: '1 Year (demo)' },
    ],
    images: DEFAULT_PRODUCT_IMAGES,
  };
}

export function buildSeed() {
  const pw = hashPassword('Demo@123');
  const users = [
    { id: 'u_demo', name: 'Rahim Uddin', email: 'demo@xshop.com', phone: '01712345678', passwordHash: pw, createdAt: agoIso(20), provider: 'password' },
    { id: 'u_nusrat', name: 'Nusrat Jahan', email: 'nusrat@example.com', phone: '01811223344', passwordHash: pw, createdAt: agoIso(14), provider: 'password' },
    { id: 'u_tanvir', name: 'Tanvir Ahmed', email: 'tanvir@example.com', phone: '01911556677', passwordHash: pw, createdAt: agoIso(9), provider: 'password' },
    { id: 'u_farhana', name: 'Farhana Akter', email: 'farhana@example.com', phone: '01611889900', passwordHash: pw, createdAt: agoIso(6), provider: 'password' },
    { id: 'u_sabbir', name: 'Sabbir Hossain', email: 'sabbir@example.com', phone: '01511334455', passwordHash: pw, createdAt: agoIso(3), provider: 'password' },
  ];
  const admins = [
    { id: 'a_owner', name: 'Store Owner', email: 'admin@xshop.com', passwordHash: hashPassword('Admin@123'), role: 'Owner' },
  ];

  const product = defaultProduct();
  const settings = defaultSettings();

  const db = {
    version: 1,
    users,
    admins,
    products: [product],
    orders: [],
    payments: [],
    paymentSettings: defaultPaymentSettings(),
    settings,
    counters: { order: 100000, payment: 5000 },
    auditLogs: [],
  };

  const addr = {
    u_demo: { division: 'Dhaka', address: 'House 12, Road 5, Dhanmondi, Dhaka 1205' },
    u_nusrat: { division: 'Chattogram', address: 'Flat 4B, GEC Circle, Chattogram' },
    u_tanvir: { division: 'Dhaka', address: '45/A Mirpur 10, Dhaka 1216' },
    u_farhana: { division: 'Khulna', address: 'Sonadanga R/A, Block C, Khulna' },
    u_sabbir: { division: 'Sylhet', address: 'Zindabazar, Sylhet Sadar' },
  };

  const seeds = [
    { u: 'u_nusrat', qty: 1, status: 'Delivered', pay: 'Approved', method: 'bkash', days: 6 },
    { u: 'u_tanvir', qty: 1, status: 'Delivered', pay: 'Approved', method: 'nagad', days: 5 },
    { u: 'u_farhana', qty: 2, status: 'Shipped', pay: 'Approved', method: 'usdt', days: 3 },
    { u: 'u_demo', qty: 1, status: 'Confirmed', pay: 'Approved', method: 'rocket', days: 2 },
    { u: 'u_sabbir', qty: 1, status: 'Pending', pay: 'Pending', method: 'bkash', days: 1 },
    { u: 'u_tanvir', qty: 1, status: 'Cancelled', pay: 'Rejected', method: 'upay', days: 1, hours: 6 },
    { u: 'u_nusrat', qty: 1, status: 'Pending', pay: 'Pending', method: 'binance', days: 0, hours: 3 },
  ];

  seeds.forEach((s, i) => {
    const user = users.find((u) => u.id === s.u);
    const created = agoIso(s.days, s.hours || 0);
    const { order, payment } = assembleOrder(db, {
      user,
      customer: { name: user.name, phone: user.phone, email: user.email, ...addr[s.u] },
      qty: s.qty,
      method: s.method,
      payerNumber: user.phone,
      txnId: 'DEMO' + (7000 + i * 37) + 'TX',
      screenshot: i % 2 === 0 ? receiptArt(methodById(s.method).name + ' receipt') : '',
      createdAt: created,
    });
    order.status = s.status;
    order.history = [{ status: 'Pending', at: created }];
    if (s.status !== 'Pending') order.history.push({ status: s.status, at: agoIso(Math.max(s.days - 0.2, 0)) });
    payment.status = s.pay;
    if (s.pay !== 'Pending') {
      payment.reviewedAt = agoIso(Math.max(s.days - 0.1, 0));
      payment.reviewedBy = 'Store Owner';
      payment.note = s.pay === 'Rejected' ? 'Transaction ID could not be matched (demo).' : 'Verified (demo).';
    }
    product.stock = Math.max(0, product.stock - (s.status === 'Cancelled' ? 0 : s.qty));
  });

  return db;
}

// ---------------------------------------------------------------------
// storage
// ---------------------------------------------------------------------
let memoryDB = null; // used when localStorage is unavailable (SSR / private mode)

export function getDB() {
  if (!isBrowser()) {
    if (!memoryDB) memoryDB = buildSeed();
    return memoryDB;
  }
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1) return parsed;
    }
  } catch (e) {
    // fall through and re-seed
  }
  const fresh = buildSeed();
  writeDB(fresh, false);
  return fresh;
}

function writeDB(db, notify = true) {
  if (!isBrowser()) {
    memoryDB = db;
    return;
  }
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (e) {
    throw new Error('Browser storage is full. Try a smaller image or reset demo data in Admin > General Settings.');
  }
  if (notify) window.dispatchEvent(new Event(DB_EVENT));
}

export function saveDB(db) {
  writeDB(db, true);
}

export function resetDemoData() {
  if (isBrowser()) {
    [SESSION_KEY, ADMIN_SESSION_KEY, PENDING_KEY, RESET_KEY, CHECKOUT_KEY].forEach((k) => window.localStorage.removeItem(k));
  }
  writeDB(buildSeed(), true);
}

function readJSON(key) {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function writeJSON(key, value) {
  if (!isBrowser()) return;
  if (value === null || value === undefined) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(DB_EVENT));
}

// ---------------------------------------------------------------------
// customer auth
// ---------------------------------------------------------------------
export function findUserByIdentifier(db, identifier) {
  const id = normalizeIdentifier(identifier);
  if (!id) return null;
  return db.users.find((u) => (id.includes('@') ? (u.email || '').toLowerCase() === id : normalizePhone(u.phone) === id)) || null;
}

export function getSessionUser() {
  const s = readJSON(SESSION_KEY);
  if (!s) return null;
  const db = getDB();
  return db.users.find((u) => u.id === s.userId) || null;
}

export function logoutUser() {
  writeJSON(SESSION_KEY, null);
}

export function loginUser(identifier, password) {
  const db = getDB();
  const user = findUserByIdentifier(db, identifier);
  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error('Incorrect email/mobile number or password.');
  }
  writeJSON(SESSION_KEY, { userId: user.id, at: nowIso() });
  return user;
}

export function loginWithGoogleDemo() {
  // Visual/demo-only. A real build would use Google OAuth (see README).
  const db = getDB();
  let user = db.users.find((u) => u.email === 'google.demo@xshop.com');
  if (!user) {
    user = {
      id: genId('u'),
      name: 'Google Demo User',
      email: 'google.demo@xshop.com',
      phone: '',
      passwordHash: hashPassword(genId('g')),
      createdAt: nowIso(),
      provider: 'google-demo',
    };
    db.users.push(user);
    saveDB(db);
  }
  writeJSON(SESSION_KEY, { userId: user.id, at: nowIso() });
  return user;
}

// --- sign-up with simulated OTP ---
export function startSignup({ name, identifier, password }) {
  const db = getDB();
  const id = normalizeIdentifier(identifier);
  if (findUserByIdentifier(db, id)) {
    throw new Error('An account with this ' + (identifierKind(id) === 'email' ? 'email' : 'mobile number') + ' already exists. Please log in.');
  }
  const pending = {
    name: String(name).trim(),
    identifier: id,
    passwordHash: hashPassword(password),
    otp: genOtp(),
    otpCreatedAt: Date.now(),
    attempts: 0,
  };
  writeJSON(PENDING_KEY, pending);
  return pending;
}

export function getPendingSignup() {
  return readJSON(PENDING_KEY);
}

export function cancelSignup() {
  writeJSON(PENDING_KEY, null);
}

export function resendSignupOtp() {
  const p = readJSON(PENDING_KEY);
  if (!p) throw new Error('Your sign-up session expired. Please start again.');
  p.otp = genOtp();
  p.otpCreatedAt = Date.now();
  p.attempts = 0;
  writeJSON(PENDING_KEY, p);
  return p;
}

export function verifySignupOtp(code) {
  const p = readJSON(PENDING_KEY);
  if (!p) throw new Error('Your sign-up session expired. Please start again.');
  const db = getDB();
  const validMs = (db.settings.otpValidMinutes || 5) * 60000;
  if (Date.now() - p.otpCreatedAt > validMs) throw new Error('This code has expired. Please request a new one.');
  if (p.attempts >= 5) throw new Error('Too many wrong attempts. Please request a new code.');
  if (String(code) !== p.otp) {
    p.attempts += 1;
    writeJSON(PENDING_KEY, p);
    throw new Error('Incorrect verification code. Please check and try again.');
  }
  if (findUserByIdentifier(db, p.identifier)) {
    writeJSON(PENDING_KEY, null);
    throw new Error('This account already exists. Please log in.');
  }
  const isMail = identifierKind(p.identifier) === 'email';
  const user = {
    id: genId('u'),
    name: p.name,
    email: isMail ? p.identifier : '',
    phone: isMail ? '' : p.identifier,
    passwordHash: p.passwordHash,
    createdAt: nowIso(),
    provider: 'password',
  };
  db.users.push(user);
  saveDB(db);
  writeJSON(PENDING_KEY, null);
  return user;
}

// --- forgot password (simulated OTP) ---
export function startPasswordReset(identifier) {
  const db = getDB();
  const user = findUserByIdentifier(db, identifier);
  if (!user) throw new Error('No account found with this email / mobile number.');
  const pending = { userId: user.id, identifier: normalizeIdentifier(identifier), otp: genOtp(), otpCreatedAt: Date.now(), verified: false };
  writeJSON(RESET_KEY, pending);
  return pending;
}

export function getPendingReset() {
  return readJSON(RESET_KEY);
}

export function verifyResetOtp(code) {
  const p = readJSON(RESET_KEY);
  if (!p) throw new Error('Session expired. Please start again.');
  const db = getDB();
  if (Date.now() - p.otpCreatedAt > (db.settings.otpValidMinutes || 5) * 60000) throw new Error('This code has expired. Please request a new one.');
  if (String(code) !== p.otp) throw new Error('Incorrect verification code.');
  p.verified = true;
  writeJSON(RESET_KEY, p);
  return p;
}

export function completePasswordReset(newPassword) {
  const p = readJSON(RESET_KEY);
  if (!p || !p.verified) throw new Error('Please verify the code first.');
  const db = getDB();
  const user = db.users.find((u) => u.id === p.userId);
  if (!user) throw new Error('Account not found.');
  user.passwordHash = hashPassword(newPassword);
  saveDB(db);
  writeJSON(RESET_KEY, null);
}

export function cancelReset() {
  writeJSON(RESET_KEY, null);
}

// ---------------------------------------------------------------------
// admin auth (separate session + separate role table)
// ---------------------------------------------------------------------
export function adminLogin(email, password) {
  const db = getDB();
  const admin = db.admins.find((a) => a.email.toLowerCase() === String(email).trim().toLowerCase());
  if (!admin || admin.passwordHash !== hashPassword(password)) throw new Error('Invalid admin email or password.');
  writeJSON(ADMIN_SESSION_KEY, { adminId: admin.id, at: nowIso() });
  addAudit(db, admin.name, 'Admin login', admin.email);
  saveDB(db);
  return admin;
}

export function getAdminSession() {
  const s = readJSON(ADMIN_SESSION_KEY);
  if (!s) return null;
  return getDB().admins.find((a) => a.id === s.adminId) || null;
}

export function adminLogout() {
  writeJSON(ADMIN_SESSION_KEY, null);
}

function addAudit(db, actor, action, target) {
  db.auditLogs.unshift({ id: genId('log'), actor, action, target, at: nowIso() });
  db.auditLogs = db.auditLogs.slice(0, 200);
}

// ---------------------------------------------------------------------
// product + pricing helpers
// ---------------------------------------------------------------------
export function getMainProduct(db) {
  return db.products[0] || null;
}

export function discountPercent(product) {
  if (!product || !product.originalPrice || product.originalPrice <= product.price) return 0;
  return Math.round((1 - product.price / product.originalPrice) * 100);
}

export function deliveryCharge(db, division) {
  return division === 'Dhaka' ? Number(db.settings.deliveryInsideDhaka) || 0 : Number(db.settings.deliveryOutsideDhaka) || 0;
}

export function usdtAmount(db, bdt) {
  const rate = Number(db.settings.usdtRate) || 122;
  return Math.round((bdt / rate) * 100) / 100;
}

// ---------------------------------------------------------------------
// checkout draft (kept in localStorage so a refresh doesn't lose it)
// ---------------------------------------------------------------------
export function saveCheckoutDraft(draft) {
  writeJSON(CHECKOUT_KEY, draft);
}
export function getCheckoutDraft() {
  return readJSON(CHECKOUT_KEY);
}
export function clearCheckoutDraft() {
  writeJSON(CHECKOUT_KEY, null);
}

// ---------------------------------------------------------------------
// orders & payments
// ---------------------------------------------------------------------
function assembleOrder(db, { user, customer, qty, method, payerNumber, txnId, screenshot, createdAt }) {
  const product = getMainProduct(db);
  const at = createdAt || nowIso();
  db.counters.order += 1;
  db.counters.payment += 1;
  const subtotal = product.price * qty;
  const delivery = deliveryCharge(db, customer.division);
  const orderId = 'XS-' + db.counters.order;
  const payId = 'PAY-' + db.counters.payment;
  const order = {
    id: orderId,
    userId: user.id,
    customer: { ...customer },
    product: { id: product.id, name: product.name, price: product.price },
    qty,
    subtotal,
    delivery,
    total: subtotal + delivery,
    paymentId: payId,
    status: 'Pending',
    history: [{ status: 'Pending', at }],
    createdAt: at,
  };
  const payment = {
    id: payId,
    orderId,
    userId: user.id,
    method,
    amount: order.total,
    payerNumber: payerNumber || '',
    txnId: txnId || '',
    screenshot: screenshot || '',
    status: 'Pending',
    note: '',
    createdAt: at,
    reviewedAt: null,
    reviewedBy: null,
  };
  db.orders.unshift(order);
  db.payments.unshift(payment);
  return { order, payment };
}

export function createOrder({ customer, qty, method, payerNumber, txnId, screenshot }) {
  const user = getSessionUser();
  if (!user) throw new Error('Please log in to place an order.');
  const db = getDB();
  const product = getMainProduct(db);
  if (!product || !product.available) throw new Error('Sorry, this product is currently unavailable.');
  if (qty < 1) throw new Error('Quantity must be at least 1.');
  if (qty > product.stock) throw new Error('Only ' + product.stock + ' unit(s) left in stock.');
  const cfg = db.paymentSettings[method];
  if (!cfg || !cfg.enabled) throw new Error('This payment method is currently unavailable.');
  if (!String(txnId || '').trim()) throw new Error('Transaction ID is required.');
  const { order, payment } = assembleOrder(db, { user, customer, qty, method, payerNumber, txnId: String(txnId).trim(), screenshot });
  product.stock -= qty;
  addAudit(db, user.name, 'Order placed', order.id);
  saveDB(db);
  return { order, payment };
}

export function resubmitPayment(orderId, { method, payerNumber, txnId, screenshot }) {
  const user = getSessionUser();
  if (!user) throw new Error('Please log in.');
  const db = getDB();
  const order = db.orders.find((o) => o.id === orderId && o.userId === user.id);
  if (!order) throw new Error('Order not found.');
  const payment = db.payments.find((p) => p.id === order.paymentId);
  if (!payment || payment.status !== 'Rejected') throw new Error('Payment cannot be resubmitted.');
  if (!String(txnId || '').trim()) throw new Error('Transaction ID is required.');
  payment.method = method || payment.method;
  payment.payerNumber = payerNumber || payment.payerNumber;
  payment.txnId = String(txnId).trim();
  if (screenshot) payment.screenshot = screenshot;
  payment.status = 'Pending';
  payment.note = '';
  payment.reviewedAt = null;
  payment.reviewedBy = null;
  payment.createdAt = nowIso();
  saveDB(db);
  return payment;
}

export function updateOrderStatus(orderId, status, actor = 'Admin') {
  if (!ORDER_STATUSES.includes(status)) throw new Error('Invalid status.');
  const db = getDB();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found.');
  if (order.status === status) return order;
  const product = db.products.find((p) => p.id === order.product.id);
  if (status === 'Cancelled' && order.status !== 'Cancelled' && product) product.stock += order.qty;
  if (order.status === 'Cancelled' && status !== 'Cancelled' && product) product.stock = Math.max(0, product.stock - order.qty);
  order.status = status;
  order.history.push({ status, at: nowIso() });
  addAudit(db, actor, 'Order status -> ' + status, order.id);
  saveDB(db);
  return order;
}

export function reviewPayment(paymentId, decision, note = '', actor = 'Admin') {
  if (!['Approved', 'Rejected'].includes(decision)) throw new Error('Invalid decision.');
  const db = getDB();
  const payment = db.payments.find((p) => p.id === paymentId);
  if (!payment) throw new Error('Payment not found.');
  payment.status = decision;
  payment.note = note;
  payment.reviewedAt = nowIso();
  payment.reviewedBy = actor;
  const order = db.orders.find((o) => o.id === payment.orderId);
  if (order && decision === 'Approved' && order.status === 'Pending') {
    order.status = 'Confirmed';
    order.history.push({ status: 'Confirmed', at: nowIso() });
  }
  addAudit(db, actor, 'Payment ' + decision.toLowerCase(), payment.id + ' / ' + payment.orderId);
  saveDB(db);
  return payment;
}

export function saveProduct(patch, actor = 'Admin') {
  const db = getDB();
  const idx = db.products.findIndex((p) => p.id === patch.id);
  if (idx < 0) throw new Error('Product not found.');
  db.products[idx] = { ...db.products[idx], ...patch };
  addAudit(db, actor, 'Product updated', patch.id);
  saveDB(db);
  return db.products[idx];
}

export function savePaymentSettings(settings, actor = 'Admin') {
  const db = getDB();
  db.paymentSettings = settings;
  addAudit(db, actor, 'Payment settings updated', 'paymentSettings');
  saveDB(db);
}

export function saveGeneralSettings(settings, actor = 'Admin') {
  const db = getDB();
  db.settings = { ...db.settings, ...settings };
  addAudit(db, actor, 'General settings updated', 'settings');
  saveDB(db);
}

// ---------------------------------------------------------------------
// reads / statistics
// ---------------------------------------------------------------------
export function ordersForUser(db, userId) {
  return db.orders.filter((o) => o.userId === userId);
}

export function productImage(db, order) {
  const p = db.products.find((x) => x.id === (order.product && order.product.id)) || getMainProduct(db);
  return (p && p.images && p.images[0]) || '';
}

export function paymentForOrder(db, order) {
  return db.payments.find((p) => p.id === order.paymentId) || null;
}

export function countsRevenue(db, order) {
  const p = paymentForOrder(db, order);
  return !!p && p.status === 'Approved' && order.status !== 'Cancelled';
}

function dayKey(d) {
  const x = new Date(d);
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
}

export function computeStats(db) {
  const statusCounts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
  db.orders.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });
  const revenueOrders = db.orders.filter((o) => countsRevenue(db, o));
  const totalRevenue = revenueOrders.reduce((s, o) => s + o.total, 0);
  const pendingPayments = db.payments.filter((p) => p.status === 'Pending').length;

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * DAY);
    days.push({ key: dayKey(d), label: d.toLocaleDateString('en-GB', { weekday: 'short' }), date: d, revenue: 0, orders: 0 });
  }
  db.orders.forEach((o) => {
    const k = dayKey(o.createdAt);
    const slot = days.find((d) => d.key === k);
    if (slot) {
      slot.orders += 1;
      if (countsRevenue(db, o)) slot.revenue += o.total;
    }
  });

  return {
    totalOrders: db.orders.length,
    totalRevenue,
    totalUsers: db.users.length,
    pendingOrders: statusCounts.Pending,
    pendingPayments,
    statusCounts,
    days,
    unitsSold: revenueOrders.reduce((s, o) => s + o.qty, 0),
  };
}

// ---------------------------------------------------------------------
// image helper (browser only): shrink uploads so localStorage stays small
// ---------------------------------------------------------------------
export function fileToDataUrl(file, maxSize = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    if (!/^image\//.test(file.type)) return reject(new Error('Please choose an image file (JPG, PNG, WebP).'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('Image is too large (max 8 MB).'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('This image could not be loaded.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
