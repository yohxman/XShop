# XShop - Complete E-commerce DEMO (Customer Website + Admin Panel)

**Shop Smart, Live Better.** A single-product store built with Next.js 14, React 18 and Tailwind CSS.
The customer website lives at `/` and the Admin Panel at `/admin` - **one project, one codebase**.

> ## ⚠️ Demo only - not production-secure
> All data (users, orders, payments, sessions) is stored in the browser's **localStorage**.
> Passwords are only lightly hashed on the client, sessions are plain localStorage values, and
> "admin protection" is a client-side check. Anyone with DevTools can read or edit everything.
> OTPs are generated in the browser and shown on screen. **Never deploy this approach to production.**
> Real security needs server-side auth, database Row Level Security, secret keys kept on the server,
> rate limiting and audit logs (see "Add later" below).

## 1. Install & run

Requirements: **Node.js 18.17+** and npm. No API keys, no paid services, no `.env` needed.

```bash
cd xshop
npm install
npm run dev
```

Open http://localhost:3000 (customer site) and http://localhost:3000/admin (admin).

Production build check: `npm run build && npm start`.

## 2. Demo accounts

| Role | Login | Password |
|---|---|---|
| Customer (seeded) | `demo@xshop.com` or `01712345678` | `Demo@123` |
| Admin | `admin@xshop.com` (at `/admin/login`) | `Admin@123` |

Four more seeded customers exist (e.g. `nusrat@example.com`, same password `Demo@123`) with sample orders.
Customer and admin sessions are completely separate - a customer account cannot open `/admin`.

## 3. Demo OTP

No SMS or email is ever sent. After you press **Sign Up / Get Code**, the verification screen shows
the 6-digit code in a yellow "Demo mode" box (with an **Auto-fill code** link). Resend generates a new
code after the countdown (default 60 s). Codes expire after 5 minutes, and 5 wrong attempts lock the code.
Forgot Password uses the same simulated flow.

## 4. Testing guide

1. **Register** - `/signup` → fill name, email *or* mobile, password (8+ chars, letters+numbers), confirm, tick terms → *Sign Up*. Try wrong input to see validation.
2. **OTP** - enter a wrong code (error + shake), then the shown code → redirected to **Login**. Try *Resend Code* after the timer.
3. **Login / logout** - log in with the new account; use the avatar menu → Logout. Try a wrong password. *Continue with Google* is a visual demo login.
4. **Forgot password** - `/forgot-password` → identifier → shown code → new password → log in.
5. **Product page** - gallery arrows/thumbnails, price ৳89,999 / ৳120,000, -25% badge, details, *Order Now* (asks to log in first if needed).
6. **Checkout** - leave fields empty to see validation; pick *Dhaka* (৳80 delivery) vs another division (৳130); change quantity; totals update; you must pick a payment method.
7. **Payment** - see method instructions + placeholder number (copy button); enter your number and a Transaction ID (any 6+ chars, e.g. `DEMO123456`); optional screenshot; *Submit Payment*.
8. **Success** - animated check, Order ID, payment status **Pending**.
9. **My Orders** - expand your order: progress tracker, payment, history. You only ever see your own orders (log in as another customer to confirm).
10. **Admin** - `/admin` → login. Dashboard cards/chart/status bars include your new order. Open **Orders** → search/filter → open order → change status.
11. **Payments** - open the pending payment → *Approve* (order becomes Confirmed, revenue increases) or *Reject* (customer sees the reason and can re-submit from My Orders).
12. **Products** - edit name, price, original price, discount, description, details, images (upload or URL, reorder), availability, stock → *Save*; refresh the storefront to see changes. Setting unavailable disables ordering.
13. **Customers** - search, open details, view order history, open an order.
14. **Payment Settings** - edit instructions/placeholder numbers per method, enable/disable a method (disabled methods disappear from checkout).
15. **General Settings** - delivery charges, USDT demo rate, OTP timing, audit log, **Reset demo data**.
16. **Persistence** - refresh anywhere: data remains. Another browser/profile starts with fresh seed data.

Dashboard rules: *Revenue* = orders whose payment is **Approved** and that are not Cancelled. Cancelling an order returns its units to stock.

## 5. Folder structure

```
xshop/
├─ app/
│  ├─ layout.js, globals.css        root layout, Tailwind layers
│  ├─ page.js                       product (home) page
│  ├─ signup/  verify/  login/  forgot-password/
│  ├─ checkout/  payment/  success/  orders/
│  └─ admin/
│     ├─ layout.js                  admin shell + route guard
│     ├─ login/  page.js (dashboard)
│     ├─ orders/  products/  customers/
│     └─ payments/  payment-settings/  settings/
├─ components/
│  ├─ AuthShell, SiteHeader, SiteFooter, SiteShell, Logo, Icon, Toast, OtpInput, OrderParts, ui
│  └─ admin/ AdminShell.js, parts.js (modals, chart, stat cards)
├─ lib/
│  ├─ db.js          ALL data/business logic (the future API boundary)
│  ├─ hooks.js       useDB / useCustomer / useAdmin / useCountdown
│  ├─ productArt.js  original generated product illustrations
│  └─ utils.js
├─ tailwind.config.js, postcss.config.js, next.config.js, jsconfig.json, package.json
```

Architecture note: every page talks to `lib/db.js` functions (`createOrder`, `reviewPayment`,
`loginUser`, ...). To go live, re-implement those functions against a real backend and keep the UI.

## 6. Notes on content

* Product images are **original generated illustrations**, not official photos. Replace them in Admin → Products.
* iPhone 16 Pro name/price are temporary demo data, editable in the admin.
* Payment numbers/addresses are placeholders. Nothing moves real money.

## 7. Services you can add later (matches the blueprint PDF)

| Need | Service |
|---|---|
| Database, Auth, Storage, RLS | Supabase (tables: profiles, products, orders, payments, admin_roles, audit_logs) |
| Real OTP / password reset | Email provider (Resend, SES, SMTP) and SMS provider (e.g. Twilio or a local BD gateway) |
| Google login | Google Cloud Console OAuth client + Supabase Auth |
| Private payment screenshots | Supabase Storage private bucket with access policies |
| Hosting / deploy | GitHub + Netlify (or Vercel) |
| Custom domain | Any domain registrar |
| Real payments | bKash/Nagad/Rocket/Upay merchant APIs; Binance Pay / on-chain USDT verification (check Bangladeshi law and provider terms first) |
| Hardening | Server-side authorization, rate limiting, HTTPS, input validation, monitoring, backups, multi-admin roles |
| Multi-product | `db.products` is already an array and the admin Products page is list-ready |
