# Birelle — solution architecture

Living document: how the Birelle storefront works today (2026-11-30, kit v2.2.0). Update it in the same change as the code. Platform view: `../../../../ARCHITECTURE.md`.

## 1. Context

```mermaid
flowchart LR
  shopper[Shopper browser] -->|pages, /v1/graphql same-origin| store[Birelle Next.js app<br/>AWS Amplify SSR]
  store -->|server reads + proxied GraphQL<br/>x-tenant-domain, x-zcom-edge-secret, client IP| gw[Zcom API gateway<br/>api.zerrorstudios.com]
  gw --> subgraphs[Zcom subgraphs<br/>catalog, commerce, customer, notification, shipping, payment…]
  shopper -->|payment window| pay[Store's payment app<br/>Razorpay / Cashfree / PayU / CCAvenue]
  pay -->|return| store
  shopper -->|media| cdn[media.zerrorstudios.com]
  shopper -->|with consent only| tags[GA4 / GTM / Meta Pixel / Google Ads]
  emails[Store emails and WhatsApp] -->|token links| store
```

- The browser only ever calls its own origin. `src/proxy.ts` is the kit's `createZcomMiddleware`: it proxies `/v1/graphql` to `API_GATEWAY_URL`, strips client tenant headers, adds the signed edge headers (`EDGE_SHARED_SECRET`, server only) and marks private pages noindex. Before it, `siteGate` (pre-launch, PRD-055) lets `/` through and redirects every other page without the access cookie to `/?next=<path>`. The home page checks the cookie itself: locked, it renders only the hero with its password card; the right password unlocks in place (card out, header in, `router.refresh()` renders the sections below) while the film keeps playing.
- The tenant is chosen by the domain (`NEXT_PUBLIC_TENANT_DOMAIN`), never by the client.

## 2. Rendering and data

```mermaid
flowchart TB
  layout[app/layout.tsx<br/>server, revalidate 60] -->|getCatalog, getLooks| catalog[lib/zcom/catalog.ts<br/>kit server reads]
  catalog --> adapters[lib/zcom/adapters.ts<br/>Zcom → design shapes]
  layout --> site[SiteLayout client]
  site --> providers[Toast → StoreProvider ZcomProvider + ZcomTags → Catalog → Auth → Cart → Wishlist]
  providers --> pages[Header, page, Footer, drawers, ConsentBanner, SignupPopup]
  pdp[app/products/slug<br/>generateStaticParams = [], revalidate 60] -->|getProduct| catalog
```

### Routes (Shopify's paths, owner 2026-12-01)

```mermaid
flowchart LR
  subgraph shop[Catalogue]
    plp[/collections/all<br/>app/collections/all/]
    pdp2[/products/slug<br/>?variant= preselects/]
    look[/lookbook, /lookbook/all, /lookbook/slug/]
  end
  subgraph content[Content]
    pages[/about, /contact, /faq/]
    policies[/policies/privacy-policy, refund-policy,<br/>shipping-policy, terms-of-service/]
  end
  subgraph shopper[Shopper]
    account[/account/*/]
    login[/account/login?email=/] -->|opens sign-in drawer| home[/ home/]
    cart[/cart/] -->|307 /?cart=open, opens cart drawer| home
    checkout[/checkout*/]
  end
  coll[/collections, /collections/slug/] -->|308| plp
  alias[/collections/c/products/p/] -->|308| pdp2
```

- The page folders sit at Shopify's paths; `next.config.mts` holds only aliases (above, plus `/wishlist` → `/account/wishlist`, `/cookie-policy` → `/policies/privacy-policy#cookies`). Birelle has no category pages and no blog. Its pre-launch paths (`/shop…`, `/about`, `/terms`…) have no redirects.

- The whole published catalogue (≤ 500 products) and the lookbooks are read once per request on the server and handed to `CatalogProvider`; listing, search and sorting are client-side over that list.
- The design's providers keep their own APIs (`useCart`, `useAuth`, `useWishlist`); their insides are the kit hooks.

## 3. Shopper flows

```mermaid
sequenceDiagram
  participant S as Shopper
  participant B as Birelle
  participant K as Kit (browser)
  participant G as Gateway
  S->>B: Checkout (guest or signed in), boxes unticked
  B->>K: useCheckout.start / startGuest (+ whatsappUpdates, acceptsMarketing)
  K->>G: reserve, place order, payment session
  K-->>S: payment app window
  S->>B: /checkout/payment-return or /api/payments/return
  K->>G: verify payment → order PAID
  B-->>S: Thank you (useOrderConfirmation sends the purchase events)
```

- **Sign-in**: password, or email code (`useCodeSignIn`; the only way in for accounts made by guest checkout). Password reset by email link (`/reset-password`); the account page has no in-place change.
- **Notify me**: sold-out sizes → `useBackInStock` (guests confirm by email at `/back-in-stock/confirm`).
- **Contact**: `useContactForm` → a contact message in the store dashboard.

## 4. Consent

| What | Where | Rule |
|---|---|---|
| Cookies (analytics, ads) | `ConsentBanner.tsx`, `CONSENT_DEFAULT_SCRIPT` in `<head>` | Nothing but necessary storage until answered; banner in the server HTML, hidden by `html[data-zcom-consent]` for a stored choice; "Cookie preferences" in the footer reopens it |
| Marketing email | checkout, sign-up drawer, account, sign-up forms, `/email/*` | Unticked; double opt-in (confirmation email); notice version in `lib/consent.ts` |
| WhatsApp | checkout (this order's updates), account, sign-up forms | Unticked; account and forms confirm with a WhatsApp "Yes" |

Token pages (`/email/*`, `/delivery/update`, `/unsubscribe`, `/review*`, `/back-in-stock/confirm`, `/reset-password`, `/pay/*`, `/orders/status/*`) strip their token on mount, are noindex and are disallowed in `robots.ts`; the kit's tags don't load while a token is in the address.

## 5. Hosting and branches

```mermaid
flowchart LR
  dev[dev] -->|fast-forward on the owner's go| uat[uat] -->|fast-forward| main[main = production]
  main --> amp[AWS Amplify app<br/>amplify.yml]
```

- `amplify.yml`: Node 24, `scripts/install-kit.sh` (git over https with `GITHUB_TOKEN` for the private kit, then `npm ci`), the kit's server variables written to `.env.production`, `npm run build`.
- The Amplify app and its branch hookups are not set up yet (owner). Until then nothing deploys from these branches.
