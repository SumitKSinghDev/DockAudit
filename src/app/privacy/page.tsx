import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How DockAudit handles invoice CSV data, browser storage, and lead emails.",
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <article className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
              Privacy Policy
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Effective Date: December 18, 2026 &bull; DockAudit
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. Information We Process</h2>
            <p>
              When you upload a CSV invoice inside the DockAudit Workspace, parsing and rate-card
              matching occur locally inside your browser session and are stored in your local
              browser storage unless you explicitly invoke an API endpoint.
            </p>
            <p>
              When you submit an email address through our calculators or resource forms, we
              collect your work email, optional brand name, and calculator context solely to deliver
              requested templates and product updates.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. Payment Processing</h2>
            <p>
              All subscription payments are processed securely by our Merchant of Record payment
              provider (Dodo Payments / Stripe). DockAudit never stores your credit card number or
              banking credentials on its servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. Data Sharing &amp; Deletion</h2>
            <p>
              We never sell your invoice data or email addresses to third parties. To request
              deletion of any lead or account record, email{" "}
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
