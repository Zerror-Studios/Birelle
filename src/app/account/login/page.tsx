import type { Metadata } from "next";
import { Suspense } from "react";
import AccountLogin from "./AccountLogin";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense>
      <AccountLogin />
    </Suspense>
  );
}
