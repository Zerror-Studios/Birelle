"use client";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LenisScroll from "@/components/providers/LenisScroll";
import { CartProvider } from "@/components/providers/CartProvider";
import { WishlistProvider } from "@/components/providers/WishlistProvider";
import CartDrawer from "@/components/layout/CartDrawer";
import AccountDrawer from "@/components/layout/AccountDrawer";
import { AuthProvider } from "@/components/providers/AuthProvider";
import Loader from "@/components/layout/Loader";
import { LoaderProvider } from "@/components/providers/LoaderProvider";
import { ToastProvider, useToast } from "@/components/providers/ToastProvider";
import ConsentBanner from "@/components/layout/ConsentBanner";
import SignupPopup from "@/components/signup/SignupPopup";
import { usePathname } from "next/navigation";
import { ZcomProvider, ZcomTags } from "@zcom/storefront-kit/client";
import { CatalogProvider, type CatalogCategory } from "@/components/providers/CatalogProvider";
import { zcomConfig } from "@/zcom.config";
import type { Look, Product } from "@/types";
import { useEffect } from "react";
import { COMING_SOON_PATH, checkTabAccess } from "@/lib/tab-access";

import gsap from "gsap";
import ScrollTrigger from "gsap/dist/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Inside the toast provider, so a suspended or unknown store can say so (kit README §4)
const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const toast = useToast();
  return (
    <ZcomProvider config={zcomConfig} onStoreUnavailable={() => toast.error("This store isn't available right now.")}>
      {children}
    </ZcomProvider>
  );
};

type SiteLayoutProps = {
  children: React.ReactNode;
  products: Product[];
  categories: CatalogCategory[];
  looks: Look[];
};

export default function SiteLayout({ children, products, categories, looks }: SiteLayoutProps) {
  const pathname = usePathname();

  useEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (window.lenis) {
      window.lenis.scrollTo(0, {
        immediate: true,
        force: true,
      });
    }

    const timeout = setTimeout(() => {
      ScrollTrigger.refresh();

      if (window.lenis) {
        window.lenis.resize();
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [pathname]);

  // Pre-launch gate, per tab: lock this tab once its hour is up, even if it's left open. Re-checked when the tab
  // comes back into view, since a sleeping tab's timer can fire late.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      clearTimeout(timer);
      const left = checkTabAccess();
      if (left > 0 && left !== Infinity) timer = setTimeout(check, left);
    };
    check();
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", check);
    };
  }, [pathname]);

  // The pre-launch password page stands alone: no header, footer, loader or drawers. (The path comes from
  // lib/tab-access, not lib/site-access — that file holds the password and must stay out of client code.)
  if (pathname === COMING_SOON_PATH) return <main>{children}</main>;

  // Route changes swap pages straight away (no view transition): the new route's loading.tsx skeleton shows
  // while its content loads
  return (
    <LenisScroll>
      <LoaderProvider>
      <ToastProvider>
      <StoreProvider>
      {/* GA4, GTM, Meta Pixel and Google Ads from the store's settings, each once its consent is given */}
      <ZcomTags fallback={{ gtmId: process.env.NEXT_PUBLIC_GTM_ID }} />
      <CatalogProvider products={products} categories={categories} looks={looks}>
      <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <AccountDrawer />
          <Loader />
          <ConsentBanner />
          <SignupPopup />
        </WishlistProvider>
      </CartProvider>
      </AuthProvider>
      </CatalogProvider>
      </StoreProvider>
      </ToastProvider>
      </LoaderProvider>
    </LenisScroll>
  );
}
