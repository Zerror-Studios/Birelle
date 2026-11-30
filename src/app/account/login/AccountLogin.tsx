"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import NoticePage from "@/components/sections/notice/NoticePage";
import { useHydrated } from "@/hooks/useHydrated";
import { safeNext } from "@/utils/url";

// /account/login?email=…: Shopify's sign-in path, which the store's account-invite email links.
// Sign-in is a drawer here, so (as the account pages do for signed-out visitors) the home page opens
// with the drawer, the invite's email filled in; a signed-in shopper goes straight on to the account.
const AccountLogin = () => {
  const { user, isReady, openLogin } = useAuth();
  const hydrated = useHydrated() && isReady;
  const params = useSearchParams();
  const router = useRouter();
  const done = useRef(false);

  useEffect(() => {
    if (!hydrated || done.current) return;
    done.current = true;
    const next = params.get("next") ? safeNext(params.get("next")) : "/account";
    if (user) {
      router.replace(next);
      return;
    }
    openLogin({ next, email: params.get("email")?.trim() ?? "" });
    router.replace("/");
  }, [hydrated, user, params, openLogin, router]);

  return (
    <NoticePage eyebrow="Account" title="One moment">
      <p>We&apos;re opening sign in…</p>
    </NoticePage>
  );
};

export default AccountLogin;
