/**
 * Server Action that handles report form submissions.
 *
 * "use server" makes every exported async function here callable from the
 * browser as a POST endpoint. Treat all arguments as untrusted input:
 * anyone can call it directly, not just through our form. That's why all
 * validation lives in createReport() rather than in the form.
 */
"use server";

import { ReportValidationError, type ReportInput } from "@/lib/reports/report";
import { saveReportInput } from "@/lib/reports/service";
import { getAccessMode, startGuestSession } from "@/lib/access";
import { isAuthConfigured } from "@/lib/supabase/server";
import { STARS_PER_REPORT, type RewardReportEntry } from "@/lib/rewards";

/** What the action returns to the form after each submission (read via useActionState). */
export type SubmitReportState = {
  status: "idle" | "success" | "error";
  /** Shown under the submit button or on the confirmation screen. */
  message: string;
  reference?: string;
  /** Sent back on success so the client can credit profile points and show the receipt screen. */
  report?: RewardReportEntry;
  /**
   * Sent back only on error so the form can refill what the user typed.
   * (React clears the form after every submission.)
   */
  values?: ReportInput;
};

/**
 * Validates and saves a report from the form's FormData.
 *
 * The signature (previousState, formData) is required by React's
 * useActionState. We don't need the previous state, hence `_prev`.
 */
export async function submitReport(
  _prev: SubmitReportState,
  formData: FormData,
): Promise<SubmitReportState> {
  const values: ReportInput = {
    name: String(formData.get("name") ?? "").trim(),
    uni: String(formData.get("uni") ?? "").trim(),
    locationId: String(formData.get("locationId") ?? "").trim(),
    appliance: String(formData.get("appliance") ?? "").trim(),
    area: String(formData.get("area") ?? "").trim(),
    issueType: String(formData.get("issueType") ?? "").trim(),
    description: String(formData.get("description") ?? ""),
  };

  if (!await getAccessMode()) {
    if (!isAuthConfigured()) {
      await startGuestSession();
    } else {
      return {
        status: "error",
        message: "Please sign in or continue as a guest before submitting a report.",
        values,
      };
    }
  }

  try {
    const result = await saveReportInput(values);
    return {
      status: "success",
      message:
        result.destination === "supabase"
          ? "Your report has been saved."
          : "Prototype report saved and points added to your profile.",
      reference: result.reference,
      report: {
        id: result.report.id,
        reference: result.reference,
        name: result.report.name,
        uni: result.report.uni,
        locationId: result.report.locationId,
        locationName: result.report.locationName,
        appliance: result.report.appliance,
        area: result.report.area,
        issueType: result.report.issueType,
        createdAt: result.report.createdAt,
        starsEarned: STARS_PER_REPORT,
      },
    };
  } catch (err) {
    if (err instanceof ReportValidationError) {
      return { status: "error", message: err.issues.join("; "), values };
    }
    console.error("Failed to save report", err);
    return { status: "error", message: "Something went wrong saving your report.", values };
  }
}
