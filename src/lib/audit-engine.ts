import {
  AuditFinding,
  AuditReport,
  AuditRuleCode,
  AuditSummary,
  ChargeCategory,
  FindingSeverity,
  InvoiceLineItem,
  RateCard,
} from "./types";

const RULE_LABELS: Record<AuditRuleCode, string> = {
  RATE_CREEP: "Contract Rate Creep",
  DIM_OVERCHARGE: "DIM Weight Overcharge",
  PHANTOM_FEE: "Uncontracted / Phantom Fee",
  DUPLICATE_CHARGE: "Duplicate Billing",
  SURCHARGE_CAP: "Surcharge Cap Breach",
  LATE_GSR: "Late Delivery GSR Refund",
};

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function parseUtcDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    return new Date(Date.UTC(year, month, day));
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

export function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDaysUtc(dateStr: string, days: number): string {
  const parsed = parseUtcDate(dateStr);
  if (!parsed) return dateStr;
  parsed.setUTCDate(parsed.getUTCDate() + days);
  return formatUtcDate(parsed);
}

export function diffDaysUtc(fromStr: string, toStr: string): number {
  const from = parseUtcDate(fromStr);
  const to = parseUtcDate(toStr);
  if (!from || !to) return 0;
  return Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}

export function normalizeChargeCategory(raw: string, description = ""): ChargeCategory {
  const combined = `${raw} ${description}`.toLowerCase();
  if (combined.includes("additional pick") || combined.includes("extra pick") || combined.includes("add'l pick")) {
    return "Additional Pick";
  }
  if (combined.includes("pick") && !combined.includes("pack")) {
    return "Pick";
  }
  if (combined.includes("pack") || combined.includes("kitting") || combined.includes("mailer")) {
    return "Pack";
  }
  if (combined.includes("fuel")) {
    return "Fuel Surcharge";
  }
  if (combined.includes("residential")) {
    return "Residential Surcharge";
  }
  if (combined.includes("delivery area") || /\bdas\b/.test(combined)) {
    return "Delivery Area Surcharge";
  }
  if (combined.includes("storage") || combined.includes("pallet-day") || combined.includes("bin")) {
    return "Storage";
  }
  if (combined.includes("receiving") || combined.includes("putaway") || combined.includes("inbound")) {
    return "Receiving";
  }
  if (
    combined.includes("ship") ||
    combined.includes("freight") ||
    combined.includes("parcel") ||
    combined.includes("ground") ||
    combined.includes("air") ||
    combined.includes("overnight") ||
    combined.includes("2day")
  ) {
    return "Shipping";
  }
  return "Accessorial";
}

function getContractRateForCategory(category: ChargeCategory, rateCard: RateCard): number | null {
  switch (category) {
    case "Pick":
      return rateCard.basePickFee > 0 ? rateCard.basePickFee : null;
    case "Additional Pick":
      return rateCard.additionalPickFee > 0 ? rateCard.additionalPickFee : null;
    case "Pack":
      return rateCard.packFee > 0 ? rateCard.packFee : null;
    case "Storage":
      return rateCard.storagePerPalletDay > 0 ? rateCard.storagePerPalletDay : null;
    case "Receiving":
      return rateCard.receivingPerPallet > 0 ? rateCard.receivingPerPallet : null;
    default:
      return null;
  }
}

function buildDeadlineMeta(invoiceDate: string, windowDays: number, auditDateStr: string) {
  const disputeDeadline = addDaysUtc(invoiceDate, windowDays);
  const daysRemaining = diffDaysUtc(auditDateStr, disputeDeadline);
  return {
    disputeDeadline,
    daysRemaining,
    isExpired: daysRemaining < 0,
    isUrgent: daysRemaining >= 0 && daysRemaining <= 7,
  };
}

function severityFromAmount(amount: number, isUrgent: boolean): FindingSeverity {
  if (amount >= 50 || (isUrgent && amount >= 15)) return "critical";
  if (amount >= 10) return "high";
  return "medium";
}

export function runInvoiceAudit(
  lines: InvoiceLineItem[],
  rateCard: RateCard,
  options?: {
    fileName?: string;
    auditDate?: string;
  }
): AuditReport {
  const auditDate = options?.auditDate || formatUtcDate(new Date());
  const fileName = options?.fileName || "uploaded-invoice.csv";
  const findings: AuditFinding[] = [];
  const lineMaxLeakage = new Map<string, { billedCap: number; totalFlagged: number }>();

  const seenPickOrders = new Set<string>();
  const seenChargeKeys = new Set<string>();

  let totalBilled = 0;

  for (const line of lines) {
    const lineInlineExtras =
      (line.fuelSurchargeAmount || 0) +
      (line.residentialFeeAmount || 0) +
      (line.dasFeeAmount || 0);
    // Avoid double-counting if billedAmount already includes inline extras or only represents base freight
    const lineTotalExposure = roundMoney(
      line.billedAmount +
        (line.baseFreightCharge !== undefined &&
        Math.abs(line.billedAmount - line.baseFreightCharge) <= 0.05
          ? lineInlineExtras
          : 0)
    );
    totalBilled = roundMoney(totalBilled + lineTotalExposure);

    const normalizedCategory = normalizeChargeCategory(line.chargeCategory, line.description);
    const deadlineMeta = buildDeadlineMeta(line.invoiceDate, rateCard.disputeWindowDays, auditDate);

    const pushFinding = (
      ruleCode: AuditRuleCode,
      title: string,
      explanation: string,
      contractReference: string,
      expectedAmount: number,
      billedAmount: number,
      overchargeAmount: number
    ) => {
      const cleanOvercharge = roundMoney(Math.max(0, overchargeAmount));
      if (cleanOvercharge <= rateCard.toleranceDollars) return;

      findings.push({
        id: `${line.id}-${ruleCode}-${findings.length + 1}`,
        lineId: line.id,
        rowNumber: line.rowNumber,
        ruleCode,
        ruleLabel: RULE_LABELS[ruleCode],
        severity: severityFromAmount(cleanOvercharge, deadlineMeta.isUrgent),
        title,
        explanation,
        contractReference,
        invoiceNumber: line.invoiceNumber,
        invoiceDate: line.invoiceDate,
        orderId: line.orderId,
        trackingNumber: line.trackingNumber,
        chargeCategory: normalizedCategory,
        expectedAmount: roundMoney(expectedAmount),
        billedAmount: roundMoney(billedAmount),
        overchargeAmount: cleanOvercharge,
        ...deadlineMeta,
        status: "flagged",
      });

      const current = lineMaxLeakage.get(line.id) || {
        billedCap: lineTotalExposure,
        totalFlagged: 0,
      };
      current.totalFlagged = roundMoney(current.totalFlagged + cleanOvercharge);
      lineMaxLeakage.set(line.id, current);
    };

    // Rule 1: Phantom / Uncontracted Fees
    const lowerDesc = `${line.chargeCategory} ${line.description}`.toLowerCase();
    const matchedKeyword = rateCard.blockedFeeKeywords.find((kw) =>
      lowerDesc.includes(kw.toLowerCase())
    );
    const isDisallowedAccessorial =
      normalizedCategory === "Accessorial" &&
      !rateCard.allowedCategories.includes("Accessorial");

    if (matchedKeyword || isDisallowedAccessorial) {
      pushFinding(
        "PHANTOM_FEE",
        matchedKeyword
          ? `Blocked uncontracted fee ("${matchedKeyword}")`
          : "Unapproved accessorial line item",
        `Line item "${line.description || line.chargeCategory}" is not permitted under ${rateCard.contractRef}.`,
        `${rateCard.contractRef} — Approved Fee Schedule`,
        0,
        line.billedAmount,
        line.billedAmount
      );
      continue;
    }

    // Rule 2: Duplicate Billing
    const orderKey = line.orderId.trim().toUpperCase();
    const trackingKey = line.trackingNumber.trim().toUpperCase();
    if (normalizedCategory === "Pick" && orderKey) {
      const pickKey = `${orderKey}::PICK`;
      if (seenPickOrders.has(pickKey)) {
        pushFinding(
          "DUPLICATE_CHARGE",
          `Duplicate first-unit pick fee on ${line.orderId}`,
          `Order ${line.orderId} was billed multiple base Pick fees (${line.description}).`,
          `${rateCard.contractRef} — Single Base Pick Per Order`,
          0,
          line.billedAmount,
          line.billedAmount
        );
        continue;
      }
      seenPickOrders.add(pickKey);
    }

    if (trackingKey) {
      const dupKey = `${trackingKey}::${normalizedCategory}::${line.billedAmount.toFixed(2)}`;
      if (seenChargeKeys.has(dupKey)) {
        pushFinding(
          "DUPLICATE_CHARGE",
          `Duplicate ${normalizedCategory} charge on tracking ${line.trackingNumber}`,
          `Identical ${normalizedCategory} charge ($${line.billedAmount.toFixed(2)}) appeared more than once for tracking ${line.trackingNumber}.`,
          `${rateCard.contractRef} — Duplicate Invoice Protection`,
          0,
          line.billedAmount,
          line.billedAmount
        );
        continue;
      }
      seenChargeKeys.add(dupKey);
    }

    // Rule 3: Contract Rate Creep (Pick / Additional Pick / Pack / Storage / Receiving)
    const contractedUnit = getContractRateForCategory(normalizedCategory, rateCard);
    if (contractedUnit !== null && line.quantity > 0) {
      const effectiveUnit = line.unitRate > 0 ? line.unitRate : line.billedAmount / line.quantity;
      const expectedTotal = roundMoney(contractedUnit * line.quantity);
      const diff = roundMoney(line.billedAmount - expectedTotal);
      if (diff > rateCard.toleranceDollars) {
        pushFinding(
          "RATE_CREEP",
          `${normalizedCategory} billed at $${effectiveUnit.toFixed(2)} vs $${contractedUnit.toFixed(2)} contracted`,
          `Billed ${line.quantity} unit(s) at $${effectiveUnit.toFixed(2)} ($${line.billedAmount.toFixed(2)}), exceeding contracted rate of $${contractedUnit.toFixed(2)} ($${expectedTotal.toFixed(2)}).`,
          `${rateCard.contractRef} — ${normalizedCategory} Rate Schedule`,
          expectedTotal,
          line.billedAmount,
          diff
        );
      }
    }

    // Rule 4: Guaranteed Service Refund (GSR) — Late Express / Air Delivery
    let isFullGsrRefund = false;
    if (
      normalizedCategory === "Shipping" &&
      line.promisedDeliveryDate &&
      line.actualDeliveryDate
    ) {
      const daysLate = diffDaysUtc(line.promisedDeliveryDate, line.actualDeliveryDate);
      const serviceLower = (line.serviceLevel || "").toLowerCase();
      const gsrEligible = rateCard.gsrEligibleServices.some((svc) =>
        serviceLower.includes(svc.toLowerCase())
      );
      if (daysLate > 0 && gsrEligible) {
        isFullGsrRefund = true;
        pushFinding(
          "LATE_GSR",
          `${line.serviceLevel} delivered ${daysLate} day(s) late — 100% GSR`,
          `Guaranteed delivery on ${line.promisedDeliveryDate} arrived ${line.actualDeliveryDate} (${daysLate} day late). Eligible for 100% carrier money-back guarantee.`,
          `${rateCard.contractRef} — Carrier Service Guarantee (GSR)`,
          0,
          line.billedAmount,
          line.billedAmount
        );
      }
    }

    // Rule 5: Dimensional (DIM) Weight Overcharge
    if (
      normalizedCategory === "Shipping" &&
      !isFullGsrRefund &&
      line.lengthIn &&
      line.widthIn &&
      line.heightIn &&
      line.billedWeightLbs &&
      line.billedWeightLbs > 0
    ) {
      const cubicInches = line.lengthIn * line.widthIn * line.heightIn;
      const contractDimWeight = Math.ceil(cubicInches / rateCard.dimDivisor);
      const actualCeil = Math.ceil(line.actualWeightLbs || 0);
      const expectedBillableWeight = Math.max(actualCeil, contractDimWeight);

      if (line.billedWeightLbs > expectedBillableWeight) {
        const freightBasis = line.baseFreightCharge ?? line.billedAmount;
        const estimatedOvercharge = roundMoney(
          freightBasis * ((line.billedWeightLbs - expectedBillableWeight) / line.billedWeightLbs)
        );
        const expectedFreight = roundMoney(freightBasis - estimatedOvercharge);
        pushFinding(
          "DIM_OVERCHARGE",
          `Billed ${line.billedWeightLbs} lb vs ${expectedBillableWeight} lb (DIM ${rateCard.dimDivisor})`,
          `Carton ${line.lengthIn}×${line.widthIn}×${line.heightIn}" (${cubicInches} cu in) ÷ ${rateCard.dimDivisor} divisor = ${contractDimWeight} lb DIM (actual ${line.actualWeightLbs ?? 0} lb), yet billed at ${line.billedWeightLbs} lb.`,
          `${rateCard.contractRef} — DIM Divisor ${rateCard.dimDivisor}`,
          expectedFreight,
          freightBasis,
          estimatedOvercharge
        );
      }
    }

    // Rule 6: Surcharge Caps (Fuel, Residential, DAS)
    if (!isFullGsrRefund) {
      if (
        normalizedCategory === "Shipping" &&
        line.fuelSurchargeAmount !== undefined &&
        line.baseFreightCharge &&
        line.baseFreightCharge > 0
      ) {
        const maxFuel = roundMoney(
          line.baseFreightCharge * (rateCard.fuelSurchargeCapPct / 100)
        );
        if (line.fuelSurchargeAmount - maxFuel > rateCard.toleranceDollars) {
          const actualPct = (line.fuelSurchargeAmount / line.baseFreightCharge) * 100;
          pushFinding(
            "SURCHARGE_CAP",
            `Fuel surcharge ${actualPct.toFixed(1)}% exceeds ${rateCard.fuelSurchargeCapPct}% cap`,
            `Fuel surcharge of $${line.fuelSurchargeAmount.toFixed(2)} on $${line.baseFreightCharge.toFixed(2)} base freight exceeds contract cap of ${rateCard.fuelSurchargeCapPct}% ($${maxFuel.toFixed(2)}).`,
            `${rateCard.contractRef} — Fuel Surcharge Cap`,
            maxFuel,
            line.fuelSurchargeAmount,
            line.fuelSurchargeAmount - maxFuel
          );
        }
      }

      if (
        normalizedCategory === "Shipping" &&
        line.residentialFeeAmount !== undefined &&
        line.residentialFeeAmount - rateCard.residentialSurchargeCap > rateCard.toleranceDollars
      ) {
        pushFinding(
          "SURCHARGE_CAP",
          `Residential surcharge $${line.residentialFeeAmount.toFixed(2)} exceeds $${rateCard.residentialSurchargeCap.toFixed(2)} cap`,
          `Inline residential fee of $${line.residentialFeeAmount.toFixed(2)} exceeds contracted cap of $${rateCard.residentialSurchargeCap.toFixed(2)}.`,
          `${rateCard.contractRef} — Residential Surcharge Cap`,
          rateCard.residentialSurchargeCap,
          line.residentialFeeAmount,
          line.residentialFeeAmount - rateCard.residentialSurchargeCap
        );
      }

      if (
        normalizedCategory === "Shipping" &&
        line.dasFeeAmount !== undefined &&
        line.dasFeeAmount - rateCard.dasSurchargeCap > rateCard.toleranceDollars
      ) {
        pushFinding(
          "SURCHARGE_CAP",
          `DAS surcharge $${line.dasFeeAmount.toFixed(2)} exceeds $${rateCard.dasSurchargeCap.toFixed(2)} cap`,
          `Delivery Area Surcharge of $${line.dasFeeAmount.toFixed(2)} exceeds contracted cap of $${rateCard.dasSurchargeCap.toFixed(2)}.`,
          `${rateCard.contractRef} — DAS Surcharge Cap`,
          rateCard.dasSurchargeCap,
          line.dasFeeAmount,
          line.dasFeeAmount - rateCard.dasSurchargeCap
        );
      }

      if (
        normalizedCategory === "Residential Surcharge" &&
        line.billedAmount - rateCard.residentialSurchargeCap > rateCard.toleranceDollars
      ) {
        pushFinding(
          "SURCHARGE_CAP",
          `Residential surcharge $${line.billedAmount.toFixed(2)} exceeds $${rateCard.residentialSurchargeCap.toFixed(2)} cap`,
          `Standalone residential surcharge exceeds contracted cap of $${rateCard.residentialSurchargeCap.toFixed(2)}.`,
          `${rateCard.contractRef} — Residential Surcharge Cap`,
          rateCard.residentialSurchargeCap,
          line.billedAmount,
          line.billedAmount - rateCard.residentialSurchargeCap
        );
      }

      if (
        normalizedCategory === "Delivery Area Surcharge" &&
        line.billedAmount - rateCard.dasSurchargeCap > rateCard.toleranceDollars
      ) {
        pushFinding(
          "SURCHARGE_CAP",
          `DAS surcharge $${line.billedAmount.toFixed(2)} exceeds $${rateCard.dasSurchargeCap.toFixed(2)} cap`,
          `Standalone Delivery Area Surcharge exceeds contracted cap of $${rateCard.dasSurchargeCap.toFixed(2)}.`,
          `${rateCard.contractRef} — DAS Surcharge Cap`,
          rateCard.dasSurchargeCap,
          line.billedAmount,
          line.billedAmount - rateCard.dasSurchargeCap
        );
      }
    }
  }

  // Cap total leakage per line so we never overstate recovery beyond what was actually billed
  let totalLeakage = 0;
  for (const entry of lineMaxLeakage.values()) {
    totalLeakage = roundMoney(
      totalLeakage + Math.min(entry.billedCap, entry.totalFlagged)
    );
  }

  const byRule = (Object.keys(RULE_LABELS) as AuditRuleCode[]).reduce(
    (acc, code) => {
      acc[code] = { count: 0, amount: 0, label: RULE_LABELS[code] };
      return acc;
    },
    {} as AuditSummary["byRule"]
  );

  let urgentFindingsCount = 0;
  let urgentLeakageAmount = 0;

  for (const f of findings) {
    byRule[f.ruleCode].count += 1;
    byRule[f.ruleCode].amount = roundMoney(byRule[f.ruleCode].amount + f.overchargeAmount);
    if (f.isUrgent) {
      urgentFindingsCount += 1;
      urgentLeakageAmount = roundMoney(urgentLeakageAmount + f.overchargeAmount);
    }
  }

  const totalExpected = roundMoney(Math.max(0, totalBilled - totalLeakage));
  const leakageRatePct =
    totalBilled > 0 ? Math.round((totalLeakage / totalBilled) * 1000) / 10 : 0;

  return {
    id: `audit-${Date.now()}`,
    createdAt: new Date().toISOString(),
    auditDate,
    fileName,
    rateCardId: rateCard.id,
    rateCardName: rateCard.name,
    providerName: rateCard.providerName,
    summary: {
      totalLinesScanned: lines.length,
      totalBilled,
      totalExpected,
      totalLeakage,
      leakageRatePct,
      findingsCount: findings.length,
      urgentFindingsCount,
      urgentLeakageAmount,
      byRule,
    },
    findings,
  };
}
