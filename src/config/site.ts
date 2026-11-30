import type { SiteRoute } from "@/types";

export const siteConfig = {
  name: "Birelle",
  // Registered company that runs the store: the payment gateway checks it, and every policy and the contact page
  // quote it. Empty business details below show on the site as a highlighted [placeholder] until filled in.
  legalName: "", // e.g. "Birelle Fashion Private Limited"
  tagline: "Contemporary clothing where art meets everyday expression",
  description:
    "Shop Birelle — contemporary clothing built around art and everyday expression. Painterly tees, trousers, joggers and shorts from the Collection 2026, delivered across India.",
  // Where the site is served (canonical links, sitemap, social cards, payment return), set here as in
  // SAVA; change it to https://birelle.in once the site moves there. NEXT_PUBLIC_SITE_URL overrides it
  // (e.g. http://localhost:3000 in .env.local)
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://birelle.vercel.app",
  locale: "en_IN",
  language: "en-IN",
  // Store currency (the Zcom API charges in it): the Birelle store's, set here as in SAVA
  currency: "INR",
  ogImage: "/og.png",
  logo: "/logo.svg",
  themeColor: "#ffffff",
  keywords: [
    "Birelle",
    "contemporary clothing",
    "designer streetwear",
    "printed t-shirts",
    "art-inspired fashion",
    "wide-leg trousers",
    "joggers",
    "shorts",
    "Collection 2026",
    "luxury menswear",
  ],
  // Support details: /pages/contact, the policy pages and the Organization structured data
  contact: {
    phone: "", // international format, e.g. "+91 22 0000 0000"
    email: "",
    whatsapp: "", // digits with country code, e.g. "919800000000"
    hours: "", // e.g. "Monday to Saturday, 10:00 – 19:00 IST"
  },
  // Registered office address
  address: {
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "IN",
  },
  socials: {
    facebook: "",
    instagram: "",
    twitter: "",
    linkedin: "",
    youtube: "",
  },
  /** @handle for Twitter / X cards, e.g. "@birelle" */
  twitterHandle: "",
  // Named in the Privacy Policy and Terms, as Indian law requires
  grievanceOfficer: {
    name: "",
    email: "",
    phone: "",
  },
  /** City whose courts hear disputes under the Terms, e.g. "Mumbai" */
  jurisdiction: "",
  /** The payment gateway that takes card, UPI and bank payments, e.g. "Razorpay" */
  paymentGateway: "",
  // Shipping and returns terms, quoted by the policies, FAQ, product pages, bag and structured data.
  // Amounts are in rupees; null means not decided yet (a placeholder on the policies, and the bag hides its meter).
  shipping: {
    freeOver: null as number | null, // free shipping on orders above this
    fee: null as number | null, // shipping on orders below it
    cod: "", // e.g. "Available, extra ₹50" or "Not available"
    dispatchDays: "1 to 3", // working days
    deliveryDays: "3 to 7", // working days after dispatch
    returnDays: 14,
    nonFaultReturn: "", // what a change-of-mind return gets: "store credit" or "a refund"
    reversePickupFee: null as number | null,
  },
};

export const siteRoutes: SiteRoute[] = [
  {
    path: "/",
    label: "Home",
    title: "Birelle — Contemporary Clothing & Art-Led Streetwear",
    description: siteConfig.description,
    priority: 1,
  },
  {
    path: "/collections/all",
    label: "All Products",
    title: "Shop All — Tees, Trousers, Joggers & Shorts",
    description:
      "Shop the full Birelle Collection 2026: painterly printed tees, wide-leg trousers, joggers and shorts, delivered across India with 14-day exchanges and returns.",
    priority: 0.9,
  },
  {
    path: "/lookbook",
    label: "Lookbook",
    title: "Lookbook — Collection 2026",
    description:
      "Pick up a piece in the interactive Birelle lookbook and explore every look from the Collection 2026, styled and photographed.",
    priority: 0.8,
  },
  {
    path: "/lookbook/all",
    label: "All Looks",
    title: "All Looks — Collection 2026 Lookbook",
    description:
      "Every look from the Birelle Collection 2026 in one place — browse the full lookbook, styled and photographed, and open any look to shop it.",
    priority: 0.7,
  },
  {
    path: "/pages/contact",
    label: "Contact",
    title: "Contact Us",
    description:
      "Questions about an order, sizing, delivery or returns? Contact Birelle by phone or email, or send us a message.",
    priority: 0.5,
  },
  {
    path: "/pages/faq",
    label: "FAQ",
    title: "FAQ — Orders, Delivery, Returns & Sizing",
    description:
      "Answers to common questions about ordering from Birelle: payment, delivery times, free shipping, returns and exchanges, sizing, and caring for printed pieces.",
    priority: 0.5,
  },
  {
    path: "/policies/privacy-policy",
    label: "Privacy Policy",
    title: "Privacy Policy",
    description: "What personal information Birelle collects, how we use it, the cookies we use and how you can control your data.",
    priority: 0.2,
  },
  {
    path: "/policies/terms-of-service",
    label: "Terms and Conditions",
    title: "Terms and Conditions",
    description: "The terms that apply to using the Birelle website and buying from it: products, prices, orders, payment and liability.",
    priority: 0.2,
  },
  {
    path: "/policies/shipping-policy",
    label: "Shipping and Delivery Policy",
    title: "Shipping and Delivery Policy",
    description: "Where Birelle delivers, how long orders take to arrive, shipping charges, tracking and delivery issues.",
    priority: 0.2,
  },
  {
    path: "/policies/refund-policy",
    label: "Returns, Refund and Cancellation Policy",
    title: "Returns, Refund and Cancellation Policy",
    description: "How to cancel a Birelle order, exchange or return a piece, and when and how refunds are paid.",
    priority: 0.2,
  },
  {
    path: "/pages/about",
    label: "About",
    title: "About Birelle",
    description:
      "BIRELLE is a contemporary clothing brand built around the relationship between art and everyday expression. Meet the founder and the vision.",
    priority: 0.6,
  },
];
