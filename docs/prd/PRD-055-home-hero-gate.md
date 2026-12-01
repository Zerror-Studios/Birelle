# PRD-055 — Pre-launch gate in the home hero

| Field | Value |
|---|---|
| Status | Implemented |
| Owner | Owner (Zerror Studios) |
| Repos affected | storefronts/birelle |
| Source-of-truth PRD | this file (Birelle only) |
| Created / Updated | 2026-12-01 / 2026-12-01 |
| Approved by / on | Owner (asked for it in session; answered Q1–Q4 with the recommendations) / 2026-12-01 |

## 1. Problem and goal
The pre-launch password lives on its own page, `/coming-soon`, which repeats the home hero (the same film, the logo) and then reloads the whole site behind the loader once the password is in. The owner wants one continuous experience: the **home hero is the coming-soon page**. Locked, it shows the film, the wordmark and the password card, and nothing else. Once the password is in, only the card goes away. The film keeps playing, the header's controls come in and the page scrolls on into the rest of the home page, with no reload and no second page.

Done when: a locked visitor sees the locked hero at `/`; entering the password leaves the film playing (no reload) while the card fades out, the header fades in and the page scrolls; `/coming-soon` no longer exists.

## 2. Scope
**In scope:** the gate's place (`/`), the hero's locked and unlocked states, the proxy and per-tab redirects, removing `/coming-soon`, docs.
**Out of scope:** the password itself and its one-hour expiry (unchanged; see §8 Q5 on the catalogue already reaching locked visitors), removing the gate at launch (still one step, now in fewer places).

## 3. Users and permissions
Pre-launch visitors (client, team, payment-gateway reviewers). No backend permissions.

## 4. Functional requirements
- **FR-1** The proxy lets `/` through without the access cookie. Every other page still needs it; without it, it redirects to `/?next=<path>` (was `/coming-soon?next=…`). `/api/*` stays open as today.
- **FR-2** Locked (no valid cookie, checked on the server): `/` renders only the hero, with the film playing muted, the wordmark in its hero position and the glass password card from today's coming-soon page. No header controls (menu, search, wishlist, account, bag), no footer, no other home sections, no loader, no sign-up pop-up, no scrolling. The cookie banner still shows (consent is a legal requirement).
- **FR-3** The other home sections are **not in the locked HTML**: the server renders them only once the cookie is valid. Hiding them with CSS would put pre-launch content in the page source.
- **FR-4** Correct password: the API sets the cookie (unchanged) and the tab is unlocked for the hour (unchanged). Then, **without a reload**, the card fades out, the header controls fade in, the server re-renders `/` with the cookie (`router.refresh()`), which adds the sections below, and scrolling starts. The film is the same element throughout, so it keeps playing. The wordmark docks into the header on scroll as it does today.
- **FR-5** With `?next=<path>` (a shared product link opened while locked), a correct password goes to that page instead (a full load, as today).
- **FR-6** Per-tab lock (see Q1): a tab that isn't unlocked, or whose hour is up, goes back to the locked hero at `/` (was `/coming-soon`).
- **FR-7** `/coming-soon` is removed: the route, `ComingSoon.tsx`, `COMING_SOON_PATH`, the SiteLayout bypass and the sign-up pop-up's blocked path. An old `/coming-soon` link redirects to `/` (D4).
- **FR-8** Wrong password, an empty field or a network failure: the same messages as today, in the card.

## 5. API / data contract
No GraphQL change. `POST /api/site-access` is unchanged. The proxy's redirect target changes (FR-1).

## 6. UX
- **Locked:** today's coming-soon look on the home hero: the film full screen, the hero wordmark, soft shades top and bottom, and the glass card near the foot ("Coming soon", "Enter the password to preview the site.", the field, "Enter"). The film caption and its play/sound controls are hidden until unlock (Q2). No scroll cue.
- **Unlocking:** the card fades out (about 0.6s), the header bar and its controls fade in, the scroll cue and the film caption come in, and the rest of the page is there to scroll to.
- **Returning within the hour:** the home page as today (loader with the sound choice, then the hero).
- Design tokens, `Button` and the existing card styles are reused; no new visual language.

## 7. Non-functional
- **Security:** the server still decides who is locked (cookie checked in the proxy and in the home page). Locked HTML holds only the hero. The password stays server-only (`lib/site-access`). `/` becomes reachable without the cookie: it serves only the hero, and its metadata stays `noindex` while the gate is on.
- **Accessibility:** the card's field is labelled, errors use `role="alert"`, and focus moves to the page's main content on unlock.
- **Performance:** one film element and no reload on unlock; `router.refresh()` fetches only the RSC payload.

## 8. Decisions (owner, 2026-12-01)

- **D1** Keep the per-tab lock: a new tab, or one whose hour is up, shows the locked hero at `/` again.
- **D2** While locked, the film caption, its play/sound controls and the scroll cue are hidden; they fade in on unlock.
- **D3** No loader while locked or on unlock: the film keeps playing muted (Sound On is in the hero controls). Later visits within the hour keep the loader. *(Later the same day the owner switched the loader off everywhere for now; see the changelog.)*
- **D4** Old `/coming-soon` links redirect to `/` (keeping `?next=`).

## 8a. Questions as asked
- **Q1 (owner, blocking):** keep the per-tab lock (a new tab asks for the password again)? Recommendation: **keep it** (an existing decision); the locked tab simply shows the locked hero.
- **Q2 (owner, blocking):** while locked, hide the film caption and its play/sound controls? Recommendation: **hide them**, so the only thing to act on is the password; they fade in on unlock.
- **Q3 (owner):** the loader's "with sound / without" choice. Recommendation: **no loader while locked or on unlock** (the film is already playing muted; the Sound On control is there after unlock); later visits within the hour keep the loader as today.
- **Q4 (owner):** old `/coming-soon` links. Recommendation: **redirect to `/`** (harmless, and covers bookmarks shared during the preview).
- **Q5 (note, not blocking):** the root layout already sends the whole catalogue (products, categories, lookbooks) to the browser on every page, the locked one included. That is pre-existing and separate from this PRD; fix it separately if the catalogue must stay private before launch.

## 9. Rollout and verification
On `dev`. Check in a browser: locked `/` (only the hero, no scroll, page source has no other sections), a wrong password, a correct password (no reload, film keeps playing, header and sections come in, scrolling works, wordmark docks), `/products/x` locked → `/?next=…` → that product, a new tab (Q1), the hour running out, and `/coming-soon` (Q4). Typecheck and lint.

## 10. Implementation log
- 2026-12-01 (not committed yet):
  - `src/proxy.ts`: `/` passes; other pages → `/?next=<path>`; `/coming-soon` → `/` (keeps the query).
  - `app/(home)/page.tsx`: reads the cookie (`hasSiteAccess`); locked → hero only, `noindex`.
  - `HomeHero` (`locked` prop, `data-locked`, film plays muted, caption/controls/cue hidden, unlock timeline + `router.refresh()` + ScrollTrigger refresh).
  - New `HomeHeroGate` (the old ComingSoon card, `h2` since the page keeps its `h1`).
  - `lib/tab-access` (gate path `/`, the `data-site-locked` store, head script marks `/` locked instead of redirecting).
  - New `hooks/useSiteLocked`; `SiteLayout` (no bypass; tab timer re-armed on unlock); `Loader` (skipped while locked); `SignupPopup` (blocked while locked); gate CSS at the end of `globals.css`.
  - Removed `app/coming-soon`, `sections/coming-soon/ComingSoon.tsx`, `COMING_SOON_PATH`.
- Verified in headless Chrome on the dev server (1440×800):
  - Locked `/`: hero only, header/footer/loader hidden, nothing to scroll, film playing, locked HTML has no other sections and is `noindex`.
  - Wrong password: error shown.
  - Right password: same document and same film element still playing; header, caption and 4 sections in; page scrolls.
  - A new tab with the cookie still valid is locked by the tab, with everything hidden.
  - `/collections/all` in a locked tab → `/?next=…` → that page after the password.
  - `/coming-soon` → 307 `/`; no cookie `/products/x` → 307 `/?next=…`.
  - Console clean.
- Not checked: the hour running out in an open tab (logic unchanged apart from the target), mobile Safari.
- Docs: CLAUDE.md (§1 Not live yet, §2 map, §4 URLs, §6), `docs/architecture/solution-architecture.md`, `docs/README.md`, changelog 2026-12.
