/**
 * Server Action that handles report form submissions.
 *
 * "use server" makes every exported async function here callable from the
 * browser as a POST endpoint. Treat all arguments as untrusted input:
 * anyone can call it directly, not just through our form. That's why all
 * validation lives in createReport() rather than in the form.
 *
 */
"use server";

import { ReportValidationError, type ReportInput } from "@/lib/reports/report";
import { saveReportInput } from "@/lib/reports/service";
import { getAuthenticatedUser, isAuthConfigured } from "@/lib/supabase/server";

/** What the action returns to the form after each submission (read via useActionState). */
export type SubmitReportState = {
  status: "idle" | "success" | "error";
  /** Shown under the submit button. */
  message: string;
  reference?: string;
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
 * Expected form fields: name, uni, locationId, appliance, description.
 */
export async function submitReport(
  _prev: SubmitReportState,
  formData: FormData,
): Promise<SubmitReportState> {
  // formData.get() returns null for missing fields; String() normalizes to "".
  const values: ReportInput = {
    name: String(formData.get("name") ?? ""),
    uni: String(formData.get("uni") ?? ""),
    locationId: String(formData.get("locationId") ?? ""),
    appliance: String(formData.get("appliance") ?? ""),
    area: String(formData.get("area") ?? ""),
    issueType: String(formData.get("issueType") ?? ""),
    description: String(formData.get("description") ?? ""),
  };

  if (!isAuthConfigured()) {
    return { status: "error", message: "Sign-in is unavailable. Please contact the administrator.", values };
  }
  if (!await getAuthenticatedUser()) {
    return { status: "error", message: "Please sign in before submitting a report.", values };
  }

  try {
    const result = await saveReportInput(values);
    return {
      status: "success",
      message: result.destination === "supabase"
        ? "Your report has been sent to the facilities team."
        : "Demo report saved locally. Configure Supabase to send it to the facilities team.",
      reference: result.reference,
    };
  } catch (err) {
    // Bad input: show the user exactly what to fix.
    if (err instanceof ReportValidationError) {
      return { status: "error", message: err.issues.join("; "), values };
    }
    // Anything else (disk/database failure) is our fault. Log the details on
    // the server, but don't leak internals to the user.
    console.error("Failed to save report", err);
    return { status: "error", message: "Something went wrong saving your report.", values };
  }
}
