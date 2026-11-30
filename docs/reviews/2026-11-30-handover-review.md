# Handover review — Birelle (2026-11-30)

The Birelle storefront was built outside the core team on kit v1.3.0 and handed over on 2026-11-30 with only a `main` branch. This review read the routes, providers, adapters, checkout, account and token pages. Kit-specific gaps are in `../audits/2026-11-30-kit-conformance-audit.md`; this file keeps the general findings.

## What is good

- Clean App Router layout: thin routes, one sections folder per page, design providers with kit insides, adapters for every Zcom shape.
- Product and lookbook pages render on first visit (`generateStaticParams() { return [] }`) and check existence in `layout.tsx` (no soft 404s).
- Security headers and CSP from the kit (`buildSecurityHeaders`), consent defaults in `<head>`, token pages strip their tokens.
- TypeScript throughout; typecheck and lint clean.

## Bugs found (all fixed 2026-11-30)

| # | Finding | Severity | Fix |
|---|---|---|---|
| R-01 | Contact form messages were never delivered (`/api/contact` logged and answered OK) | High | `useContactForm`; route removed |
| R-02 | Every sign-up opted the shopper into marketing email with no box | High (consent) | Unticked box |
| R-03 | Checkout news box pre-ticked | High (consent) | Unticked |
| R-04 | No cookie banner: tags and analytics never ran | High (business) | `ConsentBanner` |
| R-05 | "Change password" showed success and changed nothing | Medium | Emails a reset link (the API has no in-place change) |
| R-06 | "Text messages" preference saved nothing; email preference skipped double opt-in | Medium | Kit email and WhatsApp boxes |
| R-07 | Guest-checkout accounts could not sign in (no password, no code sign-in) | Medium | Email-code sign-in |

## Left open

See the audit's Open rows (reviews, order actions, live stock, chat, site URL fallback, pre-launch gate) and: no automated tests; not yet run against a live backend or in a browser.
