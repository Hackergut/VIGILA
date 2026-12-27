// Single source of truth for the site's canonical URL.
// Override per environment with NEXT_PUBLIC_SITE_URL (set it in Vercel project
// + preview env). Falls back to the production Vercel URL so local/dev/preview
// still render valid structured data.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://vigila-tols-verc.vercel.app";
