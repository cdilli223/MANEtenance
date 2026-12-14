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

    return (
        <div className="space-y-4">
            <dl>
                <dt className="font-medium">Email</dt>
                <dd>{user.email ?? "Unavailable"}</dd>
            </dl>
            <Link className="underline" href="/sign-out">
                Sign out
            </Link>
        </div>
    );
}

export default function AccountPage() {
    return (
        <main className="mx-auto w-full max-w-sm space-y-4 px-4 py-12">
            <h1 className="text-2xl font-semibold">Your account</h1>
            <Suspense fallback={<p>Loading your account…</p>}>
                <AccountDetails />
            </Suspense>
        </main>
    );
}