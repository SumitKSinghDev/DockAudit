"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Filter,
  Search,
  Settings2,
  Sparkles,
  Upload,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RateCardEditorModal } from "@/components/workspace/RateCardEditorModal";
import { ColumnMapperModal } from "@/components/workspace/ColumnMapperModal";
import { DisputePanel } from "@/components/workspace/DisputePanel";
import { runInvoiceAudit } from "@/lib/audit-engine";
import {
  autoDetectColumnMapping,
  generateSampleCsvString,
  mapCsvRowsToInvoiceLines,
  parseCsvText,
} from "@/lib/csv-mapper";
import { buildSampleInvoiceRows, PRESET_RATE_CARDS } from "@/lib/presets";
import {
  AuditFinding,
  AuditRuleCode,
  ColumnMapping,
  FindingStatus,
  InvoiceLineItem,
  RateCard,
} from "@/lib/types";

const STORAGE_RATE_CARDS_KEY = "dockaudit_rate_cards_v1";
const STORAGE_STATUS_KEY = "dockaudit_finding_statuses_v1";
const STORAGE_PRO_KEY = "dockaudit_pro_unlocked_v1";

function WorkspaceInner() {
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [rateCards, setRateCards] = useState<RateCard[]>(PRESET_RATE_CARDS);
  const [selectedRateCardId, setSelectedRateCardId] = useState<string>(
    PRESET_RATE_CARDS[0].id
  );
  const [invoiceLines, setInvoiceLines] = useState<InvoiceLineItem[]>(() =>
    buildSampleInvoiceRows()
  );
  const [fileName, setFileName] = useState<string>("november-3pl-parcel-sample.csv");
  const [editingRateCard, setEditingRateCard] = useState(false);

  // CSV Column Mapper state
  const [pendingCsv, setPendingCsv] = useState<{
    fileName: string;
    headers: string[];
    rows: Record<string, string>[];
    mapping: ColumnMapping;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Filters & Status tracking
  const [ruleFilter, setRuleFilter] = useState<AuditRuleCode | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<FindingStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusOverrides, setStatusOverrides] = useState<Record<string, FindingStatus>>({});
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [demoUnlockedAllRows, setDemoUnlockedAllRows] = useState(false);
  const [upgradedNotice, setUpgradedNotice] = useState(false);

  useEffect(() => {
    try {
      const savedCards = localStorage.getItem(STORAGE_RATE_CARDS_KEY);
      if (savedCards) {
        const parsed = JSON.parse(savedCards) as RateCard[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRateCards(parsed);
          setSelectedRateCardId(parsed[0].id);
        }
      }
      const savedStatuses = localStorage.getItem(STORAGE_STATUS_KEY);
      if (savedStatuses) {
        setStatusOverrides(JSON.parse(savedStatuses));
      }
      if (localStorage.getItem(STORAGE_PRO_KEY) === "1") {
        setDemoUnlockedAllRows(true);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (searchParams.get("sample") === "1") {
      setInvoiceLines(buildSampleInvoiceRows());
      setFileName("november-3pl-parcel-sample.csv");
    }
    if (searchParams.get("upgraded") === "1") {
      setDemoUnlockedAllRows(true);
      setUpgradedNotice(true);
      try {
        localStorage.setItem(STORAGE_PRO_KEY, "1");
      } catch {
        // ignore
      }
    }
  }, [searchParams]);

  const activeRateCard = useMemo(
    () => rateCards.find((r) => r.id === selectedRateCardId) || rateCards[0],
    [rateCards, selectedRateCardId]
  );

  // Free plan audits first 25 lines unless Growth/Demo unlocked
  const FREE_ROW_LIMIT = 25;
  const isTruncatedByFreeTier =
    !demoUnlockedAllRows && invoiceLines.length > FREE_ROW_LIMIT;
  const linesToAudit = useMemo(
    () => (isTruncatedByFreeTier ? invoiceLines.slice(0, FREE_ROW_LIMIT) : invoiceLines),
    [invoiceLines, isTruncatedByFreeTier]
  );

  const report = useMemo(
    () => runInvoiceAudit(linesToAudit, activeRateCard, { fileName }),
    [linesToAudit, activeRateCard, fileName]
  );

  const mergedFindings: AuditFinding[] = useMemo(
    () =>
      report.findings.map((f) => ({
        ...f,
        status: statusOverrides[f.id] || f.status,
      })),
    [report.findings, statusOverrides]
  );

  const filteredFindings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedFindings.filter((f) => {
      if (ruleFilter !== "ALL" && f.ruleCode !== ruleFilter) return false;
      if (statusFilter !== "ALL" && f.status !== statusFilter) return false;
      if (q) {
        const hay = `${f.invoiceNumber} ${f.orderId} ${f.trackingNumber} ${f.title} ${f.chargeCategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mergedFindings, ruleFilter, statusFilter, searchQuery]);

  const creditedAmount = useMemo(
    () =>
      mergedFindings
        .filter((f) => f.status === "credited")
        .reduce((sum, f) => sum + f.overchargeAmount, 0),
    [mergedFindings]
  );

  const disputedAmount = useMemo(
    () =>
      mergedFindings
        .filter((f) => f.status === "disputed")
        .reduce((sum, f) => sum + f.overchargeAmount, 0),
    [mergedFindings]
  );

  function updateFindingStatus(id: string, status: FindingStatus) {
    const next = { ...statusOverrides, [id]: status };
    setStatusOverrides(next);
    try {
      localStorage.setItem(STORAGE_STATUS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function applyBulkStatus(status: FindingStatus) {
    const ids = Object.keys(selectedIds).filter((id) => selectedIds[id]);
    if (ids.length === 0) return;
    const next = { ...statusOverrides };
    for (const id of ids) {
      next[id] = status;
    }
    setStatusOverrides(next);
    setSelectedIds({});
    try {
      localStorage.setItem(STORAGE_STATUS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function handleSaveRateCard(updated: RateCard) {
    const next = rateCards.map((c) => (c.id === updated.id ? updated : c));
    setRateCards(next);
    setEditingRateCard(false);
    try {
      localStorage.setItem(STORAGE_RATE_CARDS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = parseCsvText(text);
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setUploadError(
          "Could not detect columns or rows in this CSV. Download our Sample CSV Template to verify headers."
        );
        return;
      }
      const mapping = autoDetectColumnMapping(parsed.headers);
      setPendingCsv({
        fileName: file.name,
        headers: parsed.headers,
        rows: parsed.rows,
        mapping,
      });
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleDownloadTemplate() {
    const csv = generateSampleCsvString(buildSampleInvoiceRows());
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dockaudit-sample-3pl-invoice.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function toggleAllFiltered(checked: boolean) {
    const next: Record<string, boolean> = {};
    if (checked) {
      for (const f of filteredFindings) next[f.id] = true;
    }
    setSelectedIds(next);
  }

  const selectedFindingsForDispute = useMemo(() => {
    const chosen = mergedFindings.filter((f) => selectedIds[f.id]);
    return chosen.length > 0 ? chosen : mergedFindings;
  }, [mergedFindings, selectedIds]);

  return (
    <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">
              Invoice Audit Workspace
            </h1>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-800">
              {fileName}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Auditing against{" "}
            <span className="font-semibold text-slate-900">{activeRateCard.name}</span> (
            {activeRateCard.disputeWindowDays}-day dispute window &bull; DIM{" "}
            {activeRateCard.dimDivisor})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select Contract Rate Card"
            value={activeRateCard.id}
            onChange={(e) => setSelectedRateCardId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
          >
            {rateCards.map((rc) => (
              <option key={rc.id} value={rc.id}>
                {rc.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setEditingRateCard(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Edit Rate Card
          </button>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Sample CSV
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileSelected}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Invoice CSV
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {uploadError}
        </div>
      )}

      {upgradedNotice && (
        <div className="no-print flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold">Subscription active — Unlimited Audit Plan unlocked!</p>
              <p className="text-emerald-800">
                You can now upload and audit unlimited invoice rows and export full dispute packages.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUpgradedNotice(false)}
            className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {isTruncatedByFreeTier && (
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <div className="flex items-start gap-2.5">
            <Sparkles className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <p className="font-bold">
                Free Audit scanned the first {FREE_ROW_LIMIT} of {invoiceLines.length} lines.
              </p>
              <p className="text-amber-800">
                Upgrade to Growth ($79/mo) for unlimited invoice rows and multi-month tracking.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDemoUnlockedAllRows(true)}
              className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              Unlock Preview (Demo)
            </button>
            <Link
              href="/pricing"
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Upgrade — $79/mo
            </Link>
          </div>
        </div>
      )}

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Audited Invoice Spend
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-slate-950">
            ${report.summary.totalBilled.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {report.summary.totalLinesScanned} line items scanned
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Recoverable Overcharges
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-700">
            ${report.summary.totalLeakage.toFixed(2)}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-800">
            {report.summary.leakageRatePct}% billing leakage ({report.summary.findingsCount} flags)
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-800">
              Expiring &le; 7 Days
            </p>
            <Clock className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-rose-700">
            ${report.summary.urgentLeakageAmount.toFixed(2)}
          </p>
          <p className="mt-1 text-xs font-medium text-rose-800">
            {report.summary.urgentFindingsCount} urgent line(s) near window cutoff
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Recovery Tracker
            </p>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-400">
            ${creditedAmount.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Credited &bull; ${disputedAmount.toFixed(2)} pending dispute
          </p>
        </div>
      </div>

      {/* Rule Breakdown Pills */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm no-print">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
          <Filter className="h-3.5 w-3.5" />
          Filter by Audit Rule
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRuleFilter("ALL")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              ruleFilter === "ALL"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All Rules ({report.summary.findingsCount})
          </button>
          {(Object.keys(report.summary.byRule) as AuditRuleCode[]).map((code) => {
            const bucket = report.summary.byRule[code];
            return (
              <button
                key={code}
                type="button"
                onClick={() => setRuleFilter(code)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  ruleFilter === code
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {bucket.label} ({bucket.count}) &bull; ${bucket.amount.toFixed(0)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Findings Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search invoice, order, tracking..."
                className="w-64 rounded-lg border border-slate-300 pl-8 pr-3 py-1.5 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FindingStatus | "ALL")}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="flagged">Flagged</option>
              <option value="disputed">Disputed</option>
              <option value="credited">Credited</option>
              <option value="dismissed">Dismissed</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">
              {Object.values(selectedIds).filter(Boolean).length} selected
            </span>
            <button
              type="button"
              onClick={() => applyBulkStatus("disputed")}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Mark Disputed
            </button>
            <button
              type="button"
              onClick={() => applyBulkStatus("credited")}
              className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              Mark Credited
            </button>
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="p-12 text-center">
            <FileSpreadsheet className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              No billing discrepancies match the current filters.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Try clearing your filters or loading the sample dataset.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 no-print">
                    <input
                      type="checkbox"
                      aria-label="Select all filtered"
                      onChange={(e) => toggleAllFiltered(e.target.checked)}
                    />
                  </th>
                  <th className="px-4 py-3 font-semibold">Invoice &amp; Window</th>
                  <th className="px-4 py-3 font-semibold">Order / Tracking</th>
                  <th className="px-4 py-3 font-semibold">Discrepancy</th>
                  <th className="px-4 py-3 font-semibold text-right">Billed</th>
                  <th className="px-4 py-3 font-semibold text-right">Expected</th>
                  <th className="px-4 py-3 font-semibold text-right">Overcharge</th>
                  <th className="px-4 py-3 font-semibold no-print">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFindings.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/70 align-top">
                    <td className="px-4 py-3.5 no-print">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedIds[f.id])}
                        onChange={(e) =>
                          setSelectedIds({ ...selectedIds, [f.id]: e.target.checked })
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-mono font-semibold text-slate-900">
                        {f.invoiceNumber}
                      </div>
                      <div className="text-[11px] text-slate-500">Row #{f.rowNumber}</div>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          f.isExpired
                            ? "bg-slate-200 text-slate-600"
                            : f.isUrgent
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {f.isExpired
                          ? "Window closed"
                          : `${f.daysRemaining}d left to dispute`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-mono font-medium text-slate-800">{f.orderId}</div>
                      {f.trackingNumber && (
                        <div className="font-mono text-[11px] text-slate-500">
                          {f.trackingNumber}
                        </div>
                      )}
                      <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        {f.chargeCategory}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 max-w-md">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle
                          className={`h-3.5 w-3.5 shrink-0 ${
                            f.severity === "critical" ? "text-rose-600" : "text-amber-500"
                          }`}
                        />
                        <span className="font-bold text-slate-900">{f.title}</span>
                      </div>
                      <p className="mt-1 text-slate-600 leading-relaxed">{f.explanation}</p>
                      <p className="mt-1 font-mono text-[10px] text-slate-400">
                        {f.contractReference}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-700 whitespace-nowrap">
                      ${f.billedAmount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-500 whitespace-nowrap">
                      ${f.expectedAmount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                      +${f.overchargeAmount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 no-print">
                      <select
                        aria-label={`Status for ${f.id}`}
                        value={f.status}
                        onChange={(e) =>
                          updateFindingStatus(f.id, e.target.value as FindingStatus)
                        }
                        className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${
                          f.status === "credited"
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : f.status === "disputed"
                            ? "border-blue-300 bg-blue-50 text-blue-800"
                            : f.status === "dismissed"
                            ? "border-slate-200 bg-slate-100 text-slate-500"
                            : "border-amber-300 bg-amber-50 text-amber-800"
                        }`}
                      >
                        <option value="flagged">Flagged</option>
                        <option value="disputed">Disputed</option>
                        <option value="credited">Credited</option>
                        <option value="dismissed">Dismissed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 1-Click Dispute Generator */}
      <DisputePanel
        report={report}
        rateCard={activeRateCard}
        activeFindings={selectedFindingsForDispute}
      />

      {editingRateCard && (
        <RateCardEditorModal
          rateCard={activeRateCard}
          onSave={handleSaveRateCard}
          onClose={() => setEditingRateCard(false)}
        />
      )}

      {pendingCsv && (
        <ColumnMapperModal
          fileName={pendingCsv.fileName}
          headers={pendingCsv.headers}
          rowCount={pendingCsv.rows.length}
          initialMapping={pendingCsv.mapping}
          onConfirm={(mapping) => {
            const mapped = mapCsvRowsToInvoiceLines(pendingCsv.rows, mapping);
            setInvoiceLines(mapped);
            setFileName(pendingCsv.fileName);
            setPendingCsv(null);
            setSelectedIds({});
          }}
          onClose={() => setPendingCsv(null)}
        />
      )}
    </main>
  );
}

export default function AppWorkspacePage() {
  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center p-12 text-sm text-slate-500">
            Loading DockAudit Workspace...
          </div>
        }
      >
        <WorkspaceInner />
      </Suspense>
      <Footer />
    </>
  );
}
