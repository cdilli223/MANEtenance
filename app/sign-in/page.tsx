import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { createAuthClient, isAuthConfigured } from "@/lib/supabase/server";
import { getAuthCallbackUrl } from "@/lib/supabase/callbackUrl";
import { isColumbiaEmail, isEligibleColumbiaUser } from "@/lib/supabase/columbiaEmail";
import { clearGuestSession, startGuestSession } from "@/lib/access";
import { PixelLion } from "../components/PixelLion";
import "./sign-in.css";

async function signIn(formData: FormData) {
    "use server";

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    if (!email || !password) redirect("/sign-in?error=1");
    if (!isColumbiaEmail(email)) redirect("/sign-in?error=domain");

    const supabase = await createAuthClient({ writable: true });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        if (error.code === "invalid_credentials") redirect("/sign-in?error=1");
        if (error.code === "email_not_confirmed") redirect("/sign-in?error=unconfirmed");
        console.error("Supabase sign-in failed", { code: error.code, status: error.status });
        redirect("/sign-in?error=service");
    }

    if (!isColumbiaEmail(data.user?.email)) redirect("/sign-in?error=domain");
    if (!isEligibleColumbiaUser(data.user)) redirect("/sign-in?error=unconfirmed");
    await clearGuestSession();
    redirect("/");
}

async function continueAsGuest() {
    "use server";
    await startGuestSession();
    redirect("/");
}

async function signInWithGoogle() {
    "use server";

    const redirectTo = getAuthCallbackUrl();
    if (!isAuthConfigured() || !redirectTo) redirect("/sign-in?error=google");

    const supabase = await createAuthClient({ writable: true });
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo, queryParams: { hd: "columbia.edu" } },
    });
    if (error || !data.url) {
        console.error("Supabase Google sign-in failed", { code: error?.code, status: error?.status });
        redirect("/sign-in?error=google");
    }

    redirect(data.url);
}

type SignInProps = PageProps<"/sign-in">;

async function SignInError({ searchParams }: SignInProps) {
    const { error, registered } = await searchParams;

    if (error === "1") return <p role="alert">Couldn’t sign in. Check your email and password, then try again.</p>;
    if (error === "domain") return <p role="alert">Use a Columbia email address ending in @columbia.edu.</p>;
    if (error === "unconfirmed") return <p role="alert">Confirm your email before signing in.</p>;
    if (error === "confirmation") return <p role="alert">The sign-in link could not be completed. Try signing in or creating your account again.</p>;
    if (error === "google") return <p role="alert">Google sign-in couldn’t be completed. Try again with your Columbia account.</p>;
    if (error === "service") return <p role="alert">Sign-in is unavailable. Please try again later.</p>;
    if (registered === "1") return <p role="status">If this email can be registered, check your inbox for a confirmation link. Open it in this browser.</p>;
    return null;
}

export default function SignInPage(props: SignInProps) {
    const configured = isAuthConfigured();
    const googleConfigured = configured && Boolean(getAuthCallbackUrl());
    return (
        <main className="sign-in-page">
            <section className="sign-in-content" aria-labelledby="sign-in-title">
                <div className="sign-in-hero">
                    <div className="sign-in-sky" aria-hidden="true"><i /><i /><i /></div>
                    <div className="sign-in-heroContent">
                        <div className="sign-in-mascot"><PixelLion /></div>
                        <p className="sign-in-eyebrow">COLUMBIA CARES</p>
                        <h1 id="sign-in-title"><span>MANE</span>tenance</h1>
                        <p className="sign-in-tagline">Fix campus, one tap at a time.</p>
                    </div>
                </div>
                <form action={continueAsGuest}>
                    <button className="sign-in-guest" type="submit">
                        <span className="sign-in-guestIcon" aria-hidden="true">✦</span>
                        <span><b>Explore as a guest</b><small>No account needed to report an issue</small></span>
                        <em aria-hidden="true">›</em>
                    </button>
                </form>
                <p className="sign-in-guestNote">Guest reports require your name and Columbia UNI.</p>
                <div className="sign-in-divider"><span>OR SIGN IN</span></div>
                <div className="sign-in-card">
                    <div className="sign-in-cardHeading"><h2>Welcome back!</h2><span>SIGN IN</span></div>
                    <p className="sign-in-hint">Use your @columbia.edu email to sign in.</p>
                    <div className="sign-in-message">
                        <Suspense fallback={null}><SignInError {...props} /></Suspense>
                        {!configured && <p role="alert">Sign-in is unavailable. The administrator must configure Supabase Auth.</p>}
                        {configured && !googleConfigured && <p role="alert">Google sign-in requires the app URL to be configured.</p>}
                    </div>
                    <form action={signInWithGoogle} className="sign-in-form sign-in-google-form">
                        <button type="submit" disabled={!googleConfigured}>Continue with Google</button>
                    </form>
                    <form action={signIn} className="sign-in-form">
                        <label>
                            Email
                            <input name="email" type="email" autoComplete="email" placeholder="you@columbia.edu" required />
                        </label>
                        <label>
                            Password
                            <input name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required />
                        </label>
                        <button type="submit" disabled={!configured}>Sign in <span aria-hidden="true">→</span></button>
                    </form>
                </div>
                <p className="sign-in-signup">New to MANEtenance? <Link href="/sign-up">Create an account</Link></p>
            </section>
        </main>
    );
}
