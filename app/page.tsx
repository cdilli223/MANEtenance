import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAuthenticatedUser, isAuthConfigured } from "@/lib/supabase/server";
import { ReportMap } from "./ReportMap";

export default function Home() {
  return <Suspense fallback={<main className="report-page">Loading campus map…</main>}><AuthenticatedMap /></Suspense>;
}

async function AuthenticatedMap() {
  await connection();
  if (!isAuthConfigured() || !await getAuthenticatedUser()) redirect("/sign-in");
  return <ReportMap />;
}
