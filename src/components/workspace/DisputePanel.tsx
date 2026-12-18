"use client";

import { useState } from "react";
import { Check, Copy, Download, Mail, Printer } from "lucide-react";
import { AuditFinding, AuditReport, RateCard } from "@/lib/types";
import { generateDisputeCsv, generateDisputeEmail } from "@/lib/dispute-generator";

interface DisputePanelProps {
  report: AuditReport;
  rateCard: RateCard;
  activeFindings: AuditFinding[];
}

export function DisputePanel({ report, rateCard, activeFindings }: DisputePanelProps) {
  const [senderName, setSenderName] = useState("Operations & Finance");
  const [companyName, setCompanyName] = useState("Your Brand Inc.");
  const [copied, setCopied] = useState(false);

  const emailBody = generateDisputeEmail(
    report,
    rateCard,
    activeFindings,
    senderName,
    companyName
  );

  const totalSelectedCredit = activeFindings
    .filter((f) => f.status !== "dismissed")
    .reduce((sum, f) => sum + f.overchargeAmount, 0);

  function handleCopy() {
    navigator.clipboard.writeText(emailBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadCsv() {
    const csv = generateDisputeCsv(activeFindings);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dockaudit-dispute-${report.fileName.replace(/\.csv$/i, "")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleMailto() {
    const firstLineBreak = emailBody.indexOf("\n");
    const subject = emailBody.slice(0, firstLineBreak).replace(/^Subject:\s*/i, "");
    const body = emailBody.slice(firstLineBreak + 1).trim();
    window.location.href = `mailto:${encodeURIComponent(
      rateCard.providerEmail
    )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            1-Click Dispute Claim Package
          </h3>
          <p className="text-xs text-slate-500">
            Includes {activeFindings.filter((f) => f.status !== "dismissed").length} active
            discrepancies totaling{" "}
            <span className="font-mono font-bold text-emerald-700">
              ${totalSelectedCredit.toFixed(2)}
            </span>{" "}
            in credits requested.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export Dispute CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={handleMailto}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5" />
            Open in Email Client
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600">
            Your Name / Title
          </label>
          <input
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600">
            Your Company / Brand Name
          </label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      <div className="relative rounded-xl bg-slate-950 p-4 text-slate-100">
        <button
          type="button"
          onClick={handleCopy}
          className="no-print absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy Text
            </>
          )}
        </button>
        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200 pr-20 max-h-80 overflow-y-auto">
          {emailBody}
        </pre>
      </div>
    </div>
  );
}
