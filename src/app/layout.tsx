import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://dock-audit.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    google: "XFWcKXWOV6LNScubSc5l5rvlehiEuwEOWrK_lVkeh20",
  },
  title: {
    default: "DockAudit — 3PL & Parcel Invoice Audit Software | Keep 100% of Refunds",
    template: "%s | DockAudit",
  },
  description:
    "Automatically audit 3PL fulfillment and UPS/FedEx parcel invoices against your contracted rate card. Catch DIM weight inflation, rate creep, phantom fees, and late GSR refunds in seconds.",
  keywords: [
    "3PL invoice audit software",
    "parcel audit software",
    "dimensional weight overcharge calculator",
    "ShipBob invoice audit",
    "FedEx UPS late delivery refund GSR",
    "ecommerce shipping cost recovery",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "DockAudit",
    title: "DockAudit — Catch 3PL & Parcel Overcharges Before Dispute Windows Close",
    description:
      "Flat-rate 3PL & carrier invoice auditing for Shopify and DTC brands. Detect rate creep, phantom fees, DIM inflation, and GSR refunds while keeping 100% of recovered credits.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DockAudit — 3PL & Parcel Invoice Audit Software",
    description:
      "Stop losing 5–10% of fulfillment spend to silent billing errors. Audit your CSV invoice in 10 seconds.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
