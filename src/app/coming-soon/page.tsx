import type { Metadata } from "next";
import ComingSoon from "@/components/sections/coming-soon/ComingSoon";

// Every page redirects here until the visitor enters the site password (see src/proxy.ts)
const ComingSoonPage = () => <ComingSoon />;

export default ComingSoonPage;

export const metadata: Metadata = {
  title: "Coming soon",
  robots: { index: false, follow: false },
};
