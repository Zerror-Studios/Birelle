# PRD-050 — Email consent, sign-up forms and product views (pointer)

| Field | Value |
|---|---|
| Status | **Implemented** 2026-11-30 (Birelle's storefront part; not browser-tested, not run against a live gateway) |
| Source-of-truth PRD | [`../../../../zcom-backend/docs/prd/PRD-050-email-msg91.md`](../../../../zcom-backend/docs/prd/PRD-050-email-msg91.md) (FR-3.6, FR-3.8, FR-4.4, FR-5.5, D19, D20, D22); contract `zcom-backend/docs/architecture/storefront-api-contract.md` |
| Approved by / on | Anand (owner), backend PRD-050 D19 (2026-11-27); Birelle upgrade asked 2026-11-30 |
| Needs | `@zcom/storefront-kit` ≥ 2.1.0 (installed: 2.2.0); backend D19 Phase 3 and D20/D22 operations (deployed) |

Only Birelle's notes; requirements and decisions are in the backend PRD.

## What the shopper sees

- **`/email/confirm?token=…`** (`src/app/email/confirm/`): confirming, subscribed, already confirmed, expired, link not valid, try later / connection problem (with Try again). `NoticePage` look; noindex; disallowed in `robots.ts`.
- **`/email/preferences?token=…`** (`src/app/email/preferences/`): masked address, "News and offers: Subscribed / Waiting for your confirmation / Not subscribed"; Unsubscribe asks once more; Subscribe again.
- **Account › Settings › Communication** (`AccountSettings.tsx` `EmailBox`): `useMyEmailPreferences` with notice version `birelle-email-2026-11-30`; ticking it sends a confirmation email (shows "Waiting for your confirmation").
- **Checkout**: the email box is unticked (it was pre-ticked); a guest's choice goes as `contact.acceptsMarketing`, a signed-in shopper's through `useMyEmailPreferences`; hidden once the account is subscribed.
- **Sign-up drawer**: an unticked email box (sign-up used to send `acceptsMarketing: true` for everyone).
- **Store sign-up forms**: `SignupPopup` (the merchant's pop-up, kit rules, waits for the cookie banner, never on checkout, account, order or token pages) and `FooterSignup` (FOOTER, else INLINE form; nothing when the store has none). The design has no newsletter block of its own, so there is no `useEmailSignup` fallback form.
- **Product views**: `useRecordProductView` on the product page (signed-in shoppers with analytics consent only; the kit decides).
- Email attribution needs nothing here: `useCheckout` sends it.

## Implementation log

- 2026-11-30: built with the kit v1.3.0 → v2.2.0 upgrade (`docs/changelog/2026-11.md`).
