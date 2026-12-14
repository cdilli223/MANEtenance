import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createAuthClient } from "@/lib/supabase/server";

async function signOut() {
    "use server";

    const supabase = await createAuthClient({ writable: true });
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) redirect("/sign-out?error=1");

    redirect("/");
}

type SignOutProps = PageProps<"/sign-out">;

async function SignOutError({ searchParams }: SignOutProps) {
    const { error } = await searchParams;
    return error === "1" ? <p role="alert">Couldn’t sign out. Please try again.</p> : null;
}

export default function SignOutPage(props: SignOutProps) {
    return (
        <main className="mx-auto w-full max-w-sm space-y-4 px-4 py-12">
            <h1 className="text-2xl font-semibold">Sign out</h1>
            <p>Sign out of MANEtenance on this browser?</p>

            <Suspense fallback={null}>
                <SignOutError {...props} />
            </Suspense>

            <form action={signOut} className="flex items-center gap-4">
                <button className="rounded bg-blue-700 px-4 py-2 text-white" type="submit">
                    Sign out
                </button>
                <Link className="underline" href="/account">
                    Cancel
                </Link>
            </form>
        </main>
    );
}