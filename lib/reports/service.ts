import "server-only";

import { createLocalReportStore } from "./localReportStore";
import { createReport, type ReportInput } from "./report";
import { createSupabaseReportStore } from "./supabaseReportStore";
import type { ReportStore } from "./store";

export type ReportDestination = "supabase" | "local";

function getReportStore(): { store: ReportStore; destination: ReportDestination } {
  const projectUrl = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (projectUrl || serviceRoleKey) {
    if (!projectUrl || !serviceRoleKey) {
      throw new Error("Set both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to enable report storage.");
    }
    return {
      store: createSupabaseReportStore({ projectUrl, serviceRoleKey }),
      destination: "supabase",
    };
  }

  if (process.env.NODE_ENV !== "production") {
    return { store: createLocalReportStore(), destination: "local" };
  }

  throw new Error("Report storage is not configured.");
}

/** Validate and persist one report through the configured server-side store. */
export async function saveReportInput(input: ReportInput) {
  const report = createReport(input);
  const { store, destination } = getReportStore();
  await store.save(report);

  return {
    reference: report.id.slice(0, 8).toUpperCase(),
    destination,
  };
}
