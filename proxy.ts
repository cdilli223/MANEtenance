import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !publishableKey) return NextResponse.next();

    const cookieWrites: Parameters<SetAllCookies>[0] = [];
    const authHeaders = new Headers();

    const supabase = createServerClient(
        url,
        publishableKey,
        {
            cookies: {
                getAll: () => request.cookies.getAll(),
                setAll(cookiesToSet, headers) {
                    for (const { name, value } of cookiesToSet) {
                        request.cookies.set(name, value);
                    }
                    cookieWrites.push(...cookiesToSet);

                    for (const [name, value] of Object.entries(headers)) {
                        authHeaders.set(name, value);
                    }
                },
            },
        },
    );

    await supabase.auth.getClaims();

    const response = NextResponse.next({ request });
    for (const { name, value, options } of cookieWrites) {
        response.cookies.set(name, value, options);
    }
    authHeaders.forEach((value, name) => response.headers.set(name, value));

    return response;
}

export const config = {
    matcher: ["/", "/sign-in", "/sign-up", "/auth/callback", "/account", "/sign-out", "/report/:path*", "/api/reports"],
};
