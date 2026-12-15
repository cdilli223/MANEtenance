import type { Report } from "./report";
import type { ReportStore } from "./store";

type SupabaseReportStoreOptions = {
  projectUrl: string;
  serviceRoleKey: string;
};

/**
 * Server-only ReportStore that writes through Supabase's PostgREST API.
 * Keep the service-role key in server environment variables; never pass it
 * to a Client Component or prefix it with NEXT_PUBLIC_.
 */
export function createSupabaseReportStore({ projectUrl, serviceRoleKey }: SupabaseReportStoreOptions): ReportStore {
  const endpoint = new URL("/rest/v1/reports", projectUrl);

  return {
    async save(report: Report) {
      const response = await fetch(endpoint, {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          id: report.id,
          name: report.name,
          uni: report.uni,
          location_id: report.locationId,
          location_name: report.locationName,
          appliance: report.appliance,
          area: report.area ?? null,
          issue_type: report.issueType,
          description: report.description ?? null,
          created_at: report.createdAt,
        }),
      });

      if (!response.ok) {
        throw new Error(`Supabase report insert failed with status ${response.status}`);
      }

      return report.id;
    },
  };
}
