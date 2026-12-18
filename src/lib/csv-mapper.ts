import Papa from "papaparse";
import { ColumnMapping, InvoiceLineItem } from "./types";

const FIELD_ALIASES: Record<keyof ColumnMapping, string[]> = {
  invoiceNumber: ["invoice_number", "invoice_no", "invoice#", "invoice", "inv_no", "bill_no"],
  invoiceDate: ["invoice_date", "bill_date", "date", "inv_date"],
  orderId: ["order_id", "order_number", "order#", "order", "reference", "ref_id"],
  trackingNumber: ["tracking_number", "tracking", "tracking_no", "tracking_id", "awb"],
  chargeCategory: ["charge_category", "category", "charge_type", "fee_type", "type"],
  description: ["description", "line_description", "memo", "details", "item_description", "sku"],
  serviceLevel: ["service_level", "service", "carrier_service", "shipping_method", "method"],
  quantity: ["quantity", "qty", "units", "count"],
  unitRate: ["unit_rate", "rate", "unit_price", "price"],
  billedAmount: ["billed_amount", "amount", "total", "charge", "cost", "line_total"],
  actualWeightLbs: ["actual_weight", "actual_weight_lbs", "weight_lbs", "scale_weight"],
  billedWeightLbs: ["billed_weight", "billed_weight_lbs", "dim_weight", "chargeable_weight"],
  lengthIn: ["length", "length_in", "len", "l"],
  widthIn: ["width", "width_in", "wid", "w"],
  heightIn: ["height", "height_in", "hgt", "h"],
  baseFreightCharge: ["base_freight", "base_charge", "freight_charge", "base_shipping"],
  fuelSurchargeAmount: ["fuel_surcharge", "fuel_fee", "fuel"],
  residentialFeeAmount: ["residential_fee", "residential_surcharge", "res_fee"],
  dasFeeAmount: ["das_fee", "das_surcharge", "delivery_area_surcharge"],
  promisedDeliveryDate: ["promised_date", "promised_delivery_date", "expected_delivery"],
  actualDeliveryDate: ["actual_delivery_date", "delivered_date", "delivery_date"],
};

export function createEmptyMapping(): ColumnMapping {
  return {
    invoiceNumber: "",
    invoiceDate: "",
    orderId: "",
    trackingNumber: "",
    chargeCategory: "",
    description: "",
    serviceLevel: "",
    quantity: "",
    unitRate: "",
    billedAmount: "",
    actualWeightLbs: "",
    billedWeightLbs: "",
    lengthIn: "",
    widthIn: "",
    heightIn: "",
    baseFreightCharge: "",
    fuelSurchargeAmount: "",
    residentialFeeAmount: "",
    dasFeeAmount: "",
    promisedDeliveryDate: "",
    actualDeliveryDate: "",
  };
}

export function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[\s\-./]+/g, "_")
    .replace(/[^a-z0-9_#]/g, "");
}

export function autoDetectColumnMapping(headers: string[]): ColumnMapping {
  const mapping = createEmptyMapping();
  const normalizedPairs = headers.map((h) => ({
    original: h,
    normalized: normalizeHeader(h),
  }));

  (Object.keys(FIELD_ALIASES) as (keyof ColumnMapping)[]).forEach((field) => {
    const aliases = FIELD_ALIASES[field];
    const exactMatch = normalizedPairs.find((p) => aliases.includes(p.normalized));
    if (exactMatch) {
      mapping[field] = exactMatch.original;
      return;
    }
    const partialMatch = normalizedPairs.find((p) =>
      aliases.some((alias) => alias.length >= 4 && p.normalized.includes(alias))
    );
    if (partialMatch) {
      mapping[field] = partialMatch.original;
    }
  });

  return mapping;
}

export function parseMoneyOrNumber(raw: unknown): number | undefined {
  if (raw === null || raw === undefined) return undefined;
  const text = String(raw).trim();
  if (!text) return undefined;
  const cleaned = text.replace(/[$,\s]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : undefined;
}

export function parseCsvText(csvText: string): {
  headers: string[];
  rows: Record<string, string>[];
  errors: string[];
} {
  const result = Papa.parse<Record<string, string>>(csvText.trim(), {
    header: true,
    skipEmptyLines: true,
  });

  const headers = result.meta.fields || [];
  const errors = result.errors.map((e) => `Row ${e.row ?? "?"}: ${e.message}`);

  return {
    headers,
    rows: result.data,
    errors,
  };
}

export function mapCsvRowsToInvoiceLines(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  fallbackInvoiceDate?: string
): InvoiceLineItem[] {
  const defaultDate = fallbackInvoiceDate || new Date().toISOString().slice(0, 10);

  return rows.map((row, idx) => {
    const read = (key: keyof ColumnMapping) => {
      const col = mapping[key];
      return col ? (row[col] ?? "").trim() : "";
    };

    const quantity = parseMoneyOrNumber(read("quantity")) ?? 1;
    const billedAmountRaw = parseMoneyOrNumber(read("billedAmount"));
    const unitRateRaw = parseMoneyOrNumber(read("unitRate"));
    const billedAmount =
      billedAmountRaw ?? (unitRateRaw !== undefined ? unitRateRaw * quantity : 0);
    const unitRate =
      unitRateRaw ?? (quantity > 0 ? billedAmount / quantity : billedAmount);

    return {
      id: `csv-${idx + 1}`,
      rowNumber: idx + 1,
      invoiceNumber: read("invoiceNumber") || `INV-ROW-${idx + 1}`,
      invoiceDate: read("invoiceDate") || defaultDate,
      orderId: read("orderId") || `ORD-${idx + 1}`,
      trackingNumber: read("trackingNumber"),
      chargeCategory: read("chargeCategory") || "Accessorial",
      description: read("description"),
      serviceLevel: read("serviceLevel"),
      quantity,
      unitRate,
      billedAmount,
      actualWeightLbs: parseMoneyOrNumber(read("actualWeightLbs")),
      billedWeightLbs: parseMoneyOrNumber(read("billedWeightLbs")),
      lengthIn: parseMoneyOrNumber(read("lengthIn")),
      widthIn: parseMoneyOrNumber(read("widthIn")),
      heightIn: parseMoneyOrNumber(read("heightIn")),
      baseFreightCharge: parseMoneyOrNumber(read("baseFreightCharge")),
      fuelSurchargeAmount: parseMoneyOrNumber(read("fuelSurchargeAmount")),
      residentialFeeAmount: parseMoneyOrNumber(read("residentialFeeAmount")),
      dasFeeAmount: parseMoneyOrNumber(read("dasFeeAmount")),
      promisedDeliveryDate: read("promisedDeliveryDate") || undefined,
      actualDeliveryDate: read("actualDeliveryDate") || undefined,
    };
  });
}

export function generateSampleCsvString(lines: InvoiceLineItem[]): string {
  const headers = [
    "invoice_number",
    "invoice_date",
    "order_id",
    "tracking_number",
    "charge_category",
    "description",
    "service_level",
    "quantity",
    "unit_rate",
    "billed_amount",
    "actual_weight_lbs",
    "billed_weight_lbs",
    "length_in",
    "width_in",
    "height_in",
    "base_freight",
    "fuel_surcharge",
    "residential_fee",
    "das_fee",
    "promised_delivery_date",
    "actual_delivery_date",
  ];

  const rows = lines.map((l) => [
    l.invoiceNumber,
    l.invoiceDate,
    l.orderId,
    l.trackingNumber,
    l.chargeCategory,
    l.description,
    l.serviceLevel,
    l.quantity,
    l.unitRate,
    l.billedAmount,
    l.actualWeightLbs ?? "",
    l.billedWeightLbs ?? "",
    l.lengthIn ?? "",
    l.widthIn ?? "",
    l.heightIn ?? "",
    l.baseFreightCharge ?? "",
    l.fuelSurchargeAmount ?? "",
    l.residentialFeeAmount ?? "",
    l.dasFeeAmount ?? "",
    l.promisedDeliveryDate ?? "",
    l.actualDeliveryDate ?? "",
  ]);

  return Papa.unparse({ fields: headers, data: rows });
}
