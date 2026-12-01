# birelle — docs index

Every document in this repo. **Keep it current:** any doc you add, rename or retire is reflected here in the same change. Workflow rules are in `../CLAUDE.md` §0.

| Folder | Holds | Naming |
|---|---|---|
| `prd/` | Product requirement docs; T1 work needs one with Status *Approved*. Cross-repo features keep a pointer to the backend PRD | `PRD-NNN-<slug>.md`, from `_TEMPLATE.md` |
| `architecture/` | Living descriptions and diagrams of how the code works today | `<topic>.md` |
| `adr/` | Architecture decision records, immutable once Accepted (supersede, don't edit) | `ADR-NNN-<slug>.md`, from `_TEMPLATE.md` |
| `reviews/` | Code and design reviews | `YYYY-MM-DD-<slug>.md` |
| `audits/` | Audits with each finding's status (open, fixed, won't fix) | `YYYY-MM-DD-<slug>.md` |
| `changelog/` | One line per change (T1 and T2) | `YYYY-MM.md` |

## PRDs

| ID | Title | Status |
|---|---|---|
| [PRD-050](prd/PRD-050-email-consent.md) | Email consent (pointer → backend `PRD-050-email-msg91.md`): `/email/confirm`, `/email/preferences`, account email box, unticked boxes, sign-up forms and pop-up, product views | **Implemented** 2026-11-30 (kit 2.2.0; not run against a live backend) |
| [PRD-055](prd/PRD-055-home-hero-gate.md) | Pre-launch gate in the home hero: `/` is the password page (film, wordmark, card), unlock in place with no reload, `/coming-soon` removed | **Implemented** 2026-12-01 (checked in headless Chrome on the dev server) |
| [PRD-051](prd/PRD-051-whatsapp.md) | WhatsApp on MSG91 (pointer → backend `PRD-051-whatsapp-msg91.md`): checkout WhatsApp box, account WhatsApp box, sign-up form WhatsApp field, `/delivery/update` | **Implemented** 2026-11-30 (kit 2.2.0; not run against a live backend) |

## Architecture

| Doc | Purpose |
|---|---|
| [solution-architecture.md](architecture/solution-architecture.md) | Context, request flow, providers, kit integration, consent, hosting and branches (Mermaid) |

## ADRs

None yet (`adr/_TEMPLATE.md`).

## Reviews

| Doc | Purpose |
|---|---|
| [2026-11-30-handover-review.md](reviews/2026-11-30-handover-review.md) | Review of the store as handed over (kit v1.3.0): bugs found and what was done |

## Audits

| Doc | Purpose |
|---|---|
| [2026-11-30-kit-conformance-audit.md](audits/2026-11-30-kit-conformance-audit.md) | Birelle against the kit's `/integrate-zcom` checklist and README page map at v2.2.0, finding by finding |

## Changelog

[2026-12](changelog/2026-12.md) · [2026-11](changelog/2026-11.md)
