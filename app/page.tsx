/**
 * Home page (/): the map. Users pick a location here, which takes them to
 * /report/<locationId> to fill out a report.
 */
import Link from "next/link";
import { ReportMap } from "./ReportMap";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center gap-6 bg-zinc-50 px-4 py-16 font-sans text-black dark:bg-black dark:text-zinc-50">
        <Link
            href="/sign-in"
            className="absolute top-4 right-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
            >
                <path d="M10 17l5-5-5-5M3 12h12" />
                <path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" />
            </svg>
            Sign in
        </Link>
        <h1 className="text-2xl font-semibold">Select a location to report a problem</h1>
      <ReportMap />
    </main>
  );
}
