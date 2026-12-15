import Link from "next/link";
import { Suspense } from "react";
import { SubmittedCard } from "./SubmittedCard";

export default function ReportSubmittedPage() {
  return (
    <main className="report-page">
      <div className="report-shell submitted-shell">
        <nav className="report-topline" aria-label="Confirmation navigation">
          <Link href="/" className="report-back">← Back to home</Link>
          <Link href="/" className="report-wordmark">
            <span>MANEtenance</span>
            <i>COLUMBIA CARES</i>
          </Link>
        </nav>

        <div className="submitted-center">
          <Suspense
            fallback={
              <section className="report-form-card submitted-card">
                <p className="submitted-subtitle">Loading confirmation…</p>
              </section>
            }
          >
            <SubmittedCard />
          </Suspense>
        </div>

        <footer className="report-footer">
          <span>MANE-TENANCE · COLUMBIA UNIVERSITY</span>
          <span>THANK YOU FOR CARING FOR CAMPUS ✳</span>
        </footer>
      </div>
    </main>
  );
}
