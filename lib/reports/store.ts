import type { Report } from "./report";

/**
 * Where reports get saved.
 *
 * Code that submits reports (app/report/actions.ts) depends only on this
 * interface, not on a specific backend:
 *   - localReportStore.ts: writes .txt files to reporting_tests/ during local development
 *   - supabaseReportStore.ts: inserts into public.reports through Supabase REST
 */
export interface ReportStore {
  /**
   * Persists an already-validated report.
   * @returns where it was stored (a file path, a database row id, ...), for logging.
   * @throws if the report could not be saved.
   */
  save(report: Report): Promise<string>;
}
