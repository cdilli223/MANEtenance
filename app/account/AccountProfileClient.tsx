"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  getRewardsServerSnapshot,
  getRewardsSnapshot,
  redeemReward,
  REWARDS_CATALOG,
  STARS_PER_REPORT,
  subscribeRewards,
  type RedeemedRewardEntry,
} from "@/lib/rewards";

type Props = {
  isGuest: boolean;
  email: string | null;
  serverRewardsCount: number;
};

export function AccountProfileClient({ isGuest, email, serverRewardsCount }: Props) {
  const rewards = useSyncExternalStore(
    subscribeRewards,
    getRewardsSnapshot,
    getRewardsServerSnapshot,
  );
  const [justRedeemed, setJustRedeemed] = useState<RedeemedRewardEntry | null>(null);

  const totalStars = serverRewardsCount + rewards.stars;
  const displayName = rewards.name || (isGuest ? "Guest Reporter" : email ?? "Columbia Member");

  const handleRedeem = (rewardId: string) => {
    const result = redeemReward(rewardId);
    if (result.ok) {
      setJustRedeemed(result.entry);
    }
  };

  return (
    <div className="space-y-6">
      {/* Identity & Points Summary */}
      <dl className="space-y-4">
        <div className="rounded-xl border border-[#bac8ba] bg-[#fffefa] px-4 py-3">
          <dt className="report-kicker">{isGuest ? "ACCOUNT MODE" : "EMAIL"}</dt>
          <dd className="mt-2 wrap-anywhere text-base font-bold text-[#183b39]">
            {isGuest ? displayName : (email ?? "Unavailable")}
          </dd>
          <p className="mt-1 text-xs font-medium text-[#627b70]">
            {isGuest
              ? rewards.uni
                ? `Guest prototype profile · UNI: ${rewards.uni}`
                : "Guest prototype profile — submit reports to earn points."
              : "Signed-in Columbia account"}
          </p>
        </div>

        <div className="rounded-xl border-2 border-[#d8ae39] bg-[#fff0bd] px-4 py-3.5 shadow-[3px_3px_0_#315c51]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <dt className="report-kicker text-[#755d1e]">POINTS AVAILABLE</dt>
            <span className="rounded-md border border-[#d8ae39] bg-[#fdfbf2] px-2 py-0.5 text-[11px] font-bold text-[#755d1e]">
              +{STARS_PER_REPORT} ★ / report
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <dd className="wrap-anywhere text-3xl font-extrabold tabular-nums text-[#755d1e]">
              ★ {totalStars.toLocaleString("en-US")} XP
            </dd>
            <span className="text-xs font-semibold text-[#755d1e]">
              {rewards.reportsCount} {rewards.reportsCount === 1 ? "report" : "reports"} submitted
            </span>
          </div>
        </div>
      </dl>

      {/* Redeemable Rewards */}
      <div className="space-y-3">
        <p className="report-kicker">REWARDS</p>

        {justRedeemed && (
          <div
            aria-live="polite"
            className="rounded-xl border-2 border-[#315c51] bg-[#d7eed0] px-3.5 py-2.5 text-sm text-[#183b39]"
          >
            <p className="font-bold">✓ Redeemed {justRedeemed.title}!</p>
            <p className="mt-0.5 text-xs text-[#315c51]">
              Prototype voucher <b>{justRedeemed.code}</b> · −{justRedeemed.cost.toLocaleString()} ★ deducted.
            </p>
          </div>
        )}

        <div className="space-y-2.5">
          {REWARDS_CATALOG.map((reward) => {
            const canRedeem = rewards.stars >= reward.cost;
            const pct = Math.min(100, Math.round((totalStars / reward.cost) * 100));
            const remaining = Math.max(0, reward.cost - totalStars);

            return (
              <div
                key={reward.id}
                className="rounded-xl border border-[#bac8ba] bg-[#fffefa] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#183b39]">{reward.title}</p>
                    <p className="mt-0.5 text-xs text-[#627b70]">{reward.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#d8ae39] bg-[#fff0bd] px-2.5 py-0.5 text-xs font-bold text-[#755d1e]">
                    {reward.cost.toLocaleString()} ★
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e3ebe4]">
                      <div
                        className="h-full rounded-full bg-[#315c51] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-[#627b70]">
                      {canRedeem
                        ? "Ready to redeem"
                        : `${remaining.toLocaleString()} ★ more needed`}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canRedeem}
                    onClick={() => handleRedeem(reward.id)}
                    className="shrink-0 cursor-pointer rounded-lg border-2 border-[#315c51] bg-[#315c51] px-3 py-1.5 text-xs font-bold text-[#fffdf2] transition-colors hover:bg-[#244b43] disabled:cursor-not-allowed disabled:border-[#bac8ba] disabled:bg-[#eef2ec] disabled:text-[#8c9990]"
                  >
                    Redeem
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Submitted Reports */}
      <div className="space-y-2.5">
        <p className="report-kicker">RECENT REPORTS</p>
        {rewards.history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#8ca596] bg-[#f3f3e8] px-3.5 py-4 text-center text-xs font-medium text-[#627b70]">
            No reports yet — select a building on the map and submit a report to earn{" "}
            <strong className="text-[#183b39]">+{STARS_PER_REPORT} ★ XP</strong>.
          </p>
        ) : (
          <ul className="space-y-2">
            {rewards.history.slice(0, 6).map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#bac8ba] bg-[#fffefa] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#183b39]">{item.locationName}</p>
                  <p className="truncate text-[11px] text-[#627b70]">
                    {item.appliance}
                    {item.issueType ? ` · ${item.issueType}` : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-[#d8ae39] bg-[#fff0bd] px-2 py-0.5 font-bold text-[#755d1e]">
                  +{item.starsEarned} ★
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Navigation / Auth Actions */}
      <div className="flex flex-col gap-2.5 pt-1">
        <Link href="/" className="report-submit report-return no-underline">
          <span>Back to home</span>
          <b aria-hidden="true">→</b>
        </Link>
        {isGuest ? (
          <Link href="/sign-in" className="submitted-secondary-link">
            Sign in with a @columbia.edu account
          </Link>
        ) : (
          <Link href="/sign-out" className="submitted-secondary-link">
            Sign out
          </Link>
        )}
      </div>
    </div>
  );
}
