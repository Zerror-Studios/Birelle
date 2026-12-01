// Pre-launch password gate (PRD-055: the home hero asks for the password). Server only: imported by src/proxy.ts,
// /api/site-access and the home page — never by a client component, so the password stays out of the browser
// bundle. (The per-tab half lives in lib/tab-access.)

export const SITE_PASSWORD = "birelle2026";

export const ACCESS_COOKIE = "birelle_access";
export const ACCESS_MAX_AGE = 60 * 60; // 1 hour

const hash = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
};

export const passwordMatches = async (password: string) =>
  (await hash(`birelle-site-access:${password}`)) === (await hash(`birelle-site-access:${SITE_PASSWORD}`));

// The cookie holds "<expiry>.<hash of password + expiry>", never the password itself. The expiry is signed in,
// so access ends after the hour even if the cookie is kept or edited — and changing SITE_PASSWORD signs everyone out
export const accessToken = async (expiresAt = Date.now() + ACCESS_MAX_AGE * 1000) =>
  `${expiresAt}.${await hash(`birelle-site-access:${SITE_PASSWORD}:${expiresAt}`)}`;

export const hasSiteAccess = async (cookie: string | undefined) => {
  const expiresAt = Number(cookie?.split(".")[0]);
  return Boolean(cookie) && expiresAt > Date.now() && cookie === (await accessToken(expiresAt));
};
