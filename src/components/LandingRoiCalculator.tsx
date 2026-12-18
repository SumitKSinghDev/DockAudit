"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, TrendingUp } from "lucide-react";

export function LandingRoiCalculator() {
  const [monthlySpend, setMonthlySpend] = useState(25000);
  const [errorRate, setErrorRate] = useState(5.5);

  const monthlyLeakage = Math.round(monthlySpend * (errorRate / 100));
  const annualRecovery = monthlyLeakage * 12;
  const dockAuditAnnualCost = 79 * 12;
  const contingencyCost = Math.round(annualRecovery * 0.3);
  const netGainVsContingency = contingencyCost - dockAuditAnnualCost;
  const roiMultiple = Math.max(1, Math.round(monthlyLeakage / 79));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Instant 3PL &amp; Parcel Leakage Estimator
            </h3>
            <p className="text-xs text-slate-500">
              Industry average billing error rate is 3%–8% of spend
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          {roiMultiple}x ROI
        </span>
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="spend-range" className="font-medium text-slate-700">
              Monthly 3PL + Shipping Spend
            </label>
            <span className="font-mono font-bold text-slate-900">
              ${monthlySpend.toLocaleString()}/mo
            </span>
          </div>
          <input
            id="spend-range"
            type="range"
            min={3000}
            max={150000}
            step={1000}
            value={monthlySpend}
            onChange={(e) => setMonthlySpend(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-600 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>$3k/mo</span>
            <span>$50k/mo</span>
            <span>$150k/mo</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="rate-range" className="font-medium text-slate-700">
              Estimated Invoice Error Rate
            </label>
            <span className="font-mono font-bold text-slate-900">{errorRate.toFixed(1)}%</span>
          </div>
          <input
            id="rate-range"
            type="range"
            min={2}
            max={10}
            step={0.5}
            value={errorRate}
            onChange={(e) => setErrorRate(Number(e.target.value))}
            className="mt-2 w-full accent-emerald-600 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>2% (Conservative)</span>
            <span>5.5% (Typical 3PL)</span>
            <span>10% (Unaudited)</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-900 p-4 text-white">
          <div>
            <p className="text-xs text-slate-400">Recoverable / Month</p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-400">
              ${monthlyLeakage.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Annual Margin Saved</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">
              ${annualRecovery.toLocaleString()}
            </p>
          </div>
          <div className="col-span-2 border-t border-slate-800 pt-3 flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              Saved vs 30% contingency agency:
            </span>
            <span className="font-mono font-semibold text-emerald-400">
              +${Math.max(0, netGainVsContingency).toLocaleString()}/yr kept
            </span>
          </div>
        </div>

        <Link
          href="/app?sample=1"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          Audit Your Last Invoice Free (No Card Needed)
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
