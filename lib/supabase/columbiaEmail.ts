export function isColumbiaEmail(email: string | null | undefined): boolean {
    return typeof email === "string" && /^[^@\s]+@columbia\.edu$/i.test(email.trim());
}

export function isEligibleColumbiaUser(user: { email?: string; email_confirmed_at?: string } | null): boolean {
    return Boolean(user?.email_confirmed_at && isColumbiaEmail(user.email));
}
