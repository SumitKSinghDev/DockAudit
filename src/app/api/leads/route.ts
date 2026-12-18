import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

interface LeadRecord {
  email: string;
  company?: string;
  source: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<LeadRecord>;
    const email = (body.email || "").trim().toLowerCase();

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid work email address." },
        { status: 400 }
      );
    }

    const record: LeadRecord = {
      email,
      company: (body.company || "").trim() || undefined,
      source: (body.source || "unknown").trim(),
      metadata: body.metadata,
      createdAt: new Date().toISOString(),
    };

    // Persist to local .data/leads.json when filesystem is writable
    try {
      const dataDir = path.join(process.cwd(), ".data");
      const filePath = path.join(dataDir, "leads.json");
      await fs.mkdir(dataDir, { recursive: true });
      let existing: LeadRecord[] = [];
      try {
        const raw = await fs.readFile(filePath, "utf8");
        existing = JSON.parse(raw) as LeadRecord[];
      } catch {
        existing = [];
      }
      existing.push(record);
      await fs.writeFile(filePath, JSON.stringify(existing, null, 2), "utf8");
    } catch {
      // Read-only serverless filesystem fallback; forward via webhook below if configured
    }

    const webhookUrl = process.env.LEAD_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      }).catch(() => undefined);
    }

    return NextResponse.json({ ok: true, lead: { email: record.email, source: record.source } });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
