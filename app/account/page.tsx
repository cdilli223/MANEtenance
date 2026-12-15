import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getAccessMode } from "@/lib/access";
import { getAuthenticatedUser, isAuthConfigured } from "@/lib/supabase/server";
import { AccountProfileClient } from "./AccountProfileClient";

async function AccountDetails() {
  await connection();

  const access = await getAccessMode();
  if (!access) redirect("/sign-in");

  if (access === "guest") {
    return <AccountProfileClient isGuest email={null} serverRewardsCount={0} />;
  }

  if (!isAuthConfigured()) redirect("/sign-in");
  const user = await getAuthenticatedUser();
  if (!user) redirect("/sign-in");

  const storedRewards: unknown = user.app_metadata.rewards_count;
  const serverRewardsCount =
    typeof storedRewards === "number" && Number.isSafeInteger(storedRewards) && storedRewards >= 0
      ? storedRewards
      : 0;

  return (
    <AccountProfileClient
      isGuest={false}
      email={user.email ?? null}
      serverRewardsCount={serverRewardsCount}
    />
  );
}

export default function AccountPage() {
  return (
    <main className="report-page">
      <div className="report-shell submitted-shell">
        <nav className="report-topline" aria-label="Account navigation">
          <Link href="/" className="report-back">← Back to home</Link>
          <Link href="/" className="report-wordmark">
            <span>MANEtenance</span>
            <i>COLUMBIA CARES</i>
          </Link>
        </nav>

        <div className="submitted-center">
          <section
            aria-labelledby="account-heading"
            className="report-form-card mx-auto w-full max-w-lg"
          >
            <header className="report-card-heading">
              <div>
                <span className="report-kicker">CAMPUS PROFILE</span>
                <h1
                  id="account-heading"
                  className="mt-2 font-mono text-sm leading-relaxed uppercase text-[#315c51] sm:text-base"
                >
                  Your profile
                </h1>
              </div>
            </header>
            <Suspense fallback={<p className="text-sm font-medium text-[#627b70]">Loading your profile…</p>}>
              <AccountDetails />
            </Suspense>
          </section>
        </div>

        <footer className="report-footer">
          <span>MANE-TENANCE · COLUMBIA UNIVERSITY</span>
          <span>THANK YOU FOR CARING FOR CAMPUS ✳</span>
        </footer>
      </div>
    </main>
  );
}
