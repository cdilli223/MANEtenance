import { NextResponse, type NextRequest } from "next/server";
import { createAuthClient, isAuthConfigured } from "@/lib/supabase/server";
import { isColumbiaEmail, isEligibleColumbiaUser } from "@/lib/supabase/columbiaEmail";
import { clearGuestSession } from "@/lib/access";

export async function GET(request: NextRequest) {
    const code = request.nextUrl.searchParams.get("code");
    if (!code || !isAuthConfigured()) {
        return NextResponse.redirect(new URL("/sign-in?error=confirmation", request.url));
    }

    const supabase = await createAuthClient({ writable: true });
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
        console.error("Supabase confirmation failed", { code: error.code, status: error.status });
        return NextResponse.redirect(new URL("/sign-in?error=confirmation", request.url));
    }
    if (!isColumbiaEmail(data.user?.email)) {
        return NextResponse.redirect(new URL("/sign-in?error=domain", request.url));
    }
    if (!isEligibleColumbiaUser(data.user)) {
        return NextResponse.redirect(new URL("/sign-in?error=unconfirmed", request.url));
    }
    await clearGuestSession();
    return NextResponse.redirect(new URL("/", request.url));
}
