import { siteConfig } from "@/config/site";

export function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

export function normalizePath(path = "/"): string {
  if (!path || path === "/") return "/";
  return `/${path}`.replace(/\/+/g, "/").replace(/\/$/, "");
}

/** A ?next= return path, kept only when it stays on this site ("/products/x"); anything else falls back to "/" */
export function safeNext(next: string | null | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

export function absoluteUrl(path = "/"): string {
  // Store images come from the Zcom media CDN as full URLs
  if (/^https?:\/\//i.test(path)) return path;
  const baseUrl = trimTrailingSlash(siteConfig.url || "http://localhost:3000");
  const normalizedPath = normalizePath(path);

  return normalizedPath === "/" ? baseUrl : `${baseUrl}${normalizedPath}`;
}
