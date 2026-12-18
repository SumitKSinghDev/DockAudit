import Papa from "papaparse";
import { AuditFinding, AuditReport, RateCard } from "./types";

export function generateDisputeEmail(
  report: AuditReport,
  rateCard: RateCard,
  selectedFindings: AuditFinding[],
  senderName = "Finance & Operations Team",
  companyName = "Our Brand"
): string {
  const active = selectedFindings.filter((f) => f.status !== "dismissed");
  const totalCredit = active.reduce((sum, f) => sum + f.overchargeAmount, 0);
  const invoices = Array.from(new Set(active.map((f) => f.invoiceNumber))).join(", ");

  const linesSummary = active
    .slice(0, 25)
    .map(
      (f, i) =>
        `${i + 1}. [${f.invoiceNumber} | Row #${f.rowNumber}] ${f.orderId || f.trackingNumber} — ${f.title}\n` +
        `   Billed: $${f.billedAmount.toFixed(2)} | Contracted: $${f.expectedAmount.toFixed(2)} | Credit Due: $${f.overchargeAmount.toFixed(2)}\n` +
        `   Basis: ${f.explanation} (${f.contractReference})`
    )
    .join("\n\n");

  const truncatedNote =
    active.length > 25
      ? `\n\n[Note: Showing top 25 of ${active.length} disputed line items. Full evidence schedule attached as CSV.]`
      : "";

  return `Subject: Formal Billing Dispute & Credit Request — Invoices: ${invoices || "Pending Review"} ($${totalCredit.toFixed(2)})

Hi ${rateCard.providerName} Billing Team,

During our scheduled invoice reconciliation against ${rateCard.contractRef}, we identified ${active.length} billing discrepancies totaling $${totalCredit.toFixed(2)} in overcharges across invoice(s): ${invoices || "attached"}.

Per the ${rateCard.disputeWindowDays}-day dispute clause in our Master Services Agreement (${rateCard.contractRef}), we are formally submitting these line items for credit memo issuance.

Summary of Disputed Items:
------------------------------------------------------------
${linesSummary || "No active discrepancies selected."}
${truncatedNote}

Total Credit Requested: $${totalCredit.toFixed(2)}

Please issue a credit memo referencing the invoice numbers above or reply within 5 business days with supporting contract documentation if any item is contested. Attached is our line-by-line CSV evidence schedule for rapid reconciliation.

Best regards,
${senderName}
${companyName}`;
}

export function generateDisputeCsv(findings: AuditFinding[]): string {
  const rows = findings.map((f) => ({
    InvoiceNumber: f.invoiceNumber,
    InvoiceDate: f.invoiceDate,
    DisputeDeadline: f.disputeDeadline,
    DaysRemaining: f.daysRemaining,
    RowNumber: f.rowNumber,
    OrderId: f.orderId,
    TrackingNumber: f.trackingNumber,
    RuleCode: f.ruleCode,
    IssueTitle: f.title,
    Category: f.chargeCategory,
    ContractReference: f.contractReference,
    BilledAmount: f.billedAmount.toFixed(2),
    ExpectedAmount: f.expectedAmount.toFixed(2),
    CreditRequested: f.overchargeAmount.toFixed(2),
    Status: f.status,
    Explanation: f.explanation,
  }));

  return Papa.unparse(rows);
}
