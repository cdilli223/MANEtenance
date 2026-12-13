/**
 * The facility report form. A Client Component because it uses useActionState
 * to show the result of each submission (success message or validation errors)
 * without a full page reload.
 *
 * Used both inside the interactive map's popup modal and on /report/[locationId].
 * The form still works with JavaScript disabled on the standalone route: React
 * falls back to a normal form POST to the same Server Action.
 */
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { submitReport, type SubmitReportState } from "../actions";
import { DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH } from "@/lib/reports/report";

const initialState: SubmitReportState = { status: "idle", message: "" };

// Shared styling for all text inputs, the dropdown, and the textarea.
const inputClass =
  "w-full rounded-xl border border-[#C4DFEF] bg-white px-3.5 py-2.5 text-sm text-[#0F2744] placeholder:text-[#84A1BC] transition-colors focus:border-[#1D4F91] focus:ring-2 focus:ring-[#B9D9EB] focus:outline-none";

type Props = {
  /** Which building this report is for. Submitted as a hidden field. */
  locationId: string;
  /** Human-readable building name for contextual messaging. */
  locationName: string;
  /** Reportable facilities & equipment options, from lib/locations.ts. */
  appliances: readonly string[];
  /** When rendered inside the map popup modal, closes the popup. */
  onClose?: () => void;
};

export function ReportForm({
  locationId,
  locationName,
  appliances,
  onClose,
}: Props) {
  // state:      latest SubmitReportState returned by submitReport
  // formAction: pass to <form action>; calls submitReport with the form data
  // pending:    true while a submission is in flight (disables the button)
  const [state, formAction, pending] = useActionState(
    submitReport,
    initialState,
  );

  // React clears the form after each submission. On error, the action sends
  // back what was typed; feeding it into `defaultValue` restores the fields.
  // On success `values` is undefined, so the form comes back empty.
  const v = state.values;

  return (
    <form action={formAction} className="flex w-full flex-col gap-4">
      {/* Not user-editable, but still re-validated on the server since anyone can change it. */}
      <input type="hidden" name="locationId" value={locationId} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* `required` / `maxLength` only give users quick feedback; the real checks are in createReport(). */}
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold tracking-wide text-[#1D4F91] uppercase">
            Your Name
          </span>
          <input
            name="name"
            required
            placeholder="Alex Rivera"
            maxLength={NAME_MAX_LENGTH}
            defaultValue={v?.name}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold tracking-wide text-[#1D4F91] uppercase">
            Columbia UNI
          </span>
          <input
            name="uni"
            required
            placeholder="abc1234"
            defaultValue={v?.uni}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold tracking-wide text-[#1D4F91] uppercase">
          Facility / Issue
        </span>
        {/* Unlike text inputs, a <select> doesn't pick up a changed defaultValue,
            so changing `key` remounts it to show the restored choice after an error. */}
        <select
          key={v?.appliance ?? ""}
          name="appliance"
          required
          defaultValue={v?.appliance ?? ""}
          className={inputClass}
        >
          {/* Placeholder: value="" + disabled means `required` blocks submitting without a choice. */}
          <option value="" disabled>
            Select a facility in {locationName}
          </option>
          {appliances.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold tracking-wide text-[#1D4F91] uppercase">
          Description{" "}
          <span className="font-normal text-[#6B88A6] normal-case">
            (optional)
          </span>
        </span>
        <textarea
          name="description"
          rows={3}
          placeholder="Floor, room number, and details about the issue..."
          maxLength={DESCRIPTION_MAX_LENGTH}
          defaultValue={v?.description}
          className={inputClass}
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full cursor-pointer rounded-xl bg-[#1D4F91] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0F3566] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4F91] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Submitting…" : "Submit Report"}
      </button>

      {/* aria-live makes screen readers announce the result when it appears. */}
      <div aria-live="polite">
        {state.status === "error" && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p className="font-semibold">Please fix the following:</p>
            <p className="mt-0.5">{state.message}</p>
          </div>
        )}

        {state.status === "success" && (
          <div className="flex flex-col gap-2 rounded-xl border border-[#9BCBEB] bg-[#EAF4FB] px-4 py-3.5 text-sm text-[#0F3566]">
            <p className="font-semibold text-[#1D4F91]">✓ {state.message}</p>
            <div className="pt-0.5">
              {onClose ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer text-xs font-semibold text-[#1D4F91] underline hover:text-[#0F3566]"
                >
                  Done — Back to Map
                </button>
              ) : (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4F91] underline hover:text-[#0F3566]"
                >
                  ← Return to Campus Map
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
