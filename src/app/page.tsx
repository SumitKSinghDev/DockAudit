import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  FileSpreadsheet,
  MailCheck,
  Scale,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LandingRoiCalculator } from "@/components/LandingRoiCalculator";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

const AUDIT_CHECKS = [
  {
    icon: Scale,
    title: "Contract Rate Creep",
    desc: "Detects silent unit-rate hikes on pick fees ($1.25 → $1.42), pack fees, receiving, and pallet storage without signed amendments.",
    badge: "Avg 1.8% savings",
  },
  {
    icon: AlertTriangle,
    title: "DIM Weight Inflation",
    desc: "Recalculates (L×W×H) ÷ contracted divisor (e.g. 166 vs 139) to catch oversized carton assumptions and billable weight overcharges.",
    badge: "15–40% per line",
  },
  {
    icon: ShieldAlert,
    title: "Phantom & Uncontracted Fees",
    desc: "Flags unapproved WMS technology fees, portal access fees, misc warehouse labor, and account management surcharges automatically.",
    badge: "100% credit",
  },
  {
    icon: Clock,
    title: "Late Delivery GSR Refunds",
    desc: "Matches promised vs actual delivery dates on eligible Express/Air shipments to recover 100% Guaranteed Service Refunds before 15-day cutoffs.",
    badge: "100% refund",
  },
  {
    icon: FileSpreadsheet,
    title: "Duplicate Line-Item Billing",
    desc: "Catches double-scanned base pick fees on the same order ID and duplicate tracking surcharges across weekly billing batches.",
    badge: "Instant flag",
  },
  {
    icon: MailCheck,
    title: "1-Click Dispute Email & CSV",
    desc: "Generates a formal SLA-backed dispute letter citing exact contract clauses plus a line-by-line CSV evidence sheet ready for billing teams.",
    badge: "10 sec export",
  },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "DockAudit",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Flat-rate 3PL fulfillment and parcel carrier invoice audit software that detects rate creep, DIM weight inflation, phantom fees, and late delivery GSR refunds.",
    offers: {
      "@type": "Offer",
      price: "79",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100/70">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                  Flat $79/mo &bull; Keep 100% of Recovered Credits (Zero Contingency Cut)
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                  Stop Losing 5–10% of Margin to{" "}
                  <span className="text-emerald-600">3PL &amp; Parcel Billing Errors</span>
                </h1>

                <p className="max-w-2xl text-lg text-slate-600 leading-relaxed">
                  Upload any 3PL or carrier CSV invoice. DockAudit cross-references every pick,
                  pack, storage, DIM weight, and surcharge line against your rate card—and drafts
                  your formal dispute email before 15–30 day claim windows expire.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Link
                    href="/app?sample=1"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-colors"
                  >
                    Launch Interactive Sample Audit
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/app"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  >
                    Upload Your Own CSV
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 max-w-xl">
                  <div>
                    <p className="font-mono text-xl font-bold text-slate-900">10 sec</p>
                    <p className="text-xs text-slate-500">Full CSV invoice scan</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-bold text-emerald-600">100%</p>
                    <p className="text-xs text-slate-500">Refunds kept by you</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-bold text-slate-900">15–30d</p>
                    <p className="text-xs text-slate-500">Deadline countdowns</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <LandingRoiCalculator />
              </div>
            </div>
          </div>
        </section>

        {/* The 6 Audit Rules */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Deterministic Billing Audit Engine
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              Six silent profit leaks caught automatically
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Built around real e-commerce supply chain leakage—from ShipBob and regional 3PL rate
              creep to UPS/FedEx dimensional weight and GSR claim windows.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {AUDIT_CHECKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-emerald-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pricing Comparison vs Contingency */}
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight text-slate-950">
                Why finance teams switch from 30% contingency auditors
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Recovery agencies take 25%–35% of your money forever. Enterprise FAP suites charge
                $500–$2,500/mo. DockAudit gives you the full engine for $79/mo.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Capability</th>
                    <th className="px-6 py-4 font-semibold text-emerald-400">DockAudit ($79/mo)</th>
                    <th className="px-6 py-4 font-semibold text-slate-300">Contingency Agencies</th>
                    <th className="px-6 py-4 font-semibold text-slate-300">Enterprise FAP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-900">Share of Credits Kept</td>
                    <td className="px-6 py-4 font-bold text-emerald-700">100% Kept by You</td>
                    <td className="px-6 py-4 text-slate-600">65%–75% (They take 25–35%)</td>
                    <td className="px-6 py-4 text-slate-600">100%</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      3PL Pick / Pack / Storage Rate Cards
                    </td>
                    <td className="px-6 py-4 text-emerald-700 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Check className="h-4 w-4" /> Built-in
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">Carrier parcel only</td>
                    <td className="px-6 py-4 text-slate-600">6-week onboarding</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-900">Time to First Audit</td>
                    <td className="px-6 py-4 font-medium text-slate-900">10 seconds (CSV upload)</td>
                    <td className="px-6 py-4 text-slate-600">Requires carrier login</td>
                    <td className="px-6 py-4 text-slate-600">4–8 weeks EDI setup</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-900">Annual Cost @ $2,000/mo Recovered</td>
                    <td className="px-6 py-4 font-mono font-bold text-emerald-700">$948 / yr</td>
                    <td className="px-6 py-4 font-mono text-rose-600">$7,200 / yr</td>
                    <td className="px-6 py-4 font-mono text-slate-700">$6,000–$24,000 / yr</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Free Tools & Lead Capture */}
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6 space-y-3">
                <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  Free Ops Resource
                </span>
                <h2 className="text-2xl font-bold text-slate-950">
                  Want our 3PL Contract Rate-Card Checklist + Sample Audit CSV?
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Drop your work email to unlock our pre-built 3PL audit template, or jump straight
                  into our free calculators.
                </p>
                <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold">
                  <Link
                    href="/tools/dim-weight-calculator"
                    className="text-emerald-700 hover:underline"
                  >
                    &rarr; Free DIM Weight Calculator
                  </Link>
                  <Link
                    href="/tools/dispute-letter-generator"
                    className="text-emerald-700 hover:underline"
                  >
                    &rarr; Free Dispute Email Generator
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <LeadCaptureForm source="landing-footer-kit" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
