import "server-only";

import { createLocalReportStore } from "./localReportStore";
import { createReport, type Report, type ReportInput } from "./report";
import { createSupabaseReportStore } from "./supabaseReportStore";
import type { ReportStore } from "./store";

export type ReportDestination = "supabase" | "local" | "prototype";

function getConfiguredReportStore(): { store: ReportStore; destination: "supabase" | "local" } | null {
  const projectUrl = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (projectUrl && serviceRoleKey) {
    return {
      store: createSupabaseReportStore({ projectUrl, serviceRoleKey }),
      destination: "supabase",
    };
  }

  if (process.env.NODE_ENV !== "production") {
    return { store: createLocalReportStore(), destination: "local" };
  }

  return null;
}

/** Validate and persist one report, falling back gracefully in prototype mode. */
export async function saveReportInput(input: ReportInput): Promise<{
  report: Report;
  reference: string;
  destination: ReportDestination;
}> {
  const report = createReport(input);
  const reference = report.id.slice(0, 8).toUpperCase();
  const configured = getConfiguredReportStore();

  if (!configured) {
    return { report, reference, destination: "prototype" };
  }

  try {
    await configured.store.save(report);
    return { report, reference, destination: configured.destination };
  } catch (err) {
    // In prototype mode (without Supabase), never fail the demo if local disk
    // storage is unavailable or read-only.
    if (configured.destination === "local") {
      console.warn("Local report file save skipped; using prototype confirmation.", err);
      return { report, reference, destination: "prototype" };
    }
    throw err;
  }
}
