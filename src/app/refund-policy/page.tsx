import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: "DockAudit subscription cancellation and 14-day refund policy.",
};

export default function RefundPolicyPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <article className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
              Refund &amp; Cancellation Policy
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Effective Date: December 18, 2026 &bull; DockAudit
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. Anytime Cancellation</h2>
            <p>
              You may cancel your DockAudit subscription at any time from your billing portal or by
              emailing{" "}
              <a
                href="mailto:support@dockaudit.com"
                className="font-semibold text-emerald-700 hover:underline"
              >
                support@dockaudit.com
              </a>
              . Your plan will remain active through the end of your current paid billing period,
              and you will not be billed again.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. 14-Day Money-Back Guarantee</h2>
            <p>
              If you subscribe to a paid plan (Growth Brand or Scale &amp; Agency) and do not find
              value from your invoice audits within the first 14 days of your initial charge,
              contact{" "}
              <a
                href="mailto:support@dockaudit.com"
                className="font-semibold text-emerald-700 hover:underline"
              >
                support@dockaudit.com
              </a>{" "}
              with your receipt email for a full refund—no questions asked.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. Processing Time</h2>
            <p>
              Approved refunds are initiated immediately through our Merchant of Record payment
              processor and typically appear on your statement within 5–10 business days.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
