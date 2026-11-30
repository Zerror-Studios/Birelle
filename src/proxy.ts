import { NextResponse, type NextRequest } from "next/server";
import { createZcomMiddleware } from "@zcom/storefront-kit/edge";
import { ACCESS_COOKIE, COMING_SOON_PATH, hasSiteAccess } from "@/lib/site-access";

// Pre-launch gate: pages send visitors without a live access cookie (it lasts an hour) to /coming-soon.
// /coming-soon itself always shows, even with the cookie — a new tab asks for the password again (lib/tab-access).
// API routes stay open (the password check itself, payments, forms). The page asked for rides along as ?next=,
// so a shared product link opens that product once the password is in.
const siteGate = async (request: NextRequest) => {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/") || pathname === COMING_SOON_PATH) return;

  if (!(await hasSiteAccess(request.cookies.get(ACCESS_COOKIE)?.value))) {
    const gate = new URL(COMING_SOON_PATH, request.url);
    if (pathname !== "/") gate.searchParams.set("next", `${pathname}${search}`);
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
