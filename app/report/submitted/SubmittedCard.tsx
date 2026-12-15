"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
  getRewardsServerSnapshot,
  getRewardsSnapshot,
  STARS_PER_REPORT,
  subscribeRewards,
} from "@/lib/rewards";

export function SubmittedCard() {
  const searchParams = useSearchParams();
  const rewards = useSyncExternalStore(
    subscribeRewards,
    getRewardsSnapshot,
    getRewardsServerSnapshot,
  );

  const reference = searchParams.get("ref") || rewards.history[0]?.reference;
  const location = searchParams.get("location") || rewards.history[0]?.locationName;
  const resource = searchParams.get("resource") || rewards.history[0]?.appliance;
  const area = searchParams.get("area") || rewards.history[0]?.area;
  const issue = searchParams.get("issue") || rewards.history[0]?.issueType;
  const rawPoints = Number(searchParams.get("points"));
  const pointsEarned =
    Number.isFinite(rawPoints) && rawPoints > 0 ? Math.floor(rawPoints) : STARS_PER_REPORT;

  return (
    <section
      className="report-form-card submitted-card"
      aria-labelledby="submitted-heading"
      aria-live="polite"
    >
      <span className="report-success-mark submitted-mark" aria-hidden="true">✓</span>
      <span className="report-kicker">REPORT SUBMITTED</span>
      <h1 id="submitted-heading" className="submitted-title">
        Thanks for submitting!
      </h1>
      <p className="submitted-subtitle">
        Your facilities report has been saved in prototype mode. Thank you for helping keep Columbia campus running smoothly.
      </p>

      <div className="submitted-xp-banner">
        <div className="submitted-xp-earned">
          <span className="submitted-xp-badge">+{pointsEarned} ★ XP</span>
          <strong>Points added to your profile</strong>
        </div>
        <span className="submitted-xp-total">
          Profile balance: <b>★ {rewards.stars.toLocaleString()} XP</b>
        </span>
      </div>

      {(location || resource || issue || reference) && (
        <dl className="submitted-details">
          {location && (
            <div>
              <dt>BUILDING</dt>
              <dd>{location}</dd>
            </div>
          )}
          {resource && (
            <div>
              <dt>RESOURCE</dt>
              <dd>{area ? `${resource} · ${area}` : resource}</dd>
            </div>
          )}
          {issue && (
            <div>
              <dt>ISSUE</dt>
              <dd>{issue}</dd>
            </div>
          )}
          {reference && (
            <div>
              <dt>REFERENCE</dt>
              <dd className="submitted-ref">{reference}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="submitted-actions">
        <Link href="/" className="report-submit report-return">
          <span>Back to home</span>
          <b aria-hidden="true">→</b>
        </Link>
        <Link href="/account" className="submitted-secondary-link">
          View my profile &amp; rewards ({rewards.stars.toLocaleString()} ★ XP)
        </Link>
      </div>
    </section>
  );
}
