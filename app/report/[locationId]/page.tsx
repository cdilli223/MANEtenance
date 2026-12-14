import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getLocation, LOCATIONS } from "@/lib/locations";
import { getReportableAreaLabels, getReportableResourceKind } from "@/lib/reports/report";
import { getAuthenticatedUser, isAuthConfigured } from "@/lib/supabase/server";
import { ReportForm } from "./ReportForm";

export function generateStaticParams() {
  return LOCATIONS.map((location) => ({ locationId: location.id }));
}

type ReportPageProps = PageProps<"/report/[locationId]">;

export default function ReportPage(props: ReportPageProps) {
  return (
    <Suspense fallback={<main className="report-page"><div className="report-loading">Opening report form…</div></main>}>
      <ReportContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ReportContent({ params, searchParams }: Pick<ReportPageProps, "params" | "searchParams">) {
  await connection();
  if (!isAuthConfigured() || !await getAuthenticatedUser()) redirect("/sign-in");
  const { locationId } = await params;
  const query = await searchParams;
  const rawResource = Array.isArray(query.resource) ? query.resource[0] : query.resource;
  const location = getLocation(locationId);
  if (!location) notFound();

  // Never trust a query string to choose a reportable item. Only preselect a
  // resource that belongs to this location's canonical resource list.
  const initialAppliance = rawResource && location.appliances.includes(rawResource) ? rawResource : undefined;
  const rawArea = Array.isArray(query.area) ? query.area[0] : query.area;
  const initialArea = initialAppliance && rawArea && getReportableAreaLabels(location.id, initialAppliance).includes(rawArea)
    ? rawArea
    : undefined;
  const resourceKind = initialAppliance ? getReportableResourceKind(initialAppliance) : undefined;
  const floor = initialAppliance?.match(/lerner\s+(\d+)/i)?.[1];

  return (
    <main className="report-page">
      <div className="report-shell">
        <nav className="report-topline" aria-label="Report navigation">
          <Link href="/" className="report-back">← Campus map</Link>
          <Link href="/" className="report-wordmark"><span>MANEtenance</span><i>COLUMBIA CARES</i></Link>
        </nav>

        <div className="report-layout">
          <section className="report-intro">
            <span className="report-kicker">{floor ? `LER / 0${floor}` : "FACILITIES SUPPORT"} · REPORT AN ISSUE</span>
            <h1>Help us keep<br />{location.name} running.</h1>
            <p>Tell us what needs attention and the Columbia facilities team can follow up.</p>

            <div className="report-selection">
              <span className="report-selection-icon" aria-hidden="true">{resourceKind === "Printer" ? "P" : resourceKind === "Water fountain" ? "W" : resourceKind === "Bathroom" ? "R" : "+"}</span>
              <div>
                <small>YOU’RE REPORTING</small>
                <strong>{initialAppliance ?? "Choose a resource"}</strong>
                <span>{[resourceKind, initialArea].filter(Boolean).join(" · ") || "Select a facility or resource"}</span>
              </div>
              {floor && <b className="report-floor-badge">FLOOR {floor}</b>}
            </div>

            <Link href="/" className="report-map-hint">{location.id === "lerner-hall" ? "← Return to the floor map to choose an area" : "← Return to the campus map"}</Link>
          </section>

          <section className="report-form-card" aria-labelledby="report-form-title">
            <header className="report-card-heading">
              <div>
                <span className="report-kicker">01 / REPORT DETAILS</span>
                <h2 id="report-form-title">What happened?</h2>
              </div>
              <span className="report-required-note">* REQUIRED</span>
            </header>
            <ReportForm key={JSON.stringify([location.id, initialAppliance, initialArea])} locationId={location.id} appliances={location.appliances} initialAppliance={initialAppliance} initialArea={initialArea} />
          </section>
        </div>

        <footer className="report-footer"><span>MANE-TENANCE · COLUMBIA UNIVERSITY</span><span>THANK YOU FOR CARING FOR CAMPUS ✳</span></footer>
      </div>
    </main>
  );
}
