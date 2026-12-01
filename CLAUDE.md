# CLAUDE.md — storefronts/birelle

Engineering rules for Claude Code and developers in the **Birelle** storefront. Written on **2026-11-30**, when the store joined the workspace and moved from kit v1.3.0 to **v2.2.0**. When the code and this file disagree, check the code and then update this file.

**Precedence.** System and platform instructions come first, then the workspace `../../CLAUDE.md` and `../CLAUDE.md` (shared storefront rules), then this file, then user requests that don't conflict with those. The API contract this site must follow is `../../zcom-backend/docs/architecture/storefront-api-contract.md`.

**Architecture.** Read `docs/architecture/solution-architecture.md` for this repo's diagrams and design. The platform-wide view is `../../ARCHITECTURE.md`.

## 0. Workspace rules (shared by every ZCommerce repo)

This repo is one part of the ZCommerce platform. The full map is in the workspace root `../../CLAUDE.md`. The rules below are mandatory here even when it isn't present.

1. **PRD first (tiered).**
   - **T1** covers: a new feature, page or module; a GraphQL contract change; auth, tenant, permission or billing logic; a new integration. T1 needs a PRD in `docs/prd/` with **Status: Approved** before any code. If none exists, draft one from `docs/prd/_TEMPLATE.md` (Status *Draft*) and **stop for approval**.
   - **T2** covers bug fixes, tweaks and small refactors. T2 needs only a line in `docs/changelog/YYYY-MM.md`.
   - Unsure of the tier? Treat it as T1 and ask.
   - Cross-repo PRDs have their source of truth in `zcom-backend/docs/prd/`; this repo keeps a pointer PRD (same number) with only Birelle's notes.
2. **Read docs before, update docs after (MANDATORY, no exceptions).** Every change, including code, config, hosting, dependencies and decisions, updates all related docs in the same change: this file, `README.md`, `docs/README.md` (the index), `docs/architecture/*`, the PRD (status, implementation log), the changelog. Record decisions from conversation in the PRD or an ADR before implementing. End every task with a **"Docs impact"** line.
3. **Ask, don't guess.** Ask one precise question, with options and a recommendation, when the request conflicts with a PRD, an ADR, this file or the code, or when a change touches a contract, a security or tenant boundary, the design, dependencies or deployment. Don't ask about things you can verify in the code.
4. **Scoped and safe.**
   - No drive-by refactors or mass reformatting.
   - Don't add dependencies without asking.
   - Never commit, push, deploy or touch databases unless asked. A push to `main` (and to `dev` / `uat` once their Amplify branches exist) is a deploy.
   - Never print or commit secrets or `.env` values, including the token embedded in `git remote -v`.
   - Report checks honestly, keeping pre-existing failures separate from new ones.
5. **Coding style.** The workspace `../../CODING_STYLE.md` is the owner's signature. This repo came with its own design conventions (README "Naming": PascalCase component files under `components/sections/<page>/`, BEM hook classes plus Tailwind, arrow-function components with `export default`). **Edits keep the file's existing style; new component files follow the README's naming; new non-component modules (`lib/`, `utils/`) follow CODING_STYLE where it doesn't fight the repo.** Commits: Conventional Commits, `type(scope): summary (PRD-NNN)`.
6. **Storefront specifics.**
   - **The design is the client's: never restyle it.** Change where data comes from and what buttons do; new UI (banners, forms) reuses the design's tokens, `Button`, form fields and `NoticePage`.
   - **Plumbing lives in `@zcom/storefront-kit`**: the proxy, Apollo client, session, guest cart, consent and tags, attribution, checkout and payment launch, stock helpers, security headers, every token page hook. Fix a plumbing bug in the kit (every store gets it), never by copying kit code here.
   - The server computes money; show `formatMoney` / the store currency, never a hard-coded symbol.
   - **Consent boxes are never pre-ticked** (email, WhatsApp, cookies). Wording and notice versions live in `src/lib/consent.ts`; change the version when the wording changes.

## 1. What this is

**Birelle** ("Contemporary clothing where art meets everyday expression") is a custom-designed shopper site on ZCommerce: home (WebGL "curated" wave, photo turntable), shop listing and product pages, a 3D lookbook (cloth simulation, `lib/cloth`), account (overview, orders, addresses, wishlist, settings), checkout (guest or signed in; the store's payment app opens its own window), and the token pages the backend's emails link to. It was built outside the core team and handed over on 2026-11-30 (review: `docs/reviews/2026-11-30-handover-review.md`).

**Stack:** Next.js 16.1 (App Router, Turbopack, `reactCompiler`), React 19.2, **TypeScript 6**, Tailwind 4, GSAP 3.13 + `@gsap/react`, lenis, Swiper 14, three 0.182 + R3F 9, `libphonenumber-js`, `@remixicon/react`. **`@zcom/storefront-kit` v2.2.0** (GitHub tag; its build-on-install is approved in `package.json` `allowScripts`, keyed on the tag's full commit hash), Apollo Client 4.3, graphql 16, rxjs 7. Node ≥ 24.

**Not live yet:** a pre-launch password gate (PRD-055). The **home hero is the password page**: without the access cookie, `/` renders only the hero (film, wordmark, password card; no header, footer, loader or sections below), and every other page redirects to `/?next=<path>` (`src/proxy.ts`). The right password fades the card out, brings the header in and renders the rest of the home page under the still-playing film, with no reload (`HomeHero` + `HomeHeroGate`, `router.refresh()`). Access lasts an hour per tab (`lib/tab-access`: a new tab shows the locked hero again). Locked state is `data-site-locked` on `<html>` / `.home-hero[data-locked]`, read by CSS in `globals.css` and by `useSiteLocked`. The home page reads the cookie, so it is dynamic until launch. `/coming-soon` is gone (it redirects to `/`).

## 2. Directory map

```
src/app/                  routes only (thin pages composing sections); token pages each strip their token on mount
src/components/layout/    Header, Footer, drawers (cart, account/sign-in, menu), SearchOverlay, Loader (off for now: `LOADER_ENABLED` in LoaderProvider), ConsentBanner, SiteLayout
src/components/providers/ AuthProvider, CartProvider, WishlistProvider, CatalogProvider (design APIs, kit inside), Toast, Lenis, Loader
src/components/sections/  one folder per page (home, allproducts, product, lookbook, account, checkout, contact, legal, notice…)
src/components/signup/    the store's sign-up forms: SignupFormBody, SignupPopup, FooterSignup (kit 2.1.0/2.2.0)
src/lib/zcom/             adapters.ts (Zcom → design shapes), catalog.ts (server reads, cached per request)
src/lib/consent.ts        consent wording, notice versions, state → copy
src/zcom.config.ts        the kit's store config
src/proxy.ts              createZcomMiddleware + the pre-launch gate (PRD-055: the home hero asks)
src/hooks/useSiteLocked.ts whether the gate is showing (lib/tab-access holds the store)
amplify.yml               AWS Amplify build (scripts/install-kit.sh fetches the private kit with GITHUB_TOKEN)
docs/                     PRDs, architecture, ADRs, reviews, audits, changelog (index: docs/README.md)
```

## 3. How it talks to Zcom (kit map)

| Area | Where | Kit |
|---|---|---|
| Proxy, tenant, private-page noindex | `src/proxy.ts` | `createZcomMiddleware({ next: siteGate })` |
| Provider, tags, consent | `app/layout.tsx` (`CONSENT_DEFAULT_SCRIPT`), `SiteLayout.tsx` (`ZcomProvider` with `onStoreUnavailable`, `ZcomTags`), `ConsentBanner.tsx` (`updateConsent`, reopened by the footer's "Cookie preferences") | client/core |
| Catalogue (server) | `lib/zcom/catalog.ts` | `getProducts`, `getCategories`, `getProduct`, `getLookbooks`, `getLookbook` |
| Cart, wishlist, auth, profile | providers | `useCart`, `useWishlist`, `useAuth`, `useProfile`, `useCodeSignIn` (drawer "Sign in with an email code") |
| Product page | `sections/product/ProductMain.tsx`, `ProductNotifyMe.tsx` | `useRecordProductView`, `useAnalytics().viewItem`, `useAdsTracking().trackViewContent`, `useBackInStock` |
| Checkout | `sections/checkout/Checkout.tsx`, `app/checkout/*` | `useCheckout` (`start` / `startGuest`, `whatsappUpdates`), `useStoreCheckoutOptions`, `useMyEmailPreferences`, `useOrderConfirmation`, `useCheckoutStart`, `usePaymentReturn`, `/api/payments/return` → `paymentReturnHandler` |
| Account | `sections/account/*`, `hooks/` | `useOrders`, `useAddresses`, `useMyEmailPreferences`, `useMyWhatsAppPreferences`, `useAuth().requestPasswordReset` |
| Contact | `sections/contact/ContactForm.tsx` | `useContactForm` (saved as a contact message in the dashboard) |
| Sign-up forms | `components/signup/*` | `useSignupPopup`, `useStorefrontSignupForms` + `pickFooterSignupForm`, `useSignupForm`, `useSignupFormView` |
| Token pages | `/email/confirm`, `/email/preferences`, `/delivery/update`, `/unsubscribe`, `/review`, `/review/unsubscribe`, `/back-in-stock/confirm`, `/reset-password`, `/pay/[token]`, `/orders/status/[token]` | the matching page hooks; all noindex and disallowed in `robots.ts` |

The store uses **no GraphQL documents of its own**: everything goes through the kit's hooks and server functions (so `validate:clients` has nothing store-specific to check yet).

## 4. Conventions

- Product and lookbook pages: `generateStaticParams() { return [] }` + `revalidate = 60` (prerendering every product hits the gateway's per-IP limit). Existence is checked in the segment `layout.tsx` (a page's own `loading.tsx` would otherwise turn `notFound()` into a soft 404). The home skeleton `loading.tsx` lives in the `(home)` route group, never at the app root: a root `loading.tsx` wraps every route and made unknown products answer 200 (K-27, fixed 2026-11-30).
- **URLs are Shopify's exact paths (owner, 2026-12-01; backend PRD-054, Draft, and storefront contract §1):** the page folders live at those paths, nothing redirects a Shopify path to an older page. Products `/products/<slug>` (a `?variant=<id>` link from feeds and emails preselects that size and colour, `linkedVariantId` in `lib/zcom/adapters.ts`); all products `/collections/all` (`app/collections/all`); `/about`, `/contact`, `/faq`; `/policies/privacy-policy`, `/policies/refund-policy`, `/policies/shipping-policy`, `/policies/terms-of-service` (the legal docs' `slug` in `data/legal.ts` drives canonicals and breadcrumbs); `/account/*` with `/account/login` (the invite email's link: opens the sign-in drawer over the home page, `?email=` filled in; outside the `AccountShell` frame); `/cart` (no page: a temporary redirect to `/?cart=open`, and `CartProvider` opens the cart drawer; the bag has no page of its own). Redirects in `next.config.mts`: `/collections` and any `/collections/<slug>` except `all` → `/collections/all` (no category pages), `/collections/<c>/products/<p>` → `/products/<p>`, plus `/wishlist` and `/cookie-policy`. No blog (`/blogs` is a 404). Birelle was pre-launch, so its own old paths (`/shop…`, `/about`, `/terms`, `/shipping-returns`…) got no redirects. Lookbook, checkout, token pages and `/api/*` keep their paths; `/coming-soon` was removed by PRD-055 (it redirects to `/`, where the home hero asks for the password).
- Adapters own every Zcom shape: sizes/colours from options `Size` / `Colour`; one-size products get `ONE_SIZE`; a product keeps a `zcom` ref (product id, variants) so cart lines map back. Cart line keys are `<productId>__<variantId>`.
- Images from Zcom come from `media.zerrorstudios.com` (`next.config.mts` `remotePatterns`); WebGL/canvas images must be same-origin (`/_next/image?url=…`).
- New pages reuse `NoticePage` for full-screen messages and the design's skeletons for `loading.tsx`.

## 5. Build, run, deploy

| Task | Command |
|---|---|
| Install | `npm ci` (or `bash scripts/install-kit.sh` on a build server) |
| Dev | `npm run dev` (needs `.env.local`: `NEXT_PUBLIC_TENANT_DOMAIN`, `API_GATEWAY_URL`, `ZCOM_STORE_SLUG`, `EDGE_SHARED_SECRET`) |
| Typecheck | `npx tsc --noEmit` |
| Lint | `npm run lint` (eslint; `<img>` warnings are pre-existing design choices) |
| Build | `npm run build` (prerenders the layout's catalogue read, so it needs the gateway env; without it the build stops at prerender) |
| Tests | none yet |

**Hosting: AWS Amplify** (`amplify.yml`; `vercel.json` was removed 2026-11-30). The Amplify app must have `GITHUB_TOKEN` (shared kit read token), the kit's server variables (`API_GATEWAY_URL`, `EDGE_SHARED_SECRET`, `ZCOM_STORE_SLUG`, optional `ZCOM_TRUSTED_IP_HEADER` / `ZCOM_TRUST_FORWARDED_FOR`), `NEXT_PUBLIC_TENANT_DOMAIN`, `NEXT_PUBLIC_SITE_URL` (its fallback in `config/site.ts` is still `birelle.vercel.app`), optional `NEXT_PUBLIC_GTM_ID`, `SITE_NOINDEX=true` on test branches. The Amplify app is "Birelle (PROD)" (`daghp7rd7jh09`, ap-south-1), deploying `main`; its server logs are in CloudWatch `/aws/amplify/daghp7rd7jh09`.

**Branches (owner rule, 2026-12-01):** `dev` → `uat` → `main` (production). Every change is committed and pushed to `dev` first, then merged `dev` → `uat`, then `uat` → `main`, each step on the owner's go. Never commit or push straight to `uat` or `main`; pull first, since others push too.

## 6. Known issues and gaps (2026-11-30)

Open items are tracked with their status in `docs/audits/2026-11-30-kit-conformance-audit.md`. In short:
- No product reviews on the product page (`useProductReviews`, `getProductReviewSummary`) and no "My reviews" in the account: needs a design.
- Account orders show the order but no tracking link, invoice, cancel or return (`useOrder`): needs a design.
- No live stock re-check on the product page or cart (`useStockSignal`); stock is as fresh as the 60 s page cache, and the server refuses an out-of-stock line.
- No store chat (`useStoreChat`): the design has no chat; optional.
- Account deletion goes through the contact page (no API).
- The pre-launch password is in source (`lib/site-access.ts`); remove the gate at launch: `siteGate` in `proxy.ts`, the cookie check in `app/(home)/page.tsx`, `HomeHeroGate` and the `locked` parts of `HomeHero`, the tab script in `app/layout.tsx`, the tab check in `SiteLayout`, the Loader and sign-up pop-up checks, the gate CSS at the end of `globals.css`, `lib/site-access`, `lib/tab-access`, `hooks/useSiteLocked`, `/api/site-access` (PRD-055).
- The root layout sends the whole catalogue (products, categories, lookbooks) to the browser on every page, the locked home included; fix it separately if the catalogue must stay private before launch (PRD-055 Q5).
- No tests; not run against a live backend or in a browser end to end.
