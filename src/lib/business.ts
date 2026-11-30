import { siteConfig } from "@/config/site";

// The registered business behind the store, as the policies and /pages/contact quote it. A detail that isn't
// filled in yet in src/config/site.ts reads as "[label]", which <RichText> highlights, so a gap shows
// on the page instead of a sentence quietly missing a word.

/** The value, or a "[label]" placeholder while it is empty */
export const fill = (value: string | number | null | undefined, label: string) =>
  value === "" || value == null ? `[${label}]` : String(value);

const rupeeFormat = new Intl.NumberFormat(siteConfig.language, {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** "₹2,500", or a placeholder while the amount isn't set */
export const rupees = (amount: number | null, label = "₹ amount") => (amount == null ? `[${label}]` : rupeeFormat.format(amount));

const { contact, address, grievanceOfficer } = siteConfig;

export const business = {
  brand: siteConfig.name,
  company: fill(siteConfig.legalName, "Registered company name"),
  website: siteConfig.url.replace(/^https?:\/\//, ""),
  email: fill(contact.email, "support email"),
  phone: fill(contact.phone, "phone number"),
  address: fill(
    [address.street, address.city, address.state, address.postalCode].filter(Boolean).join(", "),
    "Registered office address",
  ),
  gateway: fill(siteConfig.paymentGateway, "payment gateway name"),
  jurisdiction: fill(siteConfig.jurisdiction, "City"),
  grievance: {
    name: fill(grievanceOfficer.name, "Grievance Officer name"),
    email: fill(grievanceOfficer.email, "Grievance Officer email"),
    phone: fill(grievanceOfficer.phone, "Grievance Officer phone"),
  },
};
