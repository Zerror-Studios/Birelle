# Birelle

Next.js (App Router) + Tailwind v4 storefront.

```bash
npm run dev
```

## Folder structure

```
src/
├── app/                      # Routes only — thin pages that compose sections
│   ├── layout.tsx            # <html>, fonts, global CSS, SiteLayout
│   ├── (home)/page.tsx       # Home → imports from components/sections/home
│   ├── collections/all/      # All products (Shopify's paths, 2026-12-01)
│   ├── products/[slug]/      # Product page
│   ├── pages/{about,contact,faq}/
│   └── policies/{privacy-policy,refund-policy,shipping-policy,terms-of-service}/
│
├── components/
│   ├── layout/               # Site chrome rendered on every page
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── SiteLayout.tsx
│   ├── providers/            # Client wrappers with no UI (smooth scroll, contexts)
│   │   └── LenisScroll.tsx
│   ├── sections/             # Page sections, one folder per page
│   │   └── home/
│   │       ├── HomeHero.tsx
│   │       └── index.ts      # barrel: export { HomeHero, ... }
│   └── ui/                   # Small reusable building blocks (Button, IconButton, ProductCard…)
│
├── config/                   # Static settings: site.ts (SEO/brand), navigation.ts
├── lib/                      # Framework helpers: seo.ts, fonts.ts
├── types/                    # Shared TS types (Product, SiteRoute…) + global .d.ts
├── styles/
│   ├── globals.css           # Tailwind, tokens, base, layout helpers
│   └── fonts.css             # Font scale, h1–h6, text styles
└── utils/                    # Pure functions (url.ts)
```

Add folders such as `hooks/`, `data/` (static content/mock products) or `services/` (API calls) when the first file needs them.

### Naming

| What | Convention | Example |
| --- | --- | --- |
| Section file | `<Page><Section>.tsx` in `sections/<page>/` | `sections/shop/ShopProductGrid.tsx` |
| Section root | `<section id="page-section" className="page-section …">` | `id="home-hero" className="home-hero"` |
| Inner elements | BEM-style hook class + Tailwind | `home-hero__title`, `home-hero__media` |
| Shared section used on many pages | put in `sections/shared/` | `sections/shared/Newsletter.tsx` |

The BEM hook classes carry no styles; they make DevTools readable and give GSAP stable selectors.

A new page = `app/<route>/page.tsx` + `components/sections/<route>/` + an entry in `config/site.ts` `siteRoutes`.

## Spacing tokens (`globals.css`)

Mobile values, growing at `md` (48rem). Each becomes a Tailwind utility.

| Token | Mobile → Desktop | Use | Utility |
| --- | --- | --- | --- |
| `section` | 4rem → 6rem | vertical padding of a section | `py-section` / `.section` |
| `stack` | 2.5rem → 3.5rem | gap between blocks in a section | `gap-stack`, `mt-stack` |
| `title` | 0.5rem | heading → text | `mb-title` |
| `grid` | 1rem → 1.25rem | product/card grid gap | `gap-grid` |
| `card` | 0.75rem → 1rem | card inner padding | `p-card` |
| `gutter` | 1rem → 2.5rem | page side padding | `px-gutter` / `.container` |
| `header` | 4rem → 4.5rem | header height / offset under it | `h-header`, `pt-header` |

Layout classes: `.container` (max-width 120rem + gutters), `.section`, `.h-screen` (svh), `.center`, `.cover`.
Colors: `ink`, `paper`, `muted`, `line` → `bg-ink`, `text-muted`, `border-line`.

## Typography (`fonts.css`)

| Class / tag | Mobile | ≥750px |
| --- | --- | --- |
| `h1` / `.h1` | 2.5rem | 3.75rem |
| `h2` / `.h2` | 2.25rem | 2.75rem |
| `h3` / `.h3` | 2rem | 2.5rem |
| `h4` / `.h4` | 1.75rem | 2rem |
| `h5` / `.h5` | 1.5rem | 1.75rem |
| `h6` / `.h6` | 1rem | 1.25rem |

Plus `.text-display` (viewport wordmark), `.text-eyebrow`, `.text-body-lg`, `.text-body`, `.text-caption`.
Use classes to decouple look from semantics: `<h2 className="h1">`.

Typical section:

```tsx
<section id="home-featured" className="home-featured section">
  <div className="container">
    <h2 className="mb-title">New in</h2>
    <p className="text-body text-muted">…</p>
    <div className="mt-stack grid grid-cols-2 gap-grid md:grid-cols-4">…</div>
  </div>
</section>
```

## Zcom storefront kit

Rules for Claude and developers: [`CLAUDE.md`](CLAUDE.md); every doc: [`docs/README.md`](docs/README.md).

The store runs on `@zcom/storefront-kit` **v2.2.0** (installed from its GitHub tag; `scripts/install-kit.sh` on the build server; the tag's commit is allowed in `allowScripts`). Upgrading: bump the tag in `package.json`, update the `allowScripts` key to the tag's full commit hash, run `npm install "@zcom/storefront-kit@github:Zerror-Studios/zcom-storefront-kit#vX.Y.Z"`, then follow the kit's `CHANGELOG.md` "Upgrading a store" notes.

**URLs are Shopify's exact paths** (owner, 2026-12-01): `/products/<slug>`, `/collections/all`, `/pages/about|contact|faq`, `/policies/privacy-policy|refund-policy|shipping-policy|terms-of-service`, `/account/*`, `/account/login?email=…` (opens the sign-in drawer), `/cart` (no page: redirects to `/?cart=open`, which opens the cart drawer). `/collections` and `/collections/<slug>` 308 to `/collections/all`; `/collections/<c>/products/<p>` 308 to `/products/<p>`. Details: `CLAUDE.md` §4.

Pages the backend links to (fixed paths, noindex, disallowed in `robots.ts`; each reads its token once and strips it from the address bar):

| Path | From | Kit hook |
| --- | --- | --- |
| `/email/confirm?token=…` | double opt-in email | `useEmailConfirmPage` |
| `/email/preferences?token=…` | footer of every store email | `useEmailPreferencesPage` |
| `/delivery/update?token=…` | delivery-failed WhatsApp and email | `useDeliveryUpdate` |
| `/unsubscribe`, `/review/unsubscribe`, `/back-in-stock/confirm`, `/reset-password`, `/review`, `/pay/[token]`, `/orders/status/[token]` | older store emails | see each page |

Consent: every box is unticked (`src/lib/consent.ts` holds the wording and its notice versions; change the version when the wording changes). Checkout sends the email box as the guest's `acceptsMarketing` (signed in: `useMyEmailPreferences`) and the WhatsApp box as `whatsappUpdates`; sign-up sends its box as `acceptsMarketing`; Account › Settings › Communication uses `useMyEmailPreferences` and `useMyWhatsAppPreferences`. The product page calls `useRecordProductView`. The store has no in-account password change in the API: Settings › Password emails a reset link.

Also on the kit: the cookie banner (`ConsentBanner`, reopened by the footer's "Cookie preferences"), "Notify me" on sold-out sizes (`useBackInStock`), email-code sign-in in the account drawer (`useCodeSignIn`), the contact form (`useContactForm`), and the store's sign-up pop-up and footer form (`components/signup/`; nothing shows until the merchant makes a form in Marketing › Forms).

## Hosting and branches

AWS Amplify (`amplify.yml`): Node 24, `scripts/install-kit.sh` fetches the private kit with the shared `GITHUB_TOKEN`, the kit's server variables (`API_GATEWAY_URL`, `EDGE_SHARED_SECRET`, `ZCOM_STORE_SLUG`, …) are written to `.env.production`, then `npm run build`. Set `NEXT_PUBLIC_TENANT_DOMAIN` and `NEXT_PUBLIC_SITE_URL` in the Amplify app too. Branches: `dev` → `uat` → `main` (production), kept in sync by fast-forward.
