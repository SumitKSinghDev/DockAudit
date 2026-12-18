import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-slate-950 text-slate-300 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600/20 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-white">DockAudit</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Flat-rate 3PL and parcel invoice auditing for e-commerce brands. Catch rate creep,
              DIM inflation, and phantom fees—keep 100% of every credit recovered.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/app" className="hover:text-white transition-colors">
                  Invoice Audit Workspace
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Flat-Rate Pricing
                </Link>
              </li>
              <li>
                <Link href="/app?sample=1" className="hover:text-white transition-colors">
                  Interactive Live Demo
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Free Tools
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/tools/dim-weight-calculator"
                  className="hover:text-white transition-colors"
                >
                  DIM Weight &amp; Surcharge Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/dispute-letter-generator"
                  className="hover:text-white transition-colors"
                >
                  3PL Dispute Email Generator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Guides &amp; Playbooks
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/guides/shipbob-invoice-audit-checklist"
                  className="hover:text-white transition-colors"
                >
                  3PL Invoice Audit Checklist
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/fedex-ups-dim-weight-errors"
                  className="hover:text-white transition-colors"
                >
                  FedEx &amp; UPS DIM Weight Traps
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/3pl-contract-red-flags"
                  className="hover:text-white transition-colors"
                >
                  7 Red Flags in 3PL Rate Cards
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} DockAudit. Built for DTC &amp; Logistics Finance Teams.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="hover:text-slate-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/refund-policy" className="hover:text-slate-300 transition-colors">
              Refund Policy
            </Link>
            <a
              href="mailto:support@dockaudit.com"
              className="hover:text-slate-300 transition-colors"
            >
              support@dockaudit.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
