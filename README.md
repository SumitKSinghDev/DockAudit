# DockAudit — 3PL & Parcel Invoice Audit SaaS

Flat-rate 3PL fulfillment and parcel carrier invoice auditing for Shopify, DTC, and e-commerce brands. Catch silent billing leaks before 15–30 day dispute windows expire—and keep 100% of every credit recovered.

## Core Capabilities

- **6 Deterministic Audit Rules** (`src/lib/audit-engine.ts`):
  1. **Contract Rate Creep** (Pick, Additional Pick, Pack, Storage, Receiving vs MSA)
  2. **Dimensional (DIM) Weight Overcharges** (`(L × W × H) ÷ contractedDivisor` vs billed weight)
  3. **Phantom / Uncontracted Fees** (WMS Tech Fees, Portal Fees, Account Management, Misc Labor)
  4. **Duplicate Line-Item Billing** (Double-scanned base picks or identical tracking charges)
  5. **Surcharge Cap Breaches** (Fuel %, Residential, Delivery Area Surcharge caps)
  6. **Late Delivery GSR Refunds** (100% money-back guarantee claims on late Express/Air shipments)
- **Smart CSV Column Mapper** (`src/lib/csv-mapper.ts`): Maps arbitrary 3PL/UPS/FedEx CSV headers automatically.
- **1-Click Dispute Claim Package** (`src/lib/dispute-generator.ts`): Generates formal contract-cited dispute emails, line-item CSV evidence exports, and printable executive audit PDFs.
- **Built-In PLG / SEO Lead Magnets**:
  - `/` — Landing page with interactive Leakage ROI Calculator & Contingency vs Flat-Fee comparison
  - `/tools/dim-weight-calculator` — Interactive DIM Weight & Divisor Leakage Calculator
  - `/tools/dispute-letter-generator` — Free 3PL/Carrier Dispute Email Generator
  - `/guides/*` — SEO playbooks + `sitemap.xml` + `robots.txt`
- **Stripe Subscription Checkout** (`/pricing` + `/api/checkout`) & Lead Capture API (`/api/leads`).

## Local Development

```bash
npm install
npm run test
npm run dev
```

Open `http://localhost:3000`.

## 1-Click Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Add environment variables from `.env.example`:
   - `NEXT_PUBLIC_APP_URL=https://your-domain.com`
   - **For India founders (recommended):** `DODO_PAYMENTS_API_KEY`, `DODO_PRODUCT_GROWTH`, `DODO_PRODUCT_SCALE`
   - **Or Stripe:** `STRIPE_SECRET_KEY=sk_live_...`
   - `LEAD_WEBHOOK_URL=https://hooks.slack.com/...` (optional)
4. Deploy!
