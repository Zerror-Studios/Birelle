import { NextResponse, type NextRequest } from "next/server";
import { createZcomMiddleware } from "@zcom/storefront-kit/edge";
import { ACCESS_COOKIE, hasSiteAccess } from "@/lib/site-access";

// The password page before PRD-055; its links now land on the home hero, which asks instead
const OLD_GATE_PATH = "/coming-soon";

// Pre-launch gate (PRD-055): the home hero is the password page. "/" always renders (the page checks the cookie
// itself and, locked, sends the hero alone with its password card); every other page sends visitors without a
// live access cookie (it lasts an hour) to "/", with the page they asked for as ?next=, so a shared product link
// opens that product once the password is in. A new tab asks again (lib/tab-access). API routes stay open (the
// password check itself, payments, forms).
const siteGate = async (request: NextRequest) => {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/") || pathname === "/") return;
  if (pathname === OLD_GATE_PATH) return NextResponse.redirect(new URL(`/${search}`, request.url));

  if (!(await hasSiteAccess(request.cookies.get(ACCESS_COOKIE)?.value))) {
    const gate = new URL("/", request.url);
    gate.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(gate);
  }
};

// Zcom: same-origin /v1/graphql proxy, store identity check, suspended-store page,
// noindex on private pages. No loginGuard: sign-in is a drawer (no /login page), and the account
// area opens it for signed-out visitors (AuthProvider). Checkout is open to guests.
export default createZcomMiddleware({ next: siteGate });

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.[a-z0-9]+$).*)",
    "/.well-known/zcom-store",
    "/v1/graphql",
  ],
};
