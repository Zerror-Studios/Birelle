"use client";

import { useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { RiCloseLine } from "@remixicon/react";
import { useSignupPopup } from "@zcom/storefront-kit/client";
import { useSiteLocked } from "@/hooks/useSiteLocked";
import SignupFormBody from "./SignupFormBody";

// The store's ACTIVE pop-up form (dashboard Marketing › Forms; kit 2.1.0 useSignupPopup) as a modal. The kit
// applies the merchant's rules (pages, delay, exit intent, frequency, hide rules; never on checkout, cart,
// account or order pages), waits for the cookie banner, traps focus, closes on Escape, returns focus and
// records the view. Without an ACTIVE pop-up nothing renders.

/** Birelle's routes as the kit's page types, for the merchant's page targeting */
const pageTypeOf = (pathname: string) => {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return "HOME";
  const [first] = path.slice(1).split("/");
  if (first === "products") return "PRODUCT";
  if (first === "collections") return "COLLECTION";
  if (first === "checkout") return "CHECKOUT";
  if (first === "account") return "ACCOUNT";
  if (first === "orders" || first === "pay") return "ORDER";
  return "OTHER";
};

/** Birelle's own pages that never show it, on top of the kit's list */
const BLOCKED_PATHS = ["/reset-password", "/review", "/back-in-stock", "/delivery"];

// Only the merchant's colours and corner radius; Birelle's fonts and layout stay
const STYLE_VARS = ["--zc-signup-bg", "--zc-signup-text", "--zc-signup-button-bg", "--zc-signup-button-text", "--zc-signup-radius"];

const SignupPopup = () => {
  const pathname = usePathname() || "/";
  // Not over the pre-launch password card (PRD-055): the home page counts as blocked until it's unlocked
  const siteLocked = useSiteLocked();
  const blockedPaths = useMemo(() => (siteLocked ? [...BLOCKED_PATHS, pathname] : BLOCKED_PATHS), [siteLocked, pathname]);
  const popup = useSignupPopup({ pathname, pageType: pageTypeOf(pathname), blockedPaths });

  // Lenis scrolls the page itself: stop it while the dialog is open
  useEffect(() => {
    if (!popup.open || !window.lenis) return;
    window.lenis.stop();
    return () => window.lenis?.start();
  }, [popup.open]);

  if (!popup.open || !popup.form || !popup.view) return null;

  const vars = popup.view.styleVars as Record<string, string>;
  const style = Object.fromEntries(STYLE_VARS.filter((n) => vars[n]).map((n) => [n, vars[n]])) as React.CSSProperties;

  return (
    <div {...popup.backdropProps} data-lenis-prevent className="signup-popup fixed inset-0 z-[70] center bg-ink/40 px-gutter">
      <div
        {...popup.dialogProps}
        style={style}
        className={`relative w-full max-w-[26rem] bg-[var(--zc-signup-bg,#fff)] p-8 text-[var(--zc-signup-text,var(--color-ink))] rounded-[var(--zc-signup-radius,0)] ${popup.reducedMotion ? "" : "animate-panel-in"}`}
      >
        <button {...popup.closeButtonProps} className="absolute right-4 top-4 transition-opacity hover:opacity-60">
          <RiCloseLine size={18} aria-hidden="true" />
        </button>
        <SignupFormBody
          form={popup.form}
          idPrefix={`signup-popup-${popup.form._id}`}
          titleId={popup.titleId}
          descriptionId={popup.descriptionId}
          onDone={() => popup.close()}
        />
      </div>
    </div>
  );
};

export default SignupPopup;
