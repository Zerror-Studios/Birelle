# Kit conformance audit — Birelle at kit v2.2.0 (2026-11-30)

Scope: Birelle against the kit's `/integrate-zcom` checklist (`skill/integrate-zcom/SKILL.md`), the README page map (§4–§5) and every CHANGELOG "Upgrading a store" note from 1.4.0 to 2.2.0. Read-only check of the code, then fixes in the same change. Verified by `npx tsc --noEmit` and `npm run lint` (0 errors); `npm run build` compiles and typechecks but stops at prerender without the gateway env (environmental). Not run in a browser or against a live backend.

| # | Check | Finding | Status |
|---|---|---|---|
| K-01 | Kit version | v1.3.0 (four minor and one major release behind) | **Fixed**: v2.2.0, `allowScripts` keyed on the tag's commit |
| K-02 | v2.0.0 Nimbbl removal | Never used | No change needed |
| K-03 | v1.4.0 sort / banners / backorder | Client-side sort over the full catalogue; no category banners in the design; `isVariantPurchasable` already treats BACKORDER as buyable; lookbooks already use `coverMobile` | No change needed |
| K-04 | v1.5.0 blog | The design has no blog | Not applicable |
| K-05 | v1.6.0 store chat | The design has no chat widget (optional in the kit) | Open (optional, needs a design) |
| K-06 | `/email/confirm`, `/email/preferences` | Missing | **Fixed** |
| K-07 | `/delivery/update` | Missing | **Fixed** |
| K-08 | Account email box | Wrote `emailSubscribedStatus` directly (no double opt-in) | **Fixed**: `useMyEmailPreferences` |
| K-09 | Account WhatsApp box | A "Text messages" box that saved nothing | **Fixed**: `useMyWhatsAppPreferences` |
| K-10 | Checkout boxes | Email box pre-ticked; no WhatsApp box | **Fixed**: both unticked; `whatsappUpdates` sent |
| K-11 | Sign-up consent | `acceptsMarketing: true` for every new account, no box | **Fixed**: unticked box |
| K-12 | Cookie consent banner | Missing: no shopper could consent, so GA4, GTM, Pixel, Google Ads, attribution and product views never ran | **Fixed**: `ConsentBanner` + footer "Cookie preferences" |
| K-13 | `ZcomProvider onStoreUnavailable`, `ZcomTags fallback.gtmId` | Missing | **Fixed** |
| K-14 | `useRecordProductView` | Missing | **Fixed** |
| K-15 | PDP `viewItem` / `trackViewContent` | Missing (add-to-cart and begin-checkout were there) | **Fixed** |
| K-16 | Notify me (`useBackInStock`) | Sold-out sizes could not be requested, though `/back-in-stock/confirm` existed | **Fixed**: `ProductNotifyMe` |
| K-17 | Email-code sign-in (`useCodeSignIn`) | Password only: accounts from guest checkout (no password) could only get in by a password reset | **Fixed**: drawer "Sign in with an email code" |
| K-18 | Contact form (`useContactForm`) | `/api/contact` only logged the message (`TODO`): every message was lost | **Fixed**: kit hook; route removed |
| K-19 | Sign-up forms and pop-up | Missing | **Fixed**: `SignupPopup`, `FooterSignup` (WhatsApp field included) |
| K-20 | Hosting | `vercel.json`; every ZCommerce frontend is on Amplify | **Fixed**: `amplify.yml`; `vercel.json` removed. Amplify app not created (owner) |
| K-21 | PDP reviews (`useProductReviews`, `getProductReviewSummary`), account reviews (`useMyReviews`) | Missing; `/review` (write from the email link) exists | Open: needs a design |
| K-22 | Order detail actions (`useOrder`: tracking, invoice, cancel, return) | The account lists orders without them | Open: needs a design |
| K-23 | Live stock (`useStockSignal`) | Not used; 60 s page cache, server refuses stale lines | Open (low) |
| K-24 | `NEXT_PUBLIC_SITE_URL` fallback | `config/site.ts` falls back to `birelle.vercel.app` | Open: set the env on Amplify; change the fallback once the domain is known |
| K-25 | Store documents (1.3.0) | The store has no GraphQL documents of its own | No change needed |
| K-26 | Pre-launch gate | Password in source (`lib/site-access.ts`), private repo | Open: remove the gate at launch |
| K-27 | Unknown product URL | `/shop/<unknown>` shows the not-found page (noindex) but answers **200**: the root `app/loading.tsx` starts streaming before `shop/[slug]/layout.tsx` calls `notFound()` | **Fixed 2026-11-30**: the home page and its skeleton moved into the `(home)` route group (other pages no longer show the home skeleton while they load); product pages are now `/products/<slug>` |

## Verification against the production gateway (2026-11-30)

`.env` pointed at `https://api.zerrorstudios.com/v1/graphql` (store `birelle.in`, 19 published products, 15 lookbooks). `npm run build`: all 39 routes generated. `npm run start` + curl behind the pre-launch cookie: home, shop, a product, lookbooks, about, contact, FAQ, checkout, account, the three legal pages, `/unsubscribe`, `/email/confirm`, `/email/preferences`, `/delivery/update`, `/back-in-stock/confirm`, `/review`, `/reset-password`, `sitemap.xml` (45 URLs), `robots.txt` all 200; token pages `noindex, nofollow`; product page has its title and JSON-LD; the cookie banner is in the server HTML; `/.well-known/zcom-store` 400 without a nonce, 200 with one (as the kit intends). Read-only: no account, order or message was created. Not done: a browser run (sign-in, checkout, payment).
