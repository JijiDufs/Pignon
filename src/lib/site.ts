/**
 * What search engines are told about the public site. Read on the server only.
 *
 * - NEXT_PUBLIC_SITE_URL: the address of the site once it has a domain. On Vercel the production domain is used meanwhile.
 * - PIGNON_INDEXABLE=1: lets search engines index the public pages. Leave it unset while the site is a
 *   prototype showing invented businesses and simulated plans. The application, the sign-in pages and the
 *   mockups are never indexed, whatever the value.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const INDEXABLE = process.env.PIGNON_INDEXABLE === "1";

export const SITE_NAME = "Pignon";

/** Date of the last change to the public pages, for the sitemap. A constant: prerendered pages must not read the clock. */
export const LAST_UPDATE = "2026-12-04";

export const NO_INDEX = { index: false, follow: false } as const;
