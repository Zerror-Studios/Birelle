import type { Metadata } from "next";
import DeliveryUpdate from "./DeliveryUpdate";

export const metadata: Metadata = {
  title: "Update your delivery",
  robots: { index: false, follow: false },
  alternates: { canonical: "/delivery/update" },
};

// "Change address" link in the delivery-failed WhatsApp and email (/delivery/update?token=…, a fixed path).
// No sign-in: the token is the key. Staff then ask the courier to try again.
export default function Page() {
  return <DeliveryUpdate />;
}
