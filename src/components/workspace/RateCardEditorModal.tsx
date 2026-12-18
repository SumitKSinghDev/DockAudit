"use client";

import { useState } from "react";
import { X, Save } from "lucide-react";
import { RateCard } from "@/lib/types";

interface RateCardEditorModalProps {
  rateCard: RateCard;
  onSave: (updated: RateCard) => void;
  onClose: () => void;
}

export function RateCardEditorModal({
  rateCard,
  onSave,
  onClose,
}: RateCardEditorModalProps) {
  const [form, setForm] = useState<RateCard>(rateCard);
  const [keywordsText, setKeywordsText] = useState(rateCard.blockedFeeKeywords.join(", "));
  const [gsrText, setGsrText] = useState(rateCard.gsrEligibleServices.join(", "));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      ...form,
      blockedFeeKeywords: keywordsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      gsrEligibleServices: gsrText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Edit Contract Rate Card</h2>
            <p className="text-xs text-slate-500">
              All invoice lines are audited deterministically against these contracted baselines.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">Rate Card Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                3PL / Carrier Name
              </label>
              <input
                type="text"
                required
                value={form.providerName}
                onChange={(e) => setForm({ ...form, providerName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Contract / MSA Ref
              </label>
              <input
                type="text"
                value={form.contractRef}
                onChange={(e) => setForm({ ...form, contractRef: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Billing Rep Email
              </label>
              <input
                type="email"
                value={form.providerEmail}
                onChange={(e) => setForm({ ...form, providerEmail: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Dispute Window (d)
              </label>
              <input
                type="number"
                min={1}
                value={form.disputeWindowDays}
                onChange={(e) =>
                  setForm({ ...form, disputeWindowDays: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">DIM Divisor</label>
              <input
                type="number"
                min={50}
                value={form.dimDivisor}
                onChange={(e) => setForm({ ...form, dimDivisor: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Base Pick ($)</label>
              <input
                type="number"
                step={0.01}
                min={0}
                value={form.basePickFee}
                onChange={(e) => setForm({ ...form, basePickFee: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Add&apos;l Pick ($)</label>
              <input
                type="number"
                step={0.01}
                min={0}
                value={form.additionalPickFee}
                onChange={(e) =>
                  setForm({ ...form, additionalPickFee: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Pack Fee ($)</label>
              <input
                type="number"
                step={0.01}
                min={0}
                value={form.packFee}
                onChange={(e) => setForm({ ...form, packFee: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Storage / Pallet-Day ($)
              </label>
              <input
                type="number"
                step={0.01}
                min={0}
                value={form.storagePerPalletDay}
                onChange={(e) =>
                  setForm({ ...form, storagePerPalletDay: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Fuel Cap (%)</label>
              <input
                type="number"
                step={0.1}
                min={0}
                value={form.fuelSurchargeCapPct}
                onChange={(e) =>
                  setForm({ ...form, fuelSurchargeCapPct: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Residential Cap ($)
              </label>
              <input
                type="number"
                step={0.05}
                min={0}
                value={form.residentialSurchargeCap}
                onChange={(e) =>
                  setForm({ ...form, residentialSurchargeCap: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Blocked Phantom Fee Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                GSR-Eligible Express Services (comma-separated)
              </label>
              <input
                type="text"
                value={gsrText}
                onChange={(e) => setGsrText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save &amp; Re-Run Audit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
