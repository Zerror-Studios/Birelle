# PRD-051 — WhatsApp through the store's MSG91 account (pointer)

| Field | Value |
|---|---|
| Status | **Implemented** 2026-11-30 (Birelle's storefront part; not browser-tested, not run against a live gateway) |
| Source-of-truth PRD | [`../../../../zcom-backend/docs/prd/PRD-051-whatsapp-msg91.md`](../../../../zcom-backend/docs/prd/PRD-051-whatsapp-msg91.md) (FR-7 consent, FR-12 failed deliveries) |
| Approved by / on | Anand (owner), backend PRD-051 (2026-11-27); Birelle upgrade asked 2026-11-30 |
| Needs | `@zcom/storefront-kit` ≥ 2.2.0 (installed); backend W2 and W4 operations (live since 2026-11-28) |

Only Birelle's notes.

## What the shopper sees

- **Checkout**: an unticked "Get order updates on WhatsApp" box under the phone field (`WHATSAPP_ORDER_UPDATES_LABEL`), sent as `whatsappUpdates` with `start` and `startGuest`; this order's WhatsApp updates go to that phone only with it.
- **Account › Settings › Communication** (`WhatsAppBox`): `useMyWhatsAppPreferences` with notice version `birelle-wa-2026-11-30`. Ticking it asks for the number the first time (prefilled with the account's), then WhatsApp sends a "Yes" message; "Waiting for your Yes on WhatsApp" until tapped. Unticking stops WhatsApp updates. It replaced a "Text messages" box that saved nothing.
- **Sign-up forms**: a form with the WhatsApp field shows the phone input and its unticked box (`SignupFormBody`).
- **`/delivery/update?token=…`** (`src/app/delivery/update/`): the "Change address" link of the delivery-failed WhatsApp and email. New address, phone, day (within the page's range) and a note; states open, submitted, closed, expired, invalid. The token is stripped from the address bar on load.

## Implementation log

- 2026-11-30: built with the kit v1.3.0 → v2.2.0 upgrade (`docs/changelog/2026-11.md`).
