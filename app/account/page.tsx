import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createAuthClient } from "@/lib/supabase/server";

async function AccountDetails() {
    await connection();

    const supabase = await createAuthClient();
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error || !user) redirect("/sign-in");

    const storedRewards: unknown = user.app_metadata.rewards_count;
    const rewardCount = storedRewards ?? 0;
    const rewardsAvailable =
        typeof rewardCount === "number" && Number.isSafeInteger(rewardCount) && rewardCount >= 0
            ? rewardCount.toLocaleString("en-US")
            : "Unavailable";

    return (
        <div className="space-y-6 p-5 sm:p-6">
            <dl className="space-y-5">
                <div>
                    <dt className="text-sm font-medium text-columbia-royal">Email</dt>
                    <dd className="mt-1 wrap-anywhere">{user.email ?? "Unavailable"}</dd>
                </div>
                <div className="rounded-xl border border-columbia-light bg-columbia-ice px-4 py-3">
                    <dt className="text-sm font-medium text-columbia-royal">Rewards available</dt>
                    <dd className="mt-1 wrap-anywhere text-2xl font-bold tabular-nums text-columbia-navy sm:text-3xl">
                        {rewardsAvailable}
                    </dd>
                </div>
            </dl>
            <Link
                href="/sign-out"
                className="inline-flex min-h-11 items-center rounded-lg bg-columbia-royal px-4 text-sm font-semibold text-white hover:bg-columbia-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-columbia-royal"
            >
                Sign out
            </Link>
        </div>
    );
}

export default function AccountPage() {
    return (
        <main className="min-h-0 flex-1 overflow-y-auto bg-background px-4 py-6 sm:px-6 sm:py-10">
            <div className="mx-auto w-full max-w-lg space-y-4">
                <Link
                    href="/"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-columbia-light bg-surface px-3.5 text-sm font-semibold text-columbia-royal hover:bg-columbia-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-columbia-royal"
                >
                    <span aria-hidden="true">←</span>
                    Back to map
                </Link>
                <section
                    aria-labelledby="account-heading"
                    className="rounded-2xl border border-columbia-light bg-surface shadow-sm"
                >
                    <div className="rounded-t-2xl border-b border-columbia-light bg-columbia-ice px-5 py-4 sm:px-6">
                        <h1 id="account-heading" className="font-serif text-2xl font-bold text-columbia-navy sm:text-3xl">
                            Your account
                        </h1>
                    </div>
                    <Suspense fallback={<p className="p-5 sm:p-6">Loading your account…</p>}>
                        <AccountDetails />
                    </Suspense>
                </section>
            </div>
        </main>
    );
}
