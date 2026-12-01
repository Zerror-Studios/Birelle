import { buildSecurityHeaders } from "@zcom/storefront-kit/core";
import type { NextConfig } from "next";

// CSP and security headers from the Zcom kit: the platform media CDN, the payment apps, GA4/GTM and the
// Meta/Google ad tags are built in. 'unsafe-eval' and no HSTS in development. (An .mts file: the kit
// is ESM only, and Next loads a plain next.config.ts as CommonJS.) flagcdn serves the phone field's country flags.
const securityHeaders = buildSecurityHeaders({
  imageHosts: ["https://flagcdn.com"],
  development: process.env.NODE_ENV !== "production",
  reportOnly: process.env.CSP_REPORT_ONLY === "true",
});

const nextConfig: NextConfig = {
  reactCompiler: true,
  // The kit's HTML sanitiser (isomorphic-dompurify) keeps jsdom and tough-cookie in its own node_modules.
  // Left to the bundler, jsdom alone is copied to .next/node_modules/jsdom-<hash> and can no longer find
  // tough-cookie, so every server-rendered page that sanitises HTML answers 500 on Amplify (2026-12-01, the
  // home page once it read the site-access cookie). Loaded from node_modules, the package keeps its own.
  serverExternalPackages: ["isomorphic-dompurify"],
  // Product and lookbook images uploaded in Zcom are served from the Zcom media CDN
  images: {
    remotePatterns: [{ protocol: "https", hostname: "media.zerrorstudios.com" }],
  },
  // Shopify's paths (backend PRD-054, owner 2026-12-01): every page lives at its Shopify path, so only aliases
  // remain here. Birelle is pre-launch, so its own old paths (/shop, /about, /terms…) get no redirects.
  async redirects() {
    return [
      // The bag is a drawer, never a page: links to /cart (abandoned-checkout email, WhatsApp, automations)
      // open it over the home page
      { source: "/cart", destination: "/?cart=open", permanent: false },
      // The wishlist moved into the account dashboard (which asks for sign-in); the cookie wording into the Privacy Policy
      { source: "/wishlist", destination: "/account/wishlist", permanent: true },
      { source: "/cookie-policy", destination: "/policies/privacy-policy#cookies", permanent: true },
      // No category pages: every collection (the dashboard and backend link them) shows all products
      // Content pages sit at the root (owner 2026-12-01), never under /pages/
      { source: "/pages/:page(about|contact|faq)", destination: "/:page", permanent: true },
      { source: "/collections", destination: "/collections/all", permanent: true },
      // Any one segment except "all" (path-to-regexp takes no lookahead, so the pattern spells it out)
      {
        source: "/collections/:slug([^/]{1,2}|[^a/][^/]*|a[^l/][^/]*|al[^l/][^/]*|all[^/]+)",
        destination: "/collections/all",
        permanent: true,
      },
      // Shopify's product-in-collection alias
      { source: "/collections/:collection/products/:slug", destination: "/products/:slug", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
