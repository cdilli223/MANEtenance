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
                <button
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                    type="submit"
                >
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-5"
                    >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 7l5 5-5 5M21 12H9" />
                    </svg>
                    Sign out
                </button>
                <Link className="underline" href="/account">
                    Cancel
                </Link>
            </form>
        </main>
    );
}