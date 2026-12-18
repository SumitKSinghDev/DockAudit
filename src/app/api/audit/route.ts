import { NextResponse } from "next/server";
import { runInvoiceAudit } from "@/lib/audit-engine";
import { PRESET_RATE_CARDS } from "@/lib/presets";
import { InvoiceLineItem, RateCard } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      lines?: InvoiceLineItem[];
      rateCard?: RateCard;
      fileName?: string;
    };

    if (!Array.isArray(body.lines) || body.lines.length === 0) {
      return NextResponse.json(
        { error: "Request must include a non-empty lines array." },
        { status: 400 }
      );
    }

    const rateCard = body.rateCard || PRESET_RATE_CARDS[0];
    const report = runInvoiceAudit(body.lines, rateCard, {
      fileName: body.fileName || "api-audit.csv",
    });

    return NextResponse.json({ ok: true, report });
  } catch {
    return NextResponse.json({ error: "Invalid audit payload." }, { status: 400 });
  }
}
