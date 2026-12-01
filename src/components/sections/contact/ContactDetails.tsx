import Link from "next/link";
import { siteConfig } from "@/config/site";
import { business } from "@/lib/business";
import RichText from "@/components/ui/RichText";

const { contact } = siteConfig;
const isSet = (value: string) => !value.startsWith("[");

// The payment gateway needs company, email, phone and address on this page, so those always show (as a highlighted
// placeholder until filled in); WhatsApp and hours only once set. mailto/tel/wa/maps links open outside the router.
const details = [
  { label: "Company", value: `${business.brand} is operated by ${business.company}` },
  { label: "Email", value: business.email, href: isSet(business.email) ? `mailto:${business.email}` : undefined },
  { label: "Phone", value: business.phone, href: isSet(business.phone) ? `tel:${business.phone.replace(/[^\d+]/g, "")}` : undefined },
  { label: "WhatsApp", value: contact.whatsapp && "Chat with us", href: `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}` },
  { label: "Hours", value: contact.hours },
  {
    label: "Registered office",
    value: business.address,
    href: isSet(business.address)
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`
    : undefined,
  },
].filter((d) => d.value);

const helpLinks = [
  { label: "Track an order", href: "/account/orders" },
  { label: "Shipping & delivery", href: "/policies/shipping-policy" },
  { label: "Refund & cancellation", href: "/policies/refund-policy" },
  { label: "FAQ", href: "/faq" },
];

// Laptops and up: details at the top, the quick-help footer at the bottom. The footer is the button's height
// (border included), so its rule lines up with the top of "Send message" and its links with the button's middle
const ContactDetails = () => (
  <aside className="contact-details lg:flex lg:min-h-0 lg:flex-col lg:justify-between lg:gap-10">
    <dl className="flex flex-col gap-5 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-5">
      {details.map(({ label, value, href }) => (
        <div key={label}>
          <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
          <dd className="mt-1 text-sm text-ink">
            {href ? (
              <Link
                href={href}
                target={href.startsWith("http") ? "_blank" : "_top"}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="underline-offset-4 hover:underline"
              >
                {value}
              </Link>
            ) : (
              <RichText text={value} />
            )}
          </dd>
        </div>
      ))}
    </dl>

    <nav
      aria-label="Quick help"
      className="contact-details__footer mt-10 border-t border-line pt-6 lg:mt-0 lg:flex lg:min-h-12 lg:flex-wrap lg:items-center lg:gap-x-8 lg:gap-y-3 lg:py-0"
    >
      <p className="text-xs uppercase tracking-wide text-muted">Quick help</p>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 lg:mt-0">
        {helpLinks.map(({ label, href }) => (
          <li key={href}>
            <Link href={href} className="text-sm text-ink underline underline-offset-4 transition-opacity hover:opacity-60">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  </aside>
);

export default ContactDetails;
