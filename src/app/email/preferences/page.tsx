import type { Metadata } from "next";
import EmailPreferences from "./EmailPreferences";

export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
  alternates: { canonical: "/email/preferences" },
};

// Linked from the bottom of every store email (/email/preferences?token=…, a fixed path)
export default function Page() {
  return <EmailPreferences />;
}
