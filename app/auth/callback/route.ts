import { NextResponse, type NextRequest } from "next/server";
import { createAuthClient, isAuthConfigured } from "@/lib/supabase/server";
import { isColumbiaEmail, isEligibleColumbiaUser } from "@/lib/supabase/columbiaEmail";
import { clearGuestSession } from "@/lib/access";

export async function GET(request: NextRequest) {
    const { searchParams } = request.nextUrl;
    const redirectTo = (path: string) => new NextResponse(null, {
        status: 303,
        headers: { Location: path, "Cache-Control": "no-store" },
    });

    if (searchParams.get("error") === "access_denied" && !searchParams.has("error_code")) {
        return redirectTo("/sign-in?error=google");
    }

    const code = searchParams.get("code");
    if (searchParams.has("error") || !code || !isAuthConfigured()) {
        return redirectTo("/sign-in?error=confirmation");
    }

    // Commit the exchanged session only by returning this response after validation.
    const sessionResponse = redirectTo("/");
    const supabase = await createAuthClient({
        setCookies(cookiesToSet, headers) {
            for (const { name, value, options } of cookiesToSet) {
                sessionResponse.cookies.set(name, value, options);
            }
            for (const [name, value] of Object.entries(headers)) {
                sessionResponse.headers.set(name, value);
            }
        },
    });

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
        console.error("Supabase auth callback failed", { code: error.code, status: error.status });
        return redirectTo("/sign-in?error=confirmation");
    }
    if (!isColumbiaEmail(data.user?.email)) {
        return redirectTo("/sign-in?error=domain");
    }
    if (!isEligibleColumbiaUser(data.user)) {
        return redirectTo("/sign-in?error=unconfirmed");
    }
    await clearGuestSession();
    return sessionResponse;
}
