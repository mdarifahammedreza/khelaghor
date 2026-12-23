// Only allow redirects inside our own site. "//evil.com" would leave the site, so it is rejected (open redirect).
export function safeRedirect(path: string | null, fallback = "/dashboard") {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return fallback;
  return path;
}
