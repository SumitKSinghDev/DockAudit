import { describe, expect, it } from "vitest";
import {
  addDaysUtc,
  diffDaysUtc,
  normalizeChargeCategory,
  runInvoiceAudit,
} from "../audit-engine";
import {
  autoDetectColumnMapping,
  generateSampleCsvString,
  mapCsvRowsToInvoiceLines,
  parseCsvText,
} from "../csv-mapper";
import { generateDisputeCsv, generateDisputeEmail } from "../dispute-generator";
import { buildSampleInvoiceRows, PRESET_RATE_CARDS } from "../presets";

describe("DockAudit Core Engine", () => {
  it("flags all 6 discrepancy types accurately on sample dataset", () => {
    const rateCard = PRESET_RATE_CARDS[0];
    const lines = buildSampleInvoiceRows();
    const report = runInvoiceAudit(lines, rateCard, {
      fileName: "nov-invoice.csv",
      auditDate: new Date().toISOString().slice(0, 10),
    });

    expect(report.summary.totalLinesScanned).toBe(12);
    expect(report.summary.findingsCount).toBeGreaterThanOrEqual(8);

    const ruleCodes = new Set(report.findings.map((f) => f.ruleCode));
    expect(ruleCodes.has("RATE_CREEP")).toBe(true);
    expect(ruleCodes.has("DIM_OVERCHARGE")).toBe(true);
    expect(ruleCodes.has("PHANTOM_FEE")).toBe(true);
    expect(ruleCodes.has("DUPLICATE_CHARGE")).toBe(true);
    expect(ruleCodes.has("SURCHARGE_CAP")).toBe(true);
    expect(ruleCodes.has("LATE_GSR")).toBe(true);

    // Check Pick rate creep ($1.42 vs $1.25 = $0.17)
    const pickFinding = report.findings.find(
      (f) => f.ruleCode === "RATE_CREEP" && f.chargeCategory === "Pick"
    );
    expect(pickFinding?.overchargeAmount).toBe(0.17);

    // Check Storage rate creep (180 * 1.10 = 198 vs 180 * 0.85 = 153 -> $45.00)
    const storageFinding = report.findings.find(
      (f) => f.ruleCode === "RATE_CREEP" && f.chargeCategory === "Storage"
    );
    expect(storageFinding?.overchargeAmount).toBe(45);

    // Check GSR refund ($68.50 + $84.20)
    expect(report.summary.byRule.LATE_GSR.count).toBe(2);
    expect(report.summary.byRule.LATE_GSR.amount).toBe(152.7);

    // Check phantom fees ($295 + $150 = $445)
    expect(report.summary.byRule.PHANTOM_FEE.count).toBe(2);
    expect(report.summary.byRule.PHANTOM_FEE.amount).toBe(445);

    // Check urgency detection (invDateRecent is 24 days old -> 6 days left <= 7)
    expect(report.summary.urgentFindingsCount).toBeGreaterThan(0);
  });

  it("caps line-level leakage so total leakage never exceeds line billed value", () => {
    const rateCard = PRESET_RATE_CARDS[0];
    const report = runInvoiceAudit(
      [
        {
          id: "cap-test",
          rowNumber: 1,
          invoiceNumber: "INV-99",
          invoiceDate: "2026-12-10",
          orderId: "ORD-99",
          trackingNumber: "1Z99",
          chargeCategory: "Shipping",
          description: "Express parcel",
          serviceLevel: "FedEx Priority Overnight",
          quantity: 1,
          unitRate: 50,
          billedAmount: 50,
          actualWeightLbs: 1,
          billedWeightLbs: 10,
          lengthIn: 10,
          widthIn: 10,
          heightIn: 5,
          promisedDeliveryDate: "2026-12-08",
          actualDeliveryDate: "2026-12-09",
        },
      ],
      rateCard,
      { auditDate: "2026-12-15" }
    );

    expect(report.summary.totalLeakage).toBe(50);
    expect(report.summary.totalExpected).toBe(0);
  });

  it("handles CSV export -> parse -> auto-detect -> audit roundtrip", () => {
    const lines = buildSampleInvoiceRows();
    const csvText = generateSampleCsvString(lines);
    const parsed = parseCsvText(csvText);

    expect(parsed.errors).toHaveLength(0);
    expect(parsed.rows).toHaveLength(12);

    const mapping = autoDetectColumnMapping(parsed.headers);
    expect(mapping.invoiceNumber).toBe("invoice_number");
    expect(mapping.billedAmount).toBe("billed_amount");
    expect(mapping.trackingNumber).toBe("tracking_number");

    const remapped = mapCsvRowsToInvoiceLines(parsed.rows, mapping);
    const report = runInvoiceAudit(remapped, PRESET_RATE_CARDS[0]);
    expect(report.summary.findingsCount).toBeGreaterThanOrEqual(8);
  });

  it("generates formal dispute email and CSV schedule", () => {
    const rateCard = PRESET_RATE_CARDS[0];
    const report = runInvoiceAudit(buildSampleInvoiceRows(), rateCard);
    const email = generateDisputeEmail(report, rateCard, report.findings, "Alex Chen", "Acme Goods");
    const csv = generateDisputeCsv(report.findings);

    expect(email).toContain("Formal Billing Dispute & Credit Request");
    expect(email).toContain(rateCard.contractRef);
    expect(email).toContain("Alex Chen");
    expect(csv).toContain("CreditRequested");
    expect(csv).toContain("INV-2026-8841");
  });

  it("normalizes categories and computes UTC dates reliably", () => {
    expect(normalizeChargeCategory("Add'l Pick Fee")).toBe("Additional Pick");
    expect(normalizeChargeCategory("DAS Extended")).toBe("Delivery Area Surcharge");
    expect(addDaysUtc("2026-01-15", 30)).toBe("2026-02-14");
    expect(diffDaysUtc("2026-02-10", "2026-02-14")).toBe(4);
  });
});
