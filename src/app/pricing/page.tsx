"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Loader2, ShieldCheck, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

interface Plan {
  id: "free" | "growth" | "scale";
  name: string;
  price: string;
  cadence: string;
  description: string;
  badge?: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free Audit",
    price: "$0",
    cadence: "forever",
    description: "Verify your latest invoice and see exact leakage before paying a cent.",
    features: [
      "1 Rate Card profile",
      "Up to 25 invoice lines per audit",
      "All 6 billing & DIM audit rules",
      "Dispute window countdown alerts",
      "Preview formal dispute email",
    ],
    cta: "Start Free Audit",
  },
  {
    id: "growth",
    name: "Growth Brand",
    price: "$79",
    cadence: "/month",
    description: "For Shopify & DTC brands shipping 500–15,000 orders/month.",
    badge: "Most Popular",
    highlighted: true,
    features: [
      "Unlimited invoice line items & CSV audits",
      "Up to 5 custom 3PL & carrier rate cards",
      "1-click Dispute CSV + Executive PDF export",
      "Multi-month recovery & credit ROI ledger",
      "Keep 100% of every dollar recovered",
    ],
    cta: "Upgrade to Growth — $79/mo",
  },
  {
    id: "scale",
    name: "Scale & Agency",
    price: "$199",
    cadence: "/month",
    description: "For multi-brand operators, fractional CFOs, and supply-chain consultants.",
    features: [
      "Everything in Growth Brand",
      "Unlimited client / brand rate cards",
      "White-label printable executive audit PDFs",
      "Custom blocked-fee keyword rulesets",
      "Priority onboarding & rate-card setup",
    ],
    cta: "Upgrade to Scale — $199/mo",
  },
];

export default function PricingPage() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  async function handleCheckout(planId: "growth" | "scale") {
    setLoadingPlan(planId);
    setCheckoutNotice(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setCheckoutNotice(
        data.error ||
          data.message ||
          "Payment gateway is ready for your API keys (Dodo Payments for India or Stripe). Use the Audit Workspace now in full demo mode."
      );
    } catch {
      setCheckoutNotice("Could not initiate checkout right now.");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Pays for itself on a single disputed invoice
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950">
            Flat-rate pricing. Zero contingency fees.
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Most brands recover $800–$4,500 on their very first audit. Never give away 30% of
            your margin to recovery middlemen.
          </p>
        </div>

        {checkoutNotice && (
          <div className="mt-8 mx-auto max-w-2xl rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {checkoutNotice}
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl p-8 ${
                plan.highlighted
                  ? "border-2 border-emerald-500 bg-slate-950 text-white shadow-2xl"
                  : "border border-slate-200 bg-white text-slate-900 shadow-sm"
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3.5 right-6 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950">
                  {plan.badge}
                </span>
              )}
              <div>
                <h2 className="text-lg font-bold">{plan.name}</h2>
                <p
                  className={`mt-1.5 text-sm ${
                    plan.highlighted ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {plan.description}
                </p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="font-mono text-4xl font-extrabold">{plan.price}</span>
                  <span
                    className={`text-sm ${
                      plan.highlighted ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {plan.cadence}
                  </span>
                </div>
              </div>

              <ul className="mt-8 space-y-3 flex-1 text-sm">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        plan.highlighted ? "text-emerald-400" : "text-emerald-600"
                      }`}
                    />
                    <span className={plan.highlighted ? "text-slate-200" : "text-slate-700"}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                {plan.id === "free" ? (
                  <Link
                    href="/app?sample=1"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    {plan.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCheckout(plan.id as "growth" | "scale")}
                    disabled={loadingPlan === plan.id}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                      plan.highlighted
                        ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                        : "bg-slate-900 text-white hover:bg-slate-800"
                    }`}
                  >
                    {loadingPlan === plan.id && <Loader2 className="h-4 w-4 animate-spin" />}
                    {plan.cta}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
