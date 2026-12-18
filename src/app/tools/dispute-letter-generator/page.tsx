"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Check, Mail, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function DisputeLetterGeneratorPage() {
  const [providerName, setProviderName] = useState("ShipBob / Regional 3PL");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-8841");
  const [contractRef, setContractRef] = useState("MSA-2026-04");
  const [issueType, setIssueType] = useState("Uncontracted Technology Fee & Pick Rate Creep");
  const [disputeAmount, setDisputeAmount] = useState("642.50");
  const [brandName, setBrandName] = useState("Your Brand Inc.");
  const [copied, setCopied] = useState(false);

  const letter = `Subject: Formal Billing Dispute & Credit Memo Request — ${invoiceNumber} ($${disputeAmount})

Hi ${providerName} Billing Team,

During our monthly invoice audit against ${contractRef}, we flagged discrepancies totaling $${disputeAmount} on invoice ${invoiceNumber} related to: ${issueType}.

Per the billing dispute window in our Master Services Agreement (${contractRef}), we are formally submitting this claim for credit review:

- Invoice Number: ${invoiceNumber}
- Discrepancy Category: ${issueType}
- Requested Credit Amount: $${disputeAmount}

Please issue a credit memo referencing ${invoiceNumber} or provide signed rate-amendment documentation supporting these charges within 5 business days.

Thank you,
Finance & Operations
${brandName}`;

  function copyLetter() {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            Free 3PL &amp; Carrier Template Tool
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            3PL &amp; Carrier Dispute Email Generator
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Most 3PLs enforce strict 15–30 day dispute windows. Generate a crisp, contract-cited
            credit request in seconds—or upload your CSV in DockAudit to populate line-item
            evidence automatically.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Mail className="h-5 w-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">Dispute Details</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                3PL or Carrier Name
              </label>
              <input
                type="text"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Invoice #</label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Credit Requested ($)
                </label>
                <input
                  type="text"
                  value={disputeAmount}
                  onChange={(e) => setDisputeAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Contract / MSA Reference
              </label>
              <input
                type="text"
                value={contractRef}
                onChange={(e) => setContractRef(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Primary Overcharge Type
              </label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option>Uncontracted Technology Fee &amp; Pick Rate Creep</option>
                <option>Dimensional (DIM) Weight Divisor Mismatch</option>
                <option>Duplicate Pick / Double-Billed Tracking Numbers</option>
                <option>Late Express Delivery Guaranteed Service Refund (GSR)</option>
                <option>Pallet Storage &amp; Fuel Surcharge Cap Breach</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">Your Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-slate-100 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ready-to-Send Dispute Draft
                </span>
                <button
                  type="button"
                  onClick={copyLetter}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Email
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-4 whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200">
                {letter}
              </pre>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Want line-by-line order IDs &amp; CSV evidence auto-attached?
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Run your full CSV invoice through DockAudit in 10 seconds.
                </p>
              </div>
              <Link
                href="/app?sample=1"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Open Audit Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
