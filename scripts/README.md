# Bayt Al Rawdah — Supabase + Google + Razorpay setup and test guide

This repository keeps Prisma and the existing email/password (and visual OTP) login. Supabase now provides Postgres, RLS, and Google OAuth. Razorpay handles online payments. The browser never receives the Supabase `service_role` key or the Razorpay key secret.

---

## 1. URLs / keys / settings checklist

### Supabase — get these in `Project Settings > API`
- [ ] `Project URL` → `NEXT_PUBLIC_SUPABASE_URL` (client) and `SUPABASE_URL` (backend)
- [ ] `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY` (client only)
- [ ] `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (backend only)

### Supabase — get these in `Project Settings > Database`
- [ ] Database password
- [ ] Connection string / URI, **port 6543** (pooler) → backend `DATABASE_URL`
  - Must include `?pgbouncer=true&connection_limit=1&sslmode=require`
- [ ] Connection string / URI, **port 5432** (direct) → backend `DIRECT_URL`
  - Must include `?sslmode=require`; Prisma Migrate uses this
- [ ] Run `backend/prisma/supabase/schema.sql` and `backend/prisma/supabase/rls.sql` in Supabase SQL Editor

### Google OAuth
- [ ] Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web application)
- [ ] Authorized redirect URI: `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
- [ ] Supabase → Authentication → Providers → Google: enable, paste Client ID and Client Secret
- [ ] Supabase → Authentication → URL Configuration:
  - Site URL: `http://localhost:3000` locally, production domain in production
  - Redirect URLs must include `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`

### Razorpay
- [ ] Razorpay Dashboard → toggle **Test Mode**
- [ ] Settings → API Keys → generate/copy Test Key ID → backend `RAZORPAY_KEY_ID`
- [ ] Settings → API Keys → Test Key Secret → backend `RAZORPAY_KEY_SECRET`
- [ ] Settings → Webhooks → Add webhook
  - URL: `https://<public-host>/api/payments/webhook` (use ngrok locally)
  - Webhook secret → backend `RAZORPAY_WEBHOOK_SECRET`
  - Events: `payment.captured`, `payment.failed`
- [ ] The public key ID is returned by `POST /api/payments/create-order`; the secret is never sent to the browser

### App
- [ ] Keep the existing `JWT_SECRET` value so current app JWTs/users are not disrupted
- [ ] Backend `CORS_ORIGIN` and/or `FRONTEND_URL` must include `http://localhost:3000`
- [ ] Client `NEXT_PUBLIC_API_URL=http://localhost:5000/api`
- [ ] `backend/.env`, `client/.env*`, and `scripts/.env` are gitignored

---

## 2. First-time database setup (empty Supabase project)

```powershell
cd backend
npm install
Copy-Item .env.example .env   # then fill every placeholder
npm run prisma:generate
npm run prisma:migrate:deploy # uses DIRECT_URL (port 5432)
```

Then open Supabase SQL Editor and run, in order:

1. `backend/prisma/supabase/schema.sql` — only needed if you did not use `prisma migrate deploy`
2. `backend/prisma/supabase/rls.sql` — always run this

For a brand-new database, step 1 can be skipped because `prisma migrate deploy` already creates the tables. RLS is not created by Prisma, so step 2 is required.

---

## 3. Copying an existing PostgreSQL database into Supabase

The copy script only runs `SELECT` on the old database and uses `INSERT ... ON CONFLICT DO NOTHING` on Supabase. It does not delete or modify old data and is safe to re-run.

```powershell
cd scripts
npm install
Copy-Item .env.example .env   # fill SOURCE_DATABASE_URL and TARGET_DATABASE_URL
npm run migrate
```

`TARGET_DATABASE_URL` must be the Supabase **direct** connection (port 5432). Create the target schema first with `npm run prisma:migrate:deploy` in `backend/` (or `schema.sql`). The script copies only columns that exist in both databases; the new auth/payment columns keep their defaults.

If you instead restored an old `pg_dump` into Supabase and Prisma reports that the initial migration is missing, mark it as already applied from `backend/`:

```powershell
npm run prisma:baseline
npm run prisma:migrate:deploy
```

Seeding a fresh demo database is destructive by design (it clears tables):

```powershell
cd backend
npm run prisma:seed
```

---

## 4. Exact local test steps

### Start the app

```powershell
# terminal 1
cd backend
npm run dev

# terminal 2
cd client
npm run dev
```

Visit `http://localhost:3000`.

### Existing OTP / password login
- The OTP UI was left exactly as it was. In the original app, submitting in OTP mode shows `Please use Password verification for secure sign in.`; use the **Password** tab for the real backend login.
- Sign in with an existing email/password and confirm `/account` loads and protected APIs work.
- Sign out and confirm the app `token` in `localStorage` is removed.

### Google login
1. Complete every Google/Supabase setting in section 1.
2. Click **Continue with Google** on `/login`.
3. Choose a Google account. Supabase redirects to `http://localhost:3000/auth/callback?code=...`.
4. `/auth/callback` exchanges the PKCE code, calls `POST /api/auth/google` with the Supabase access token, stores the same app JWT, and redirects to `/account`.
5. Sign out: both the app JWT and the Supabase session are cleared.
6. To test account merging, sign in once with password using email `you@gmail.com`, then sign in with Google using the same Gmail address. The existing user keeps its password and its orders/cart.

### Razorpay test mode
1. Add a product to the cart, go to `/checkout`, choose UPI/Card/Netbanking, and click **Pay**.
2. The server calculates the amount from the real cart and calls Razorpay. The browser only sees the returned order id, amount, currency, and public key id.
3. Test card: `4111 1111 1111 1111`, any future expiry (e.g. `12/30`), CVV `123`, any name. If a 3DS prompt appears, use any test OTP.
4. Test UPI IDs: `success@razorpay` for success, `failure@razorpay` for failure.
5. Success should show `/payment-success`, create a `PAID` order with `paymentStatus = PAID`, clear the cart, and save a `Payment` row with status `PAID`.
6. Closing the Razorpay modal should show `/payment-failure?reason=closed`; no order should be created.
7. Tampering with the signature in a direct `POST /api/payments/verify` must return HTTP 400.
8. For webhook testing, expose the backend with `ngrok http 5000`, set the Razorpay webhook URL to `https://<ngrok-host>/api/payments/webhook`, and use the same webhook secret as `RAZORPAY_WEBHOOK_SECRET`. Razorpay Dashboard → Webhooks → Logs should show HTTP 200. Replaying the same event id returns `{ "received": true, "duplicate": true }`.

### Build / validation checks already run
```powershell
cd backend
npx prisma validate
npx prisma generate
npm run build

cd ../client
npm run lint
npm run build
```

---

## 5. Notes / limits

- Live end-to-end Google and Razorpay transactions need real Supabase/Google/Razorpay credentials and a publicly reachable webhook URL; this repository ships placeholders only.
- RLS is enabled on every app table. Only `categories` and `products` have anon/authenticated read policies. All private tables are accessed through the Express API using the Supabase `postgres` role and service role, never directly from the browser.
- The old `PaymentStatus` enum (`PENDING`, ...) used by orders is unchanged. Razorpay uses the separate `PaymentGatewayStatus` enum (`CREATED`, `PAID`, `FAILED`, `REFUNDED`).

---

## 6. Google callback: “Missing authorization code”

The callback now accepts both Supabase formats:
- PKCE: `http://localhost:3000/auth/callback?code=...`
- Implicit: `http://localhost:3000/auth/callback#access_token=...`

The browser client forces `flowType: "pkce"`, so new sign-ins should return `?code=...`.

If the error still appears, check the address bar after Google redirects:
- If there is no `code` or `access_token`, your Supabase redirect URL is wrong. Add exactly `http://localhost:3000/auth/callback` under Supabase → Authentication → URL Configuration → Redirect URLs.
- If the URL contains `#access_token=...`, the new fallback handles it; restart the client dev server after rebuilding.
- Remove old `supabase.auth.*` keys and the app `token` from browser localStorage before retrying.
- Restart both backend and client after changing `.env` files.
