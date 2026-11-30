"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CONSENT_OPEN_EVENT,
  getStoredConsent,
  updateConsent,
} from "@zcom/storefront-kit/core";
import Button from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/form";

// Cookie consent (kit README §4). Nothing but strictly necessary storage runs until the shopper answers:
// <ZcomTags /> loads GA4/GTM with analytics consent and the Meta Pixel / Google Ads with ads consent.
// Rendered in the server HTML so a first visit paints it at once; `html[data-zcom-consent]` (set by the
// consent script before the first paint for a stored choice) hides that copy, so a returning shopper never
// sees it flash (globals.css). The footer's "Cookie preferences" reopens it (openConsentPreferences).

type Choice = "granted" | "denied";

const ConsentBanner = () => {
  // null = not decided yet on this render (server HTML: shown, CSS hides it for a stored choice)
  const [open, setOpen] = useState<boolean | null>(null);
  const [customising, setCustomising] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);

  useEffect(() => {
    const stored = getStoredConsent();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the stored choice only exists in the browser
    setOpen(!stored);
    const reopen = () => {
      const current = getStoredConsent();
      setAnalytics(current?.analytics === "granted");
      setAds(current?.ads === "granted");
      setCustomising(true);
      setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  const save = (a: Choice, d: Choice) => {
    updateConsent({ analytics: a, ads: d });
    setOpen(false);
    setCustomising(false);
  };

  if (open === false) return null;

  return (
    <section
      role="region"
      aria-label="Cookie preferences"
      // First server paint only: hidden by CSS when a choice is already stored
      data-initial={open === null ? "" : undefined}
      className="consent-banner fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-white px-gutter py-5 text-ink md:inset-x-auto md:bottom-6 md:right-6 md:max-w-[26rem] md:border"
    >
      <h2 className="secondary-font text-sm uppercase tracking-wide">Cookies</h2>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        We use cookies to understand how the site is used and to measure our ads. Necessary cookies (your bag,
        sign-in) are always on. See our{" "}
        <Link href="/policies/privacy-policy#cookies" className="text-ink underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>

      {customising && (
        <div className="mt-4 flex flex-col gap-3">
          <Checkbox checked={analytics} onChange={setAnalytics} label="Analytics: how the site is used (Google Analytics)" />
          <Checkbox checked={ads} onChange={setAds} label="Marketing: measure and personalise our ads (Meta, Google)" />
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {customising ? (
          <Button size="sm" onClick={() => save(analytics ? "granted" : "denied", ads ? "granted" : "denied")}>
            Save choices
          </Button>
        ) : (
          <>
            <Button size="sm" onClick={() => save("granted", "granted")}>
              Accept all
            </Button>
            <Button size="sm" onClick={() => save("denied", "denied")}>
              Necessary only
            </Button>
            <button
              type="button"
              onClick={() => setCustomising(true)}
              className="text-xs underline underline-offset-4 transition-opacity hover:opacity-60"
            >
              Customise
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default ConsentBanner;
