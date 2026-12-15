import "server-only";

import { cookies } from "next/headers";
import { getAuthenticatedUser, isAuthConfigured } from "@/lib/supabase/server";

const GUEST_COOKIE = "manetenance_guest";

export async function startGuestSession() {
  (await cookies()).set(GUEST_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function clearGuestSession() {
  (await cookies()).delete(GUEST_COOKIE);
}

export async function getAccessMode(): Promise<"guest" | "member" | null> {
  if ((await cookies()).get(GUEST_COOKIE)?.value === "1") return "guest";
  if (isAuthConfigured() && await getAuthenticatedUser()) return "member";
  return null;
}
