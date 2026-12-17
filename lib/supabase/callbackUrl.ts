import "server-only";

export function getAuthCallbackUrl() {
    const localOrigin = process.env.NODE_ENV === "development" ? "http://localhost:3000" : "";
    const siteUrl = process.env.APP_URL?.trim() || localOrigin;
    if (!URL.canParse(siteUrl)) return null;

    const url = new URL(siteUrl);
    if (
        !["http:", "https:"].includes(url.protocol) ||
        url.username ||
        url.password ||
        url.pathname !== "/" ||
        url.search ||
        url.hash
    ) return null;
    if (process.env.NODE_ENV === "production" && url.protocol !== "https:") return null;

    return new URL("/auth/callback", url).toString();
}
