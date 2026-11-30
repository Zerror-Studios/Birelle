import { siteConfig } from "@/config/site";
import { business, fill, rupees } from "@/lib/business";

// ---------------------------------------------------------------------------
// The store's four policies, word for word from Birelle's policy PDFs (November 2026):
// /policies/privacy-policy (with the cookie wording), /policies/terms-of-service, /policies/shipping-policy and
// /policies/refund-policy (Shopify's paths).
// Business details come from src/config/site.ts; any still empty there show as a highlighted [placeholder].
// ---------------------------------------------------------------------------

/** A paragraph, a bullet list, a table, or the "operated by" contact card. Text takes **bold**, [links](/path) and emails. */
export type LegalBlock =
  | string
  | { list: string[] }
  | { table: { head: string[]; rows: string[][] } }
  | { contact: true };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

export type LegalDoc = {
  slug: string;
  eyebrow: string;
  title: string;
  /** Short name for the policy switcher */
  short: string;
  intro: string;
  updated: string; // ISO date
  sections: LegalSection[];
};

const { brand, company, website, email, gateway } = business;
const { shipping } = siteConfig;
const UPDATED = "2026-11-27";

// Indian law (IT Rules 2011, DPDP Act 2023) asks for a named Grievance Officer
const grievanceOfficer: LegalSection = {
  id: "grievance-officer",
  title: "Grievance Officer",
  blocks: [
    `As required under Indian law, our Grievance Officer is ${business.grievance.name}, reachable at ${business.grievance.email} or ${business.grievance.phone}. Complaints are acknowledged within 48 hours and resolved within 30 days.`,
  ],
};

const contactSection: LegalSection = { id: "contact", title: "Contact", blocks: [{ contact: true }] };

// --- Privacy ------------------------------------------------------------------

export const privacyPolicy: LegalDoc = {
  slug: "/policies/privacy-policy",
  eyebrow: "Legal",
  title: "Privacy Policy",
  short: "Privacy",
  intro: `This policy explains what personal information ${company} ("${brand}", "we") collects through ${website}, how we use it and how you can control it. It follows the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023.`,
  updated: UPDATED,
  sections: [
    {
      id: "what-we-collect",
      title: "What we collect",
      blocks: [
        {
          list: [
            "**Details you give us:** name, email, phone number, and billing and delivery address.",
            `**Order details:** what you bought and payment status. Card, UPI and bank details are handled directly by our payment gateway, ${gateway}; we never store them.`,
            "**Browsing data:** IP address, device, browser and pages visited, collected through cookies and analytics tools.",
          ],
        },
      ],
    },
    {
      id: "how-we-use-it",
      title: "How we use it",
      blocks: [
        {
          list: [
            "To process, deliver and support your orders, returns and refunds.",
            "To send order updates by email, SMS or WhatsApp.",
            "To improve the website and prevent fraud.",
            "To send offers, only if you opt in. You can unsubscribe at any time.",
            "To meet legal, tax and accounting requirements.",
          ],
        },
      ],
    },
    {
      id: "sharing",
      title: "Who we share it with",
      blocks: [
        "We never sell your data. We share it only with the payment gateway, courier partners and service providers that help us run the website (hosting, email, analytics), and with authorities when the law requires it.",
      ],
    },
    {
      // The former Cookie Policy, folded in here
      id: "cookies",
      title: "Cookies",
      blocks: [
        "Cookies keep your cart and preferences and help us understand how the website is used. You can turn them off in your browser, though some features may stop working.",
        "Cookies, and similar storage in your browser, are small pieces of information a website saves so it can remember things between visits. We use them in three ways:",
        {
          list: [
            "**Essential:** keep your bag, wishlist, sign-in and preferences working. The website can't run without them.",
            "**Analytics:** show us which pages are visited and how the website performs, so we can improve it.",
            "**Marketing:** measure our ads. Analytics and marketing cookies are used only with your consent.",
          ],
        },
        "Some features load content from other services, such as the country flags in phone fields. Those services have their own privacy and cookie policies.",
      ],
    },
    {
      id: "security",
      title: "Security and retention",
      blocks: [
        "We use secure (HTTPS) connections and reasonable safeguards to protect your data, and keep it only as long as needed for the purposes above or as the law requires.",
      ],
    },
    {
      id: "your-choices",
      title: "Your choices",
      blocks: [
        `You can ask us to access, correct or delete your personal data, or withdraw marketing consent, by emailing ${email}.`,
      ],
    },
    {
      id: "changes",
      title: "Changes",
      blocks: ["We may update this policy at any time. The version on this page, with its last-updated date, applies."],
    },
    grievanceOfficer,
    contactSection,
  ],
};

// --- Terms --------------------------------------------------------------------

export const termsAndConditions: LegalDoc = {
  slug: "/policies/terms-of-service",
  eyebrow: "Legal",
  title: "Terms and Conditions",
  short: "Terms",
  intro: `These Terms apply to your use of ${website} and to every purchase made on it. The website is run by ${company} ("${brand}", "we", "us"). By using the website or placing an order, you agree to these Terms, our Privacy Policy, our Shipping and Delivery Policy and our Returns, Refund and Cancellation Policy.`,
  updated: UPDATED,
  sections: [
    {
      id: "using-the-website",
      title: "Using the website",
      blocks: [
        {
          list: [
            "You must be 18 or older, or use the website with a parent or guardian's consent.",
            "Please give accurate details when you order or create an account. You are responsible for activity under your account.",
            "Do not misuse the website, place fake orders or resell our products commercially without our written consent. We may suspend accounts that do.",
          ],
        },
      ],
    },
    {
      id: "products-and-prices",
      title: "Products and prices",
      blocks: [
        {
          list: [
            "Our pieces are painted and printed, so small differences in colour, print placement and finish are part of the design, not defects. Colours may also look different on different screens.",
            "Prices are in Indian Rupees and include GST unless stated otherwise. Shipping charges, if any, are shown at checkout.",
            "Prices, products and offers can change without notice. If an item is listed at a wrong price by mistake, we may cancel the order and refund you in full.",
          ],
        },
      ],
    },
    {
      id: "orders-and-payment",
      title: "Orders and payment",
      blocks: [
        {
          list: [
            "An order is confirmed only when we dispatch it. We may refuse or cancel any order (for example, if stock runs out, payment is not received, or the order looks fraudulent) and will refund any amount paid.",
            `Payments are processed securely by ${gateway}. We do not store your card or bank details.`,
            "If money is debited but your order is not confirmed, the bank or gateway usually reverses it within 5 to 7 working days. If it doesn't, please contact us.",
          ],
        },
      ],
    },
    {
      id: "intellectual-property",
      title: "Intellectual property",
      blocks: [
        `All designs, artwork, prints, photos, logos and text on this website belong to ${brand}. They may not be copied or used commercially without our written permission.`,
      ],
    },
    {
      id: "liability",
      title: "Liability",
      blocks: [
        "To the extent allowed by law, we are not liable for indirect or consequential loss, or for delays caused by events outside our control (such as courier disruption, natural events or strikes). Our total liability for any order is limited to the amount paid for that order.",
      ],
    },
    {
      id: "governing-law",
      title: "Governing law",
      blocks: [
        `These Terms are governed by the laws of India, and the courts at ${business.jurisdiction} have exclusive jurisdiction.`,
      ],
    },
    {
      id: "changes",
      title: "Changes",
      blocks: ["We may update these Terms at any time. The version on this page, with its last-updated date, applies."],
    },
    grievanceOfficer,
    contactSection,
  ],
};

// --- Shipping -----------------------------------------------------------------

export const shippingPolicy: LegalDoc = {
  slug: "/policies/shipping-policy",
  eyebrow: "Legal",
  title: "Shipping and Delivery Policy",
  short: "Shipping",
  intro: `This policy explains where ${brand} delivers, how long it takes and what it costs, for orders placed on ${website}.`,
  updated: UPDATED,
  sections: [
    {
      id: "where-we-deliver",
      title: "Where we deliver",
      blocks: [
        "We deliver across India to serviceable pincodes, which you can check at checkout. We do not ship outside India at the moment.",
      ],
    },
    {
      id: "dispatch-and-delivery",
      title: "Dispatch and delivery time",
      blocks: [
        `Orders are dispatched within ${shipping.dispatchDays} working days. Delivery then usually takes ${shipping.deliveryDays} working days, depending on your location. These are estimates; courier, weather or festive-season delays are outside our control.`,
      ],
    },
    {
      id: "shipping-charges",
      title: "Shipping charges",
      blocks: [
        {
          table: {
            head: ["Order value", "Shipping"],
            rows: [
              [`Above ${rupees(shipping.freeOver, "₹ free-shipping amount")}`, "Free"],
              [`Below ${rupees(shipping.freeOver, "₹ free-shipping amount")}`, rupees(shipping.fee, "₹ shipping fee")],
              ["Cash on Delivery", fill(shipping.cod, "Available, extra ₹___ / Not available")],
            ],
          },
        },
      ],
    },
    {
      id: "tracking",
      title: "Tracking",
      blocks: ["You will receive a tracking link by email, SMS or WhatsApp once your order is dispatched."],
    },
    {
      id: "delivery-issues",
      title: "Delivery issues",
      blocks: [
        {
          list: [
            "Please check your address and phone number at checkout. We are not responsible for delays or failed delivery caused by incorrect details.",
            "If an order comes back to us undelivered, we will refund the order value less shipping charges, or reship it once you pay the shipping again.",
            "If the package looks tampered with, please refuse it or contact us within 48 hours with photos.",
          ],
        },
      ],
    },
    contactSection,
  ],
};

// --- Returns, refund and cancellation ----------------------------------------

export const refundPolicy: LegalDoc = {
  slug: "/policies/refund-policy",
  eyebrow: "Legal",
  title: "Returns, Refund and Cancellation Policy",
  short: "Refund & Cancellation",
  intro: `This policy explains how to cancel an order, exchange or return a piece, and when you get a refund for purchases on ${website}.`,
  updated: UPDATED,
  sections: [
    {
      id: "cancellation",
      title: "Cancellation",
      blocks: [
        {
          list: [
            `You can cancel an order before it is dispatched by emailing ${email} with your order number. Prepaid orders cancelled this way are refunded in full.`,
            "Once an order is dispatched, it cannot be cancelled.",
          ],
        },
      ],
    },
    {
      id: "exchanges-and-returns",
      title: "Exchanges and returns",
      blocks: [
        {
          list: [
            `You can request a size exchange or a return within ${shipping.returnDays} days of delivery by emailing ${email} with your order number and reason.`,
            "Items must be unused, unwashed, with all tags and original packaging. Items that don't pass our quality check will be sent back to you.",
            "Exchanges depend on stock. If your size is not available, we will issue store credit.",
            `For returns that are not due to a fault on our side, we issue ${fill(shipping.nonFaultReturn, "store credit / a refund")}, less a reverse-pickup fee of ${rupees(shipping.reversePickupFee, "₹ reverse-pickup fee")}.`,
          ],
        },
      ],
    },
    {
      id: "not-eligible",
      title: "Not eligible for exchange or return",
      blocks: ["Sale or discounted items, gift cards, and pieces that are used, washed, altered or missing tags."],
    },
    {
      id: "damaged-or-wrong-items",
      title: "Damaged, defective or wrong items",
      blocks: [
        "Email us within 48 hours of delivery with photos and an unboxing video. Once verified, we will replace the item or refund it in full, including shipping. Small variations in painted or printed details are part of the design and are not defects.",
      ],
    },
    {
      id: "refunds",
      title: "Refunds",
      blocks: [
        {
          list: [
            "Refunds are processed within 7 working days of approval, to the original payment method. Your bank may take a few more days to show it.",
            "For Cash on Delivery orders, refunds are made to a bank account or UPI ID you share with us.",
            "Shipping and COD charges are non-refundable, unless the item was damaged, defective or wrong.",
          ],
        },
      ],
    },
    contactSection,
  ],
};

/** Every policy, in footer order — the switcher on each policy page lists them */
export const policies = [privacyPolicy, termsAndConditions, shippingPolicy, refundPolicy];
