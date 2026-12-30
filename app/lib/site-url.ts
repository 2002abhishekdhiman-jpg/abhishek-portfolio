/**
 * Public site URL for metadata and links.
 * - Uses NEXT_PUBLIC_SITE_URL when set.
 * - On Vercel, falls back to the project's production domain (no env var needed).
 * - Falls back to the default domain locally.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/\/+$/, "")}`;
  }

  return "https://abhishekdhiman.com";
}
