/**
 * Report page for a single Columbia campus building: /report/<locationId>
 * (e.g. /report/butler-library). Users land here from the interactive campus map.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocation, LOCATIONS } from "@/lib/locations";
import { ReportForm } from "./ReportForm";

/** Pre-renders one page per known campus building at build time. */
export function generateStaticParams() {
  return LOCATIONS.map((l) => ({ locationId: l.id }));
}

export default async function ReportPage(
  props: PageProps<"/report/[locationId]">,
) {
  // In this Next.js version `params` is a Promise and must be awaited.
  const { locationId } = await props.params;
  const location = getLocation(locationId);
  // Unknown id (e.g. a mistyped URL) shows Next's "not found" page.
  // Note: with Cache Components enabled this streams with HTTP 200 + noindex,
  // not a 404 status. That's expected; see Next's notFound() docs.
  if (!location) notFound();

  return (
    <main className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto bg-[#F4F9FD] px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-xl">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 rounded-lg border border-[#C4DFEF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1D4F91] shadow-2xs transition-colors hover:border-[#6CACE4] hover:bg-[#EAF4FB]"
        >
          <span aria-hidden="true">←</span>
          <span>Back to Campus Map</span>
        </Link>

        <section className="overflow-hidden rounded-2xl border border-[#C4DFEF] bg-white shadow-sm">
          {/* Building Header */}
          <div className="border-b border-[#DCECF7] bg-gradient-to-br from-[#EAF4FB] via-[#F5FAFE] to-white px-6 py-5">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#B9D9EB] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4F91]">
                {location.category}
              </span>
              <span className="text-xs font-medium text-[#4A6B8A]">
                {location.zone} · Morningside Campus
              </span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#0F3566] sm:text-3xl">
              Report an Issue at {location.name}
            </h1>
            <p className="mt-1.5 text-sm text-[#416080]">{location.summary}</p>
          </div>

          {/* Report Form */}
          <div className="p-6">
            <ReportForm
              locationId={location.id}
              locationName={location.name}
              appliances={location.appliances}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
