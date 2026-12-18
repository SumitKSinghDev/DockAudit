# DockAudit 90-Day Revenue & Go-To-Market Playbook

**Target:** $3,000–$10,000 MRR within 90 days  
**Pricing:** $79/mo (Growth Brand) & $199/mo (Scale / Agency) — **0% contingency cut**  
**Math to $5,000 MRR:**
- 40 Growth customers ($79/mo) = $3,160 MRR
- 10 Scale / Agency customers ($199/mo) = $1,990 MRR
- **Total = $5,150 MRR** (or ~18 customers/month across 90 days)

---

## Why This Product Converts Fast (Behavioral Economics)

1. **Quantified Loss Aversion:** Showing a brand owner *"You overpaid $1,420 on last month's 3PL invoice and 6 days remain on your 30-day dispute window"* creates immediate urgency. A $79/mo subscription feels negligible compared to a $1,420 credit check.
2. **Undercuts Legacy Incumbents:** Parcel recovery agencies charge **25%–35% of refunds forever**; enterprise FAP suites cost **$500–$2,500/mo** with 6-week EDI setup. DockAudit charges **$79/mo flat** and works from a CSV in **10 seconds**.
3. **Zero OAuth Friction:** Prospects do not need to hand over carrier logins to see value—they upload a CSV or test our sample invoice first.

---

## Phase 1: Days 1–14 — Deploy, Stripe, & "Free Concierge Audit" Seeding

### Checklist (Day 1–2)
- [ ] Push repo to GitHub and deploy on Vercel.
- [ ] Connect custom domain (e.g., `dockaudit.com` or `usedockaudit.com`) and set `NEXT_PUBLIC_APP_URL`.
- [ ] Add live `STRIPE_SECRET_KEY` in Vercel Environment Variables.
- [ ] Point `LEAD_WEBHOOK_URL` to a Slack channel or email notification via Zapier/Make/n8n so every calculator lead pings you instantly.

### High-Converting Cold Outreach ("Free Manual Audit" Wedge — Days 3–14)
**Target ICP:** Shopify Plus / DTC brands ($500K–$10M revenue) complaining about ShipBob, ShipMonk, or 3PL billing, plus boutique e-commerce bookkeepers/fractional CFOs.  
**Where to find 200 prospects/week:**
- Apollo / LinkedIn Sales Navigator: Title = `Head of Operations`, `Supply Chain Manager`, `Founder`, `Fractional CFO` + Industry = `Apparel`, `Cosmetics`, `Supplements`, `Consumer Goods` + Tech = `Shopify`.
- Shopify store directories (StoreLeads / BuiltWith) filtering for brands using 3PLs.

#### Cold Email #1 (Short, Loss-Aversion Hook)
> **Subject:** quick question on your {3PL_Name} invoices  
>  
> Hi {First_Name},  
>  
> Most Shopify brands doing $1M+ lose 4%–8% of their fulfillment spend to silent 3PL billing errors (pick-rate creep, 139 vs 166 DIM divisor mismatches, and uncontracted "tech/admin" fees)—and most 3PLs cut off disputes after 30 days.  
>  
> If you send me one recent CSV invoice (redact customer names if you'd like) and your pick/pack/DIM rates, I'll run it through DockAudit and send back a line-by-line credit sheet + ready-to-send dispute email for free.  
>  
> Worth a 2-minute check on last month's bill?  
>  
> — {Your_Name}  
> dockaudit.com

#### Cold Email #2 (3 days later — The "Contingency Fee" Angle)
> **Subject:** Re: quick question on your {3PL_Name} invoices  
>  
> Hey {First_Name} — one quick note: if you already use a parcel auditor taking 25%–35% of your refunds, you're likely giving up $500–$1,500/mo in margin.  
>  
> You can test our sample 3PL audit live in 10 seconds here (no signup): `https://your-domain.com/app?sample=1`  
>  
> Happy to run one of your real CSVs if helpful.

---

## Phase 2: Days 15–45 — Community Extraction & Agency Multiplier

### 1. Value-First Community Playbook (Reddit, Indie Hackers, X, Shopify Forums)
Target communities: `r/shopify`, `r/ecommerce`, `r/3PL`, `r/logistics`, `r/FulfillmentByAmazon`.  
**Rule:** Never spam links blindly. Post a genuinely helpful breakdown (like a 5-point 3PL audit checklist) and mention the free DIM calculator / audit tool naturally at the end.

#### Ready-to-Post Reddit / Community Template
> **Title:** I audited 12 months of 3PL & parcel invoices—here are the 5 silent charges eating 5–8% of DTC margins (and a free checklist)  
>  
> Body:  
> 1. **139 vs 166 DIM divisor mismatches** on light polybag items (adds 2–4 phantom lbs per order).  
> 2. **Pick-fee creep** ($1.25 contracted quietly rising to $1.38–$1.42 without an addendum).  
> 3. **Phantom monthly fees** ("WMS Technology Fee", "Portal Access", "Account Management").  
> 4. **Duplicate first-unit pick scans** on split/multi-SKU orders.  
> 5. **Missed 15-day GSR windows** on late Express/Air packages.  
>  
> Most 3PLs enforce a strict 30-day dispute cutoff, so if you don't check weekly CSVs you lose the credit. I built a flat-rate CSV auditor + free DIM calculator (`dockaudit.com/tools/dim-weight-calculator`) so brands don't have to pay 30% contingency agencies. Happy to answer questions or check anyone's rate-card red flags in the comments.

### 2. The Fractional CFO & E-Commerce Bookkeeper Multiplier ($199/mo Scale Plan)
One e-commerce bookkeeping firm or fractional CFO manages **10 to 30 Shopify brands**.
- **Pitch:** *"Run all your clients' 3PL invoices through DockAudit in 5 minutes/month before closing the books. Pay $199/mo flat, recover $1,000+/mo per client, and look like a hero on your monthly P&L review."*
- Closing just **5 agencies** = **$995 MRR** from 5 conversations.

---

## Phase 3: Days 46–90 — SEO Compounding, Product Hunt, & Shopify App Ecosystem

1. **Programmatic SEO Expansion:** Clone `src/app/guides/[slug]/page.tsx` entries for high-intent long-tail keywords:
   - `shipmonk-invoice-audit-guide`
   - `red-stag-fulfillment-rate-card-check`
   - `ups-guaranteed-service-refund-2026`
   - `dhl-ecommerce-dim-weight-calculator`
   - Submit `https://your-domain.com/sitemap.xml` to Google Search Console on Day 1.
2. **Product Hunt & Indie Directories:** Launch on Product Hunt, BetaList, SaaSHub, and AlternativeTo positioned as **"The $79/mo alternative to 30% contingency parcel & 3PL auditors."**
3. **Retention & Expansion Loop:** Set up a weekly Monday morning email reminder ("Upload this week's 3PL CSV before 15-day carrier deadlines expire") to keep churn under 3%/mo.
