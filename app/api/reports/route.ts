import { ReportValidationError, type ReportInput } from "@/lib/reports/report";
import { saveReportInput } from "@/lib/reports/service";
import { getAuthenticatedUser, isAuthConfigured } from "@/lib/supabase/server";

/** JSON endpoint for the web form and future mobile clients. */
export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return Response.json({ error: "Sign-in is unavailable. Please contact the administrator." }, { status: 503 });
  }
  if (!await getAuthenticatedUser()) {
    return Response.json({ error: "Sign in before submitting a report." }, { status: 401 });
  }
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return Response.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  const asText = (key: string) => typeof body[key] === "string" ? body[key] as string : "";
  const input: ReportInput = {
    name: asText("name"),
    uni: asText("uni"),
    locationId: asText("locationId"),
    appliance: asText("appliance"),
    area: asText("area"),
    issueType: asText("issueType"),
    description: asText("description"),
  };

  try {
    const result = await saveReportInput(input);
    return Response.json({
      reference: result.reference,
      message: result.destination === "supabase"
        ? "Your report has been sent to the facilities team."
        : "Demo report saved locally. Configure Supabase to send it to the facilities team.",
    }, { status: 201 });
  } catch (error) {
    if (error instanceof ReportValidationError) {
      return Response.json({ error: "Please correct the report details.", issues: error.issues }, { status: 400 });
    }
    console.error("Failed to save report through API", error);
    return Response.json({ error: "Unable to save your report right now." }, { status: 500 });
  }
}
