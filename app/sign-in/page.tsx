import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createAuthClient, isAuthConfigured } from "@/lib/supabase/server";

async function signIn(formData: FormData) {
    "use server";

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    if (!email || !password) redirect("/sign-in?error=1");

    const supabase = await createAuthClient({ writable: true });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        if (error.code === "invalid_credentials") redirect("/sign-in?error=1");
        console.error("Supabase sign-in failed", { code: error.code, status: error.status });
        redirect("/sign-in?error=service");
    }

    redirect("/");
}

type SignInProps = PageProps<"/sign-in">;

async function SignInError({ searchParams }: SignInProps) {
    const { error } = await searchParams;

    if (error === "1") return <p role="alert">Couldn’t sign in. Check your email and password, then try again.</p>;
    if (error === "service") return <p role="alert">Sign-in is unavailable. Please try again later.</p>;
    return null;
}

export default function SignInPage(props: SignInProps) {
    const configured = isAuthConfigured();
    return (
        <main className="mx-auto w-full max-w-sm space-y-4 px-4 py-12">
            <h1 className="text-2xl font-semibold">Sign in</h1>
            <Suspense fallback={null}>
                <SignInError {...props} />
            </Suspense>

            {!configured && <p role="alert">Sign-in is unavailable. The administrator must configure Supabase Auth.</p>}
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
                <button className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50" type="submit" disabled={!configured}>
                    Sign in
                </button>
            </form>
        </main>
    );
}