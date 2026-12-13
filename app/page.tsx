/**
 * Home page (/): Interactive Columbia University Morningside Campus Map,
 * scaled to fit cleanly inside the viewport without scrolling.
 * Clicking any building opens the report-issue modal popup directly over the map.
 */
import { ReportMap } from "./ReportMap";

export default function Home() {
  return (
    <main className="flex min-h-0 flex-1 flex-col items-center overflow-hidden bg-[#F4F9FD] px-3 py-2.5 sm:px-6 sm:py-3">
      <ReportMap />
    </main>
  );
}
