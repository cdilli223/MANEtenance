/**
 * Home page (/): Interactive Columbia University Morningside Campus Map,
 * scaled to fit cleanly inside the viewport without scrolling.
 * Clicking any building opens the report-issue modal popup directly over the map.
 */
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createAuthClient } from "@/lib/supabase/server";
import { ReportMap } from "./ReportMap";

async function HomeAccountNavigation() {
  await connection();

  let signedIn = false;
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.getUser();
    signedIn = !error && Boolean(data.user);
  }

  return (
    <nav aria-label="Account actions" className="ml-auto flex flex-wrap justify-end gap-2">
      {signedIn && (
        <Link
          href="/account"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-columbia-light bg-surface px-4 text-sm font-semibold text-columbia-navy hover:bg-columbia-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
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
            <circle cx="12" cy="8" r="3" />
            <path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
          </svg>
          Account
        </Link>
      )}
      <Link
        href={signedIn ? "/sign-out" : "/sign-in"}
        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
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
          {signedIn ? (
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 7l5 5-5 5M21 12H9" />
          ) : (
            <>
              <path d="M10 17l5-5-5-5M3 12h12" />
              <path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" />
            </>
          )}
        </svg>
        {signedIn ? "Sign out" : "Sign in"}
      </Link>
    </nav>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-0 flex-1 flex-col items-center gap-2 overflow-hidden bg-[#F4F9FD] px-3 py-2.5 font-sans text-black dark:bg-black dark:text-zinc-50 sm:px-6 sm:py-3">
      <div className="flex w-full max-w-4xl shrink-0 flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Select a location to report a problem</h1>
        <Suspense fallback={null}>
          <HomeAccountNavigation />
        </Suspense>
      </div>
      <ReportMap />
    </main>
  );
}
