import { NextResponse } from "next/server";
import { ACCESS_COOKIE, ACCESS_MAX_AGE, accessToken, passwordMatches } from "@/lib/site-access";

// Checks the pre-launch password (asked by the home hero, PRD-055) and, when it matches, sets the cookie the proxy looks for (good for an hour).
// maxAge goes back to the page so it can unlock its own tab for the same hour (lib/tab-access).
export const POST = async (request: Request) => {
  const body = (await request.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password : "";

  if (!password || !(await passwordMatches(password))) {
    // A short pause on every miss slows down guessing
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true, maxAge: ACCESS_MAX_AGE });
  response.cookies.set(ACCESS_COOKIE, await accessToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });
  return response;
};
