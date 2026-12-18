import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "dockaudit",
    timestamp: new Date().toISOString(),
  });
}
