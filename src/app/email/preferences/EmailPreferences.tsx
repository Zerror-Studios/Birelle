"use client";

import { useState } from "react";
import { useEmailPreferencesPage } from "@zcom/storefront-kit/client";
import NoticePage from "@/components/sections/notice/NoticePage";
import Button from "@/components/ui/Button";
import { consentErrorMessage, preferencesPageCopy, savedMessage, subscriptionCopy } from "@/lib/consent";
import { siteConfig } from "@/config/site";

// The token stays in memory (a reload reads "link not valid"). Unsubscribing asks once more and
// withdraws news and offers only: order emails keep coming.
const EmailPreferences = () => {
  const { state, preferences, save, saving, saved, saveError, retry } = useEmailPreferencesPage();
  const [confirming, setConfirming] = useState(false);

  if (state !== "ready" || !preferences) {
    const copy = preferencesPageCopy(state);
    const loading = state === "loading";
    return (
      <NoticePage eyebrow="Emails" title={copy.title} action={loading ? undefined : { href: "/collections/all", label: "Back to the shop" }}>
        <div aria-live="polite" aria-busy={loading}>
          <p>{copy.body}</p>
          {copy.canRetry && (
            <Button onClick={retry} className="mt-8">
              Try again
            </Button>
          )}
        </div>
      </NoticePage>
    );
  }

  const status = subscriptionCopy(preferences.subscription);
  const subscribed = preferences.subscription === "subscribed";
  const change = async (marketing: boolean) => {
    if (await save(marketing)) setConfirming(false);
  };

  return (
    <NoticePage eyebrow="Emails" title="Email preferences" action={{ href: "/collections/all", label: "Back to the shop" }}>
      <div aria-live="polite" aria-busy={saving} className="flex flex-col items-center gap-3">
        <p>
          For <span className="text-ink">{preferences.email}</span>
        </p>
        <p className="text-xs uppercase tracking-wide text-ink">News and offers: {status.label}</p>
        <p>{status.description}</p>
        {saved && <p role="status" className="text-ink">{savedMessage(preferences.subscription)}</p>}
        {saveError && <p role="alert" className="text-danger">{consentErrorMessage(saveError)}</p>}

        {subscribed && !confirming && (
          <Button onClick={() => setConfirming(true)} className="mt-6">
            Unsubscribe
          </Button>
        )}
        {subscribed && confirming && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <p>Stop news and offers from {siteConfig.name}? Emails about your orders will still reach you.</p>
            <Button onClick={() => change(false)} disabled={saving} aria-busy={saving}>
              Yes, unsubscribe
            </Button>
            <button type="button" onClick={() => setConfirming(false)} disabled={saving} className="text-xs text-ink underline underline-offset-4 transition-opacity hover:opacity-60">
              Keep me subscribed
            </button>
          </div>
        )}
        {!subscribed && preferences.subscription !== "pending" && (
          <Button onClick={() => change(true)} disabled={saving} aria-busy={saving} className="mt-6">
            Subscribe again
          </Button>
        )}
      </div>
    </NoticePage>
  );
};

export default EmailPreferences;
