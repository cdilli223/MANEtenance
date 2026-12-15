import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAccessMode } from "@/lib/access";
import { ReportMap } from "./ReportMap";

export default function Home() {
  return <Suspense fallback={<main className="report-page">Loading campus map…</main>}><AuthenticatedMap /></Suspense>;
}

async function AuthenticatedMap() {
  await connection();
  const access = await getAccessMode();
  if (!access) redirect("/sign-in");
  return <ReportMap isGuest={access === "guest"} />;
}
