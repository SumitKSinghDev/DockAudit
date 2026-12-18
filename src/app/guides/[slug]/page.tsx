import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface GuideEntry {
  slug: string;
  title: string;
  description: string;
  readTime: string;
  sections: { heading: string; body: string; bullets?: string[] }[];
}

const GUIDES: Record<string, GuideEntry> = {
  "shipbob-invoice-audit-checklist": {
    slug: "shipbob-invoice-audit-checklist",
    title: "The 2026 3PL Invoice Audit Checklist (ShipBob, ShipMonk & Regional 3PLs)",
    description:
      "How Shopify and DTC finance teams catch 5–10% hidden overcharges before strict 30-day 3PL dispute windows close.",
    readTime: "4 min read",
    sections: [
      {
        heading: "Why Most E-Commerce Brands Overpay by 5%–10% Silently",
        body: "3PL invoices bundle pick, pack, pallet storage, receiving, and outbound carrier labels into thousands of CSV lines. Most founders only glance at the total charge—missing silent unit-rate bumps, duplicate pick scans, and uncontracted technology fees.",
        bullets: [
          "Check dispute deadlines first: many 3PLs enforce a hard 30-day claim cutoff from invoice date.",
          "Compare billed pick/pack unit rates directly against your signed Master Services Agreement (MSA).",
          "Flag any ad-hoc line items like 'WMS Tech Fee', 'Account Management', or 'Misc Labor' lacking written pre-approval.",
        ],
      },
      {
        heading: "Step-by-Step Weekly Reconciliation Workflow",
        body: "Export your weekly billing CSV and match three core columns: Order ID / Tracking #, Charge Category, and Unit Rate. Automating this in DockAudit highlights every discrepancy in 10 seconds with a ready-to-send dispute CSV.",
      },
    ],
  },
  "fedex-ups-dim-weight-errors": {
    slug: "fedex-ups-dim-weight-errors",
    title: "FedEx & UPS Dimensional (DIM) Weight Traps & GSR Refunds Explained",
    description:
      "Stop paying for air inside polybags and boxes. Learn how DIM divisor mismatches (139 vs 166) and 15-day GSR rules drain shipping margins.",
    readTime: "5 min read",
    sections: [
      {
        heading: "The 139 vs 166 DIM Divisor Trap",
        body: "Dimensional weight is calculated as (Length × Width × Height) ÷ Divisor, rounded up to the next whole pound. If your contract specifies a 166 divisor but your carrier or 3PL bills at the retail 139 divisor, lightweight apparel or supplements can jump 2–4 billable pounds per order.",
      },
      {
        heading: "Guaranteed Service Refunds (GSR) Have a 15-Day Clock",
        body: "Eligible Express and Overnight services (UPS Next Day Air, FedEx Priority Overnight, FedEx 2Day) qualify for a 100% shipping refund if delivered even 60 seconds late—unless you miss the strict 15-calendar-day filing window.",
        bullets: [
          "Track Promised Delivery Date vs Actual Delivery Date on every air shipment.",
          "Watch fuel surcharge percentages and residential surcharge caps simultaneously.",
        ],
      },
    ],
  },
  "3pl-contract-red-flags": {
    slug: "3pl-contract-red-flags",
    title: "7 Red Flags in 3PL Rate Cards That Cost DTC Brands Thousands",
    description:
      "Before signing or renewing a 3PL contract, lock down these seven billing clauses to prevent phantom fees and unapproved rate creep.",
    readTime: "4 min read",
    sections: [
      {
        heading: "Clause Traps to Eliminate Before Signing",
        body: "Fulfillment margin erosion usually starts in ambiguous rate cards that allow annual CPI adjustments, undefined accessorials, or unstated carton-rounding policies.",
        bullets: [
          "1. Uncapped 'Technology' or 'Portal' monthly fees added post-onboarding.",
          "2. Missing DIM divisor specification (always lock 166 or better in writing).",
          "3. Short 15-day dispute windows (negotiate 45–60 days).",
          "4. Unapproved 'Relabeling' or 'Special Project' hourly labor minimums.",
          "5. Storage billed on peak daily high rather than average daily pallet count.",
          "6. Fuel surcharge markups stacked on top of carrier fuel tables.",
          "7. Lack of line-level CSV invoice transparency.",
        ],
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(GUIDES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDES[slug];
  if (!guide) return { title: "Guide Not Found" };
  return {
    title: guide.title,
    description: guide.description,
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = GUIDES[slug];
  if (!guide) notFound();

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-500">
          {Object.values(GUIDES).map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className={`rounded-full border px-3 py-1 transition-colors ${
                g.slug === guide.slug
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              {g.slug.replace(/-/g, " ")}
            </Link>
          ))}
        </div>

        <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Supply Chain Playbook &bull; {guide.readTime}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            {guide.title}
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">{guide.description}</p>

          <div className="mt-8 space-y-8 border-t border-slate-100 pt-8">
            {guide.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900">{sec.heading}</h2>
                <p className="text-sm text-slate-700 leading-relaxed">{sec.body}</p>
                {sec.bullets && (
                  <ul className="space-y-2 pt-1">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-xl bg-slate-950 p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold">Audit your invoice CSV automatically</h3>
              <p className="text-xs text-slate-300 mt-1">
                Test DockAudit with our sample 3PL invoice or drop in your own export.
              </p>
            </div>
            <Link
              href="/app?sample=1"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              Run Free Audit
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
