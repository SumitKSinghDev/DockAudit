"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, AlertCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export default function DimWeightCalculatorPage() {
  const [length, setLength] = useState(14);
  const [width, setWidth] = useState(12);
  const [height, setHeight] = useState(6);
  const [actualWeight, setActualWeight] = useState(2.2);
  const [billedDivisor, setBilledDivisor] = useState(139);
  const [contractDivisor, setContractDivisor] = useState(166);
  const [monthlyOrders, setMonthlyOrders] = useState(1800);
  const [costPerExtraLb, setCostPerExtraLb] = useState(1.15);

  const cubicInches = Math.max(0, length * width * height);
  const billedDim = Math.ceil(cubicInches / Math.max(1, billedDivisor));
  const contractDim = Math.ceil(cubicInches / Math.max(1, contractDivisor));
  const actualCeil = Math.ceil(Math.max(0, actualWeight));

  const billedWeight = Math.max(actualCeil, billedDim);
  const contractWeight = Math.max(actualCeil, contractDim);
  const phantomLbs = Math.max(0, billedWeight - contractWeight);
  const extraCostPerOrder = phantomLbs * costPerExtraLb;
  const monthlyLeakage = Math.round(extraCostPerOrder * monthlyOrders);
  const annualLeakage = monthlyLeakage * 12;

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            Free E-Commerce Supply Chain Tool
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            DIM Weight &amp; 3PL Divisor Leakage Calculator
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Carriers default to a 139 DIM divisor unless your 3PL or parcel agreement specifies 166
            or 194. Calculate how much a silent divisor mismatch costs your brand every month.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Box className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">
                Carton Dimensions &amp; Agreement Settings
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Length (in)</label>
                <input
                  type="number"
                  min={1}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Width (in)</label>
                <input
                  type="number"
                  min={1}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Height (in)</label>
                <input
                  type="number"
                  min={1}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Actual Scale Weight (lb)
                </label>
                <input
                  type="number"
                  step={0.1}
                  min={0.1}
                  value={actualWeight}
                  onChange={(e) => setActualWeight(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Billed Divisor (Carrier)
                </label>
                <select
                  value={billedDivisor}
                  onChange={(e) => setBilledDivisor(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm bg-white"
                >
                  <option value={139}>139 (Standard Retail)</option>
                  <option value={166}>166 (USPS / Negotiated)</option>
                  <option value={194}>194 (Enterprise)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Contracted Divisor
                </label>
                <select
                  value={contractDivisor}
                  onChange={(e) => setContractDivisor(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm bg-white"
                >
                  <option value={166}>166 (Negotiated E-Com)</option>
                  <option value={194}>194 (High-Volume Tier)</option>
                  <option value={225}>225 (Custom 3PL)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Affected Monthly Shipments
                </label>
                <input
                  type="number"
                  min={10}
                  step={50}
                  value={monthlyOrders}
                  onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Est. Rate Jump per Extra lb ($)
                </label>
                <input
                  type="number"
                  min={0.25}
                  step={0.05}
                  value={costPerExtraLb}
                  onChange={(e) => setCostPerExtraLb(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Audit Diagnostic Result
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4 border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs text-slate-400">Billed Weight</p>
                  <p className="font-mono text-2xl font-bold text-rose-400">{billedWeight} lb</p>
                  <p className="text-[11px] text-slate-500">
                    {cubicInches} cu in &divide; {billedDivisor}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Contract Weight</p>
                  <p className="font-mono text-2xl font-bold text-emerald-400">
                    {contractWeight} lb
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {cubicInches} cu in &divide; {contractDivisor}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Phantom Weight Billed</span>
                  <span className="font-mono font-bold text-amber-300">+{phantomLbs} lb/order</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Monthly Overcharge</span>
                  <span className="font-mono text-xl font-bold text-emerald-400">
                    ${monthlyLeakage.toLocaleString()}/mo
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300">Annualized Leakage</span>
                  <span className="font-mono text-xl font-bold text-white">
                    ${annualLeakage.toLocaleString()}/yr
                  </span>
                </div>
              </div>

              {phantomLbs === 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-900 p-3 text-xs text-slate-300">
                  <AlertCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    No divisor gap on these exact inputs. Try changing Billed Divisor to 139 or
                    increasing box dimensions to model oversized carton billing.
                  </span>
                </div>
              )}

              <Link
                href="/app?sample=1"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors"
              >
                Scan Real Invoices for DIM Overcharges
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <LeadCaptureForm
                source="dim-calculator"
                headline="Email me the DIM Audit SOP & Carrier Negotiation Script"
                buttonLabel="Send Script"
                metadata={{ cubicInches, billedDivisor, contractDivisor, annualLeakage }}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
