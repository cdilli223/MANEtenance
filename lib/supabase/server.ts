import "server-only";

import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { isEligibleColumbiaUser } from "./columbiaEmail";

export function isAuthConfigured() {
    return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim());
}

export async function createAuthClient({
    writable = false,
    setCookies,
}: { writable?: boolean; setCookies?: SetAllCookies } = {}) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
    if (!url || !publishableKey) {
        throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to enable sign-in.");
    }

    const cookieStore = await cookies();

    return createServerClient(
        url,
        publishableKey,
        {
            cookies: {
                getAll: () => cookieStore.getAll(),
                setAll(cookiesToSet, headers) {
                    if (setCookies) return setCookies(cookiesToSet, headers);
                    if (!writable) return;

                    for (const { name, value, options } of cookiesToSet) {
                        cookieStore.set(name, value, options);
                    }
                },
            },
        },
    );
}

export async function getAuthenticatedUser() {
    const supabase = await createAuthClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) {
        if (isAuthSessionMissingError(error) || error.status === 401 || error.status === 403) return null;
        throw error;
    }
    return isEligibleColumbiaUser(user) ? user : null;
}
