/**
 * Email and WhatsApp consent wording (backend PRD-050 FR-3.6/FR-3.8, PRD-051 FR-7; kit 2.1.0 and 2.2.0)
 *
 * Double opt-in is on for every store: a sign-up, the checkout box and the account box start a
 * confirmation email (or a WhatsApp "Yes" message), and nothing is sent until the shopper confirms.
 * Every box is unticked: the shopper ticks it themselves. The kit's hooks return states; this file turns
 * them into Birelle's words. Ported from Rare Element's `utils/email-consent.js`.
 */

import { siteConfig } from "@/config/site";

const STORE = siteConfig.name;

// ─── Notice versions ──────────────────────────────────────────────────────────

/** Kept with the shopper's consent record: change it whenever the email box wording changes */
export const EMAIL_NOTICE_VERSION = "birelle-email-2026-11-30";
/** Kept with the shopper's WhatsApp consent: change it whenever the WhatsApp box wording changes */
export const WHATSAPP_NOTICE_VERSION = "birelle-wa-2026-11-30";

// ─── Labels ───────────────────────────────────────────────────────────────────

export const EMAIL_CONSENT_LABEL = `Email me news and offers from ${STORE}`;
export const EMAIL_CONFIRMATION_HINT = "We'll email you a link to confirm first. You can unsubscribe at any time.";
export const WHATSAPP_HINT = "Order updates on WhatsApp go to the phone number above. Reply STOP at any time.";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** "in a minute" / "in 5 minutes" / "later" for a `retryAfterMs` */
export const formatRetryAfter = (retryAfterMs: number | null | undefined) => {
  const ms = Number(retryAfterMs);
  if (!Number.isFinite(ms) || ms <= 0) return "later";
  const minutes = Math.ceil(ms / 60_000);
  return minutes <= 1 ? "in a minute" : `in ${minutes} minutes`;
};

type PageCopy = { title: string; body: string; canRetry: boolean };

/** `/email/confirm` state → heading, text and whether to offer a retry */
export const confirmPageCopy = (state: string): PageCopy => {
  switch (state) {
    case "confirmed":
      return { title: "You're subscribed", body: `Thank you for confirming. ${STORE} news and offers will reach this inbox; every email has a link to change that.`, canRetry: false };
    case "already_confirmed":
      return { title: "Already confirmed", body: "This address is already subscribed. There's nothing more to do.", canRetry: false };
    case "expired":
      return { title: "Link expired", body: "Confirmation links work for 7 days. Sign up again and we'll send you a new one.", canRetry: false };
    case "rate_limited":
      return { title: "Try again later", body: "We've had a lot of requests. Please try again in a little while.", canRetry: true };
    case "network_error":
      return { title: "Something went wrong", body: "We couldn't reach the store. Check your connection and try again.", canRetry: true };
    case "invalid":
      return { title: "Link not valid", body: "It may be incomplete, or the subscription was cancelled since. Sign up again for a new link.", canRetry: false };
    default:
      return { title: "One moment", body: "Confirming your subscription…", canRetry: false };
  }
};

/** `/email/preferences` state (while not ready) → heading and text */
export const preferencesPageCopy = (state: string): PageCopy => {
  switch (state) {
    case "invalid":
      return { title: "Link not valid", body: "Open the preferences link at the bottom of one of our emails again. For your privacy, the link is only read once.", canRetry: false };
    case "rate_limited":
      return { title: "Try again later", body: "We've had a lot of requests. Please try again in a little while.", canRetry: true };
    case "network_error":
    case "error":
      return { title: "Something went wrong", body: "We couldn't load your preferences. Please try again.", canRetry: true };
    default:
      return { title: "One moment", body: "Loading your preferences…", canRetry: false };
  }
};

/** `subscribed` / `pending` / `unsubscribed` → status line */
export const subscriptionCopy = (subscription: string | null | undefined) => {
  switch (subscription) {
    case "subscribed":
      return { label: "Subscribed", description: `You get ${STORE} news and offers by email.` };
    case "pending":
      return { label: "Waiting for your confirmation", description: "Check your inbox for our email and tap its link to confirm." };
    default:
      return { label: "Not subscribed", description: "You don't get news and offers by email. Order emails always reach you." };
  }
};

/** After a save: what the new subscription means */
export const savedMessage = (subscription: string | null | undefined) =>
  subscription === "subscribed"
    ? "Saved. You're subscribed to news and offers."
    : subscription === "pending"
      ? "Saved. Check your inbox: we've sent you a link to confirm."
      : "Saved. You won't get news and offers by email any more.";

/** An email or WhatsApp consent error kind → message */
export const consentErrorMessage = (kind: string | null | undefined, retryAfterMs?: number | null) => {
  switch (kind) {
    case "rate_limited":
      return `Too many changes. Please try again ${formatRetryAfter(retryAfterMs)}.`;
    case "no_email":
      return "Your account has no email address yet.";
    case "invalid_phone":
      return "Enter a valid mobile number for WhatsApp.";
    case "signed_out":
      return "Please sign in again to change this.";
    case "invalid":
      return "This link doesn't work any more. Open the link in one of our emails again.";
    case "network_error":
      return "We couldn't reach the store. Check your connection.";
    default:
      return "We couldn't save your preference. Please try again.";
  }
};

/** The store's sign-up form state (`useSignupForm`) → message under the form */
export const signupFormMessage = (state: string, retryAfterMs?: number | null, successMessage?: string | null) => {
  switch (state) {
    case "pending":
      return { text: successMessage || "Check your inbox: we've sent you a link to confirm your subscription.", isError: false };
    case "invalid_email":
      return { text: "Enter a valid email address.", isError: true };
    case "invalid_name":
      return { text: "Use a shorter first name.", isError: true };
    case "name_required":
      return { text: "Enter your first name.", isError: true };
    case "invalid_phone":
      return { text: "Enter a valid mobile number for WhatsApp.", isError: true };
    case "rate_limited":
      return { text: `Too many tries. Please try again ${formatRetryAfter(retryAfterMs)}.`, isError: true };
    case "unavailable":
      return { text: "This form isn't available any more. Please refresh the page.", isError: true };
    case "error":
      return { text: "We couldn't sign you up. Please try again.", isError: true };
    default:
      return { text: "", isError: false };
  }
};
