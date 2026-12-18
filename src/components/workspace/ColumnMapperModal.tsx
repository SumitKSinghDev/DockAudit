"use client";

import { useState } from "react";
import { X, Play } from "lucide-react";
import { ColumnMapping } from "@/lib/types";

interface ColumnMapperModalProps {
  fileName: string;
  headers: string[];
  rowCount: number;
  initialMapping: ColumnMapping;
  onConfirm: (mapping: ColumnMapping) => void;
  onClose: () => void;
}

const MAPPING_FIELDS: { key: keyof ColumnMapping; label: string; required?: boolean }[] = [
  { key: "billedAmount", label: "Billed Amount ($)", required: true },
  { key: "invoiceNumber", label: "Invoice Number" },
  { key: "invoiceDate", label: "Invoice Date (YYYY-MM-DD)" },
  { key: "orderId", label: "Order ID / Reference" },
  { key: "trackingNumber", label: "Tracking Number" },
  { key: "chargeCategory", label: "Charge Category (Pick/Pack/Shipping)" },
  { key: "description", label: "Line Description" },
  { key: "serviceLevel", label: "Service Level (e.g. UPS Ground)" },
  { key: "quantity", label: "Quantity" },
  { key: "unitRate", label: "Unit Rate ($)" },
  { key: "actualWeightLbs", label: "Actual Weight (lb)" },
  { key: "billedWeightLbs", label: "Billed / DIM Weight (lb)" },
  { key: "lengthIn", label: "Length (in)" },
  { key: "widthIn", label: "Width (in)" },
  { key: "heightIn", label: "Height (in)" },
  { key: "baseFreightCharge", label: "Base Freight ($)" },
  { key: "fuelSurchargeAmount", label: "Fuel Surcharge ($)" },
  { key: "residentialFeeAmount", label: "Residential Surcharge ($)" },
  { key: "dasFeeAmount", label: "DAS Surcharge ($)" },
  { key: "promisedDeliveryDate", label: "Promised Delivery Date" },
  { key: "actualDeliveryDate", label: "Actual Delivery Date" },
];

export function ColumnMapperModal({
  fileName,
  headers,
  rowCount,
  initialMapping,
  onConfirm,
  onClose,
}: ColumnMapperModalProps) {
  const [mapping, setMapping] = useState<ColumnMapping>(initialMapping);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Confirm CSV Column Mapping
            </h2>
            <p className="text-xs text-slate-500">
              File: <span className="font-mono font-semibold">{fileName}</span> ({rowCount} rows
              detected). Auto-mapped fields below.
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

        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MAPPING_FIELDS.map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-slate-700">
                  {field.label}
                  {field.required && <span className="text-rose-500 ml-1">*</span>}
                </label>
                <select
                  value={mapping[field.key]}
                  onChange={(e) =>
                    setMapping({ ...mapping, [field.key]: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800"
                >
                  <option value="">-- Not Mapped --</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(mapping)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Play className="h-4 w-4" />
              Run Audit on {rowCount} Lines
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
