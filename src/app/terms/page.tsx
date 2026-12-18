import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "DockAudit Terms of Service for SaaS subscription and invoice auditing tools.",
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <article className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
              Terms of Service
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Effective Date: December 18, 2026 &bull; Operated by DockAudit (Sumit Kumar Singh)
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. Service Description</h2>
            <p>
              DockAudit provides B2B SaaS tools that allow e-commerce brands, logistics teams, and
              advisors to audit 3PL fulfillment and parcel carrier CSV invoices against contracted
              rate cards and generate dispute documentation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. Subscriptions &amp; Billing</h2>
            <p>
              Paid plans (Growth Brand at $79/month and Scale &amp; Agency at $199/month) are
              billed on a recurring monthly subscription basis via our authorized Merchant of
              Record payment partner. Subscriptions automatically renew unless canceled prior to
              the next billing cycle.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. User Data &amp; Accuracy</h2>
            <p>
              You retain full ownership of all invoice CSVs, rate cards, and dispute files you upload
              or generate. DockAudit calculates discrepancies deterministically based on the rate
              card parameters and invoice rows you supply; you are responsible for reviewing
              generated dispute claims prior to submitting them to your carrier or 3PL provider.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">4. Acceptable Use</h2>
            <p>
              You agree not to reverse-engineer, scrape, overload, or use DockAudit for unlawful
              purposes or fraudulent carrier claims.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">5. Limitation of Liability</h2>
            <p>
              DockAudit is provided &ldquo;as is&rdquo; without warranties of guaranteed carrier
              refund approval. To the maximum extent permitted by law, total liability is limited to
              the subscription fees paid by you in the preceding three (3) months.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">6. Contact</h2>
            <p>
              Questions regarding these Terms may be directed to{" "}
              <a
                href="mailto:support@dockaudit.com"
                className="font-semibold text-emerald-700 hover:underline"
              >
                support@dockaudit.com
              </a>
              .
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
