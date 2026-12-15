import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createAuthClient, isAuthConfigured } from "@/lib/supabase/server";
import { isColumbiaEmail, isEligibleColumbiaUser } from "@/lib/supabase/columbiaEmail";
import { clearGuestSession } from "@/lib/access";

function getCallbackUrl() {
    const siteUrl = process.env.APP_URL?.trim() || (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "");
    if (!URL.canParse(siteUrl)) return null;
    const url = new URL(siteUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    if (process.env.NODE_ENV === "production" && url.protocol !== "https:") return null;
    return new URL("/auth/callback", url).toString();
}

async function signUp(formData: FormData) {
    "use server";

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    if (!email || password.length < 6 || password !== confirmPassword) redirect("/sign-up?error=invalid");
    if (!isColumbiaEmail(email)) redirect("/sign-up?error=domain");
    const emailRedirectTo = getCallbackUrl();
    if (!isAuthConfigured() || !emailRedirectTo) redirect("/sign-up?error=service");

    const supabase = await createAuthClient({ writable: true });
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo } });
    if (error) {
        if (error.code === "weak_password" || error.code === "validation_failed") redirect("/sign-up?error=invalid");
        console.error("Supabase sign-up failed", { code: error.code, status: error.status });
        redirect("/sign-up?error=service");
    }

    if (data.session && isEligibleColumbiaUser(data.user)) {
        await clearGuestSession();
        redirect("/");
    }
    if (data.session) redirect("/sign-in?error=unconfirmed");
    redirect("/sign-in?registered=1");
}

async function SignUpError({ searchParams }: PageProps<"/sign-up">) {
    const { error } = await searchParams;
    if (error === "invalid") return <p role="alert">Check your email and use matching passwords of at least 6 characters. Your password must meet the project’s password requirements.</p>;
    if (error === "domain") return <p role="alert">Use a Columbia email address ending in @columbia.edu.</p>;
    if (error === "service") return <p role="alert">Account creation is unavailable. Please try again later.</p>;
    return null;
}

export default function SignUpPage(props: PageProps<"/sign-up">) {
    const configured = isAuthConfigured() && Boolean(getCallbackUrl());
    return (
        <main className="mx-auto w-full max-w-sm space-y-4 px-4 py-12">
            <h1 className="text-2xl font-semibold">Create an account</h1>
            <p>Use your @columbia.edu email address.</p>
            <Suspense fallback={null}><SignUpError {...props} /></Suspense>
            {!configured && <p role="alert">Account creation is unavailable. The administrator must configure authentication and the app URL.</p>}
            <form action={signUp} className="grid gap-4">
                <label className="grid gap-1">
                    Email
                    <input className="rounded border p-2" name="email" type="email" autoComplete="email" required />
                </label>
                <label className="grid gap-1">
                    Password
                    <input className="rounded border p-2" name="password" type="password" autoComplete="new-password" minLength={6} required />
                </label>
                <label className="grid gap-1">
                    Confirm password
                    <input className="rounded border p-2" name="confirmPassword" type="password" autoComplete="new-password" minLength={6} required />
                </label>
                <button className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50" type="submit" disabled={!configured}>Create account</button>
            </form>
            <p>Already have an account? <Link className="underline" href="/sign-in">Sign in</Link></p>
        </main>
    );
}
