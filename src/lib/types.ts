export type ChargeCategory =
  | "Pick"
  | "Additional Pick"
  | "Pack"
  | "Shipping"
  | "Fuel Surcharge"
  | "Residential Surcharge"
  | "Delivery Area Surcharge"
  | "Storage"
  | "Receiving"
  | "Accessorial";

export type AuditRuleCode =
  | "RATE_CREEP"
  | "DIM_OVERCHARGE"
  | "PHANTOM_FEE"
  | "DUPLICATE_CHARGE"
  | "SURCHARGE_CAP"
  | "LATE_GSR";

export type FindingSeverity = "critical" | "high" | "medium";

export type FindingStatus = "flagged" | "disputed" | "credited" | "dismissed";

export interface RateCard {
  id: string;
  name: string;
  providerName: string;
  providerEmail: string;
  contractRef: string;
  disputeWindowDays: number;
  dimDivisor: number;
  basePickFee: number;
  additionalPickFee: number;
  packFee: number;
  storagePerPalletDay: number;
  receivingPerPallet: number;
  fuelSurchargeCapPct: number;
  residentialSurchargeCap: number;
  dasSurchargeCap: number;
  allowedCategories: ChargeCategory[];
  blockedFeeKeywords: string[];
  gsrEligibleServices: string[];
  toleranceDollars: number;
}

export interface InvoiceLineItem {
  id: string;
  rowNumber: number;
  invoiceNumber: string;
  invoiceDate: string; // YYYY-MM-DD
  orderId: string;
  trackingNumber: string;
  chargeCategory: string;
  description: string;
  serviceLevel: string;
  quantity: number;
  unitRate: number;
  billedAmount: number;
  actualWeightLbs?: number;
  billedWeightLbs?: number;
  lengthIn?: number;
  widthIn?: number;
  heightIn?: number;
  baseFreightCharge?: number;
  fuelSurchargeAmount?: number;
  residentialFeeAmount?: number;
  dasFeeAmount?: number;
  promisedDeliveryDate?: string; // YYYY-MM-DD
  actualDeliveryDate?: string; // YYYY-MM-DD
}

export interface AuditFinding {
  id: string;
  lineId: string;
  rowNumber: number;
  ruleCode: AuditRuleCode;
  ruleLabel: string;
  severity: FindingSeverity;
  title: string;
  explanation: string;
  contractReference: string;
  invoiceNumber: string;
  invoiceDate: string;
  orderId: string;
  trackingNumber: string;
  chargeCategory: string;
  expectedAmount: number;
  billedAmount: number;
  overchargeAmount: number;
  disputeDeadline: string; // YYYY-MM-DD
  daysRemaining: number;
  isUrgent: boolean;
  isExpired: boolean;
  status: FindingStatus;
}

export interface AuditSummary {
  totalLinesScanned: number;
  totalBilled: number;
  totalExpected: number;
  totalLeakage: number;
  leakageRatePct: number;
  findingsCount: number;
  urgentFindingsCount: number;
  urgentLeakageAmount: number;
  byRule: Record<
    AuditRuleCode,
    {
      count: number;
      amount: number;
      label: string;
    }
  >;
}

export interface AuditReport {
  id: string;
  createdAt: string;
  auditDate: string;
  fileName: string;
  rateCardId: string;
  rateCardName: string;
  providerName: string;
  summary: AuditSummary;
  findings: AuditFinding[];
}

export interface ColumnMapping {
  invoiceNumber: string;
  invoiceDate: string;
  orderId: string;
  trackingNumber: string;
  chargeCategory: string;
  description: string;
  serviceLevel: string;
  quantity: string;
  unitRate: string;
  billedAmount: string;
  actualWeightLbs: string;
  billedWeightLbs: string;
  lengthIn: string;
  widthIn: string;
  heightIn: string;
  baseFreightCharge: string;
  fuelSurchargeAmount: string;
  residentialFeeAmount: string;
  dasFeeAmount: string;
  promisedDeliveryDate: string;
  actualDeliveryDate: string;
}
