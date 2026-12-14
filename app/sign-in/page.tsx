import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createAuthClient } from "@/lib/supabase/server";

async function signIn(formData: FormData) {
    "use server";

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    if (!email || !password) redirect("/sign-in?error=1");

    const supabase = await createAuthClient({ writable: true });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) redirect("/sign-in?error=1");

    redirect("/");
}

type SignInProps = PageProps<"/sign-in">;

async function SignInError({ searchParams }: SignInProps) {
    const { error } = await searchParams;

    return error === "1" ? (
        <p role="alert">
            Couldn’t sign in. Check your email and password, then try again.
        </p>
    ) : null;
}

export default function SignInPage(props: SignInProps) {
    return (
        <main className="mx-auto w-full max-w-sm space-y-4 px-4 py-12">
            <h1 className="text-2xl font-semibold">Sign in</h1>
            <Suspense fallback={null}>
                <SignInError {...props} />
            </Suspense>

            <form action={signIn} className="grid gap-4">
                <label className="grid gap-1">
                    Email
                    <input
                        className="rounded border p-2"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                    />
                </label>
                <label className="grid gap-1">
                    Password
                    <input
                        className="rounded border p-2"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                    />
                </label>
                <button className="rounded bg-blue-700 px-4 py-2 text-white" type="submit">
                    Sign in
                </button>
            </form>
        </main>
    );
}