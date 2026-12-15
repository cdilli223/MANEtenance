"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import {
  DESCRIPTION_MAX_LENGTH,
  ISSUE_TYPES,
  NAME_MAX_LENGTH,
  getReportableResourceKind,
  type ReportableResourceKind,
} from "@/lib/reports/report";
import { awardReportStars, STARS_PER_REPORT } from "@/lib/rewards";
import { submitReport, type SubmitReportState } from "../actions";

const initialState: SubmitReportState = { status: "idle", message: "" };

type Props = {
  locationId: string;
  appliances: readonly string[];
  initialAppliance?: string;
  initialArea?: string;
};

const resourceKindLabel: Record<ReportableResourceKind, string> = {
  Printer: "Printer",
  "Water fountain": "Water fountain",
  Bathroom: "Bathroom",
  General: "Facility",
};

export function ReportForm({ locationId, appliances, initialAppliance, initialArea }: Props) {
  const router = useRouter();

  const handleSubmit = async (
    prev: SubmitReportState,
    formData: FormData,
  ): Promise<SubmitReportState> => {
    try {
      const result = await submitReport(prev, formData);
      if (result.status === "success" && result.report) {
        awardReportStars(result.report);
        const params = new URLSearchParams({
          ref: result.reference ?? result.report.id.slice(0, 8).toUpperCase(),
          location: result.report.locationName,
          resource: result.report.appliance,
          issue: result.report.issueType ?? "",
          points: String(result.report.starsEarned),
        });
        if (result.report.area) {
          params.set("area", result.report.area);
        }
        router.push(`/report/submitted?${params.toString()}`);
      }
      return result;
    } catch (err) {
      console.error("Report submission failed", err);
      return {
        status: "error",
        message: "Unable to submit right now. Please try again.",
        values: {
          name: String(formData.get("name") ?? ""),
          uni: String(formData.get("uni") ?? ""),
          locationId: String(formData.get("locationId") ?? ""),
          appliance: String(formData.get("appliance") ?? ""),
          area: String(formData.get("area") ?? ""),
          issueType: String(formData.get("issueType") ?? ""),
          description: String(formData.get("description") ?? ""),
        },
      };
    }
  };

  const [state, formAction, pending] = useActionState(handleSubmit, initialState);
  return (
    <ReportFields
      key={JSON.stringify([locationId, initialAppliance, initialArea, state.values])}
      locationId={locationId}
      appliances={appliances}
      initialAppliance={initialAppliance}
      initialArea={initialArea}
      state={state}
      formAction={formAction}
      pending={pending}
    />
  );
}

function ReportFields({ locationId, appliances, initialAppliance, initialArea, state, formAction, pending }: Props & {
  state: SubmitReportState;
  formAction: (formData: FormData) => void;
  pending: boolean;
}) {
  const values = state.values;
  const [selectedAppliance, setSelectedAppliance] = useState(values?.appliance ?? initialAppliance ?? "");
  const [selectedArea, setSelectedArea] = useState(values?.area ?? initialArea ?? "");
  const [selectedIssue, setSelectedIssue] = useState(values?.issueType ?? "");
  const resourceKind = selectedAppliance ? getReportableResourceKind(selectedAppliance) ?? "General" : undefined;
  const issueOptions = resourceKind ? ISSUE_TYPES[resourceKind] : [];

  if (state.status === "success") {
    return (
      <section className="report-success" aria-live="polite">
        <span className="report-success-mark" aria-hidden="true">✓</span>
        <span className="report-kicker">REPORT SUBMITTED · +{state.report?.starsEarned ?? STARS_PER_REPORT} ★ XP</span>
        <h2>Thanks for submitting!</h2>
        <p>{state.message}</p>
        {state.reference && (
          <div className="report-reference">
            <small>REFERENCE</small>
            <strong>{state.reference}</strong>
          </div>
        )}
        <Link className="report-submit report-return" href="/">Back to home</Link>
      </section>
    );
  }

  return (
    <form action={formAction} className="report-form">
      <input type="hidden" name="locationId" value={locationId} />
      <input type="hidden" name="area" value={selectedArea} />

      <div className="report-fields-two">
        <label className="report-field">
          <span>Your name <i>REQUIRED</i></span>
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={NAME_MAX_LENGTH}
            defaultValue={values?.name}
            placeholder="Name"
            className="report-input"
          />
        </label>
        <label className="report-field">
          <span>Columbia UNI <i>REQUIRED</i></span>
          <input
            name="uni"
            required
            maxLength={10}
            pattern=" *[A-Za-z]{2,3}[0-9]{1,4} *"
            title="Enter 2–3 letters followed by 1–4 digits (e.g. abc1234)"
            autoCapitalize="none"
            autoComplete="username"
            defaultValue={values?.uni}
            placeholder="abc1234"
            className="report-input"
          />
        </label>
      </div>

      <label className="report-field">
        <span>Resource <i>REQUIRED</i></span>
        <select
          key={values?.appliance ?? initialAppliance ?? "empty"}
          name="appliance"
          required
          value={selectedAppliance}
          onChange={(event) => {
            setSelectedAppliance(event.target.value);
            setSelectedArea("");
            setSelectedIssue("");
          }}
          className="report-input"
        >
          <option value="" disabled>Select a facility or resource</option>
          {appliances.map((appliance) => <option key={appliance} value={appliance}>{appliance}</option>)}
        </select>
      </label>

      <label className="report-field">
        <span>What needs attention? <i>REQUIRED</i></span>
        <select
          key={`${selectedAppliance}-${values?.issueType ?? ""}`}
          name="issueType"
          required
          value={selectedIssue}
          onChange={(event) => setSelectedIssue(event.target.value)}
          disabled={!resourceKind}
          className="report-input"
        >
          <option value="" disabled>{resourceKind ? `Choose a ${resourceKindLabel[resourceKind].toLowerCase()} issue` : "Choose a resource first"}</option>
          {issueOptions.map((issue) => <option key={issue} value={issue}>{issue}</option>)}
        </select>
      </label>

      <label className="report-field">
        <span>Details <i>OPTIONAL</i></span>
        <textarea
          name="description"
          rows={4}
          maxLength={DESCRIPTION_MAX_LENGTH}
          defaultValue={values?.description}
          placeholder="Add a short description or tell us what you noticed."
          className="report-input report-textarea"
        />
        <small className="report-field-note">Up to {DESCRIPTION_MAX_LENGTH} characters. Please avoid including sensitive information.</small>
      </label>

      {state.status === "error" && <p className="report-feedback report-error" role="alert">{state.message}</p>}

      <button type="submit" disabled={pending} className="report-submit">
        <span>{pending ? "Sending report…" : `Send report (+${STARS_PER_REPORT} ★)`}</span>
        <b aria-hidden="true">↗</b>
      </button>
      <p className="report-privacy-note">Prototype mode: your report is saved and awards +{STARS_PER_REPORT} ★ XP to your profile.</p>
    </form>
  );
}
