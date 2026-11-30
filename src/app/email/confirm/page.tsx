import type { Metadata } from "next";
import EmailConfirm from "./EmailConfirm";

export const metadata: Metadata = {
  title: "Confirm your subscription",
  robots: { index: false, follow: false },
  alternates: { canonical: "/email/confirm" },
};

// Double opt-in link in the backend's consent_confirm email (/email/confirm?token=…, a fixed path).
// Kept out of the crawl in robots.ts: a crawler that runs scripts would confirm.
export default function Page() {
  return <EmailConfirm />;
}
