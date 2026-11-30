import { siteConfig } from "@/config/site";
import { rupees } from "@/lib/business";

// Answers for /pages/faq, in line with the policies (src/data/legal.ts). Text takes [links](/path).

export type FaqItem = { q: string; a: string };
export type FaqGroup = { id: string; title: string; items: FaqItem[] };

const { freeOver, fee, dispatchDays, deliveryDays, returnDays } = siteConfig.shipping;

const deliveryCost =
  freeOver == null
    ? "Shipping charges, if any, are shown at checkout before you pay."
    : `Shipping is free on orders above ${rupees(freeOver)}. Below that, ${fee == null ? "the shipping charge is" : `it costs ${rupees(fee)}, `} shown at checkout before you pay.`;

export const faqGroups: FaqGroup[] = [
  {
    id: "orders",
    title: "Orders & payment",
    items: [
      {
        q: "How do I place an order?",
        a: "Choose your size, add the piece to your bag and select Securely checkout. You'll receive an order confirmation by email as soon as it's placed.",
      },
      {
        q: "Which payment methods do you accept?",
        a: "Cards, UPI, net banking and wallets, as shown at checkout. Payments are processed securely by our payment gateway, and we never store your card or bank details.",
      },
      {
        q: "Can I change or cancel my order?",
        a: "You can cancel an order before it is dispatched by emailing us with your order number, and prepaid orders cancelled this way are refunded in full. Once an order is dispatched, it can't be cancelled. See our [Returns, Refund and Cancellation Policy](/policies/refund-policy).",
      },
      {
        q: "Do I need an account to shop?",
        a: "No — you can check out as a guest. With an account you can track your orders, save pieces to your wishlist and check out faster with saved addresses.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    items: [
      {
        q: "How much does delivery cost?",
        a: `${deliveryCost} See our [Shipping and Delivery Policy](/policies/shipping-policy).`,
      },
      {
        q: "How long will my order take?",
        a: `Orders are dispatched within ${dispatchDays} working days, and delivery then usually takes ${deliveryDays} working days, depending on your location.`,
      },
      {
        q: "How can I track my order?",
        a: "Once your order is dispatched, you'll receive a tracking link by email, SMS or WhatsApp. If you have an account, you can also follow every order from My Orders.",
      },
      {
        q: "Do you ship outside India?",
        a: "Not at the moment. We deliver across India to serviceable pincodes, which you can check at checkout.",
      },
    ],
  },
  {
    id: "returns",
    title: "Returns & exchanges",
    items: [
      {
        q: "What is your returns policy?",
        a: `You can request a size exchange or a return within ${returnDays} days of delivery. Pieces must be unused, unwashed, with all tags and original packaging. Sale or discounted items and gift cards can't be exchanged or returned. See our [Returns, Refund and Cancellation Policy](/policies/refund-policy).`,
      },
      {
        q: "How do I start a return?",
        a: "Email us with your order number and the reason for the exchange or return, and we'll guide you through the next steps.",
      },
      {
        q: "When will I receive my refund?",
        a: "Refunds are processed within 7 working days of approval, to the original payment method. Your bank may take a few more days to show it.",
      },
      {
        q: "Can I exchange for a different size?",
        a: "Yes, depending on stock. If your size isn't available, we'll issue store credit.",
      },
      {
        q: "What if my piece arrives damaged or wrong?",
        a: "Email us within 48 hours of delivery with photos and an unboxing video. Once verified, we'll replace the item or refund it in full, including shipping.",
      },
    ],
  },
  {
    id: "sizing",
    title: "Sizing & fit",
    items: [
      {
        q: "How do I find my size?",
        a: "Each product page describes the fit — for example relaxed or wide-leg. If you're between sizes, size down for a closer fit or up for a looser one.",
      },
      {
        q: "Are your pieces unisex?",
        a: "Many of our tees and joggers are designed with a relaxed, unisex fit. Each product page notes how the piece is cut.",
      },
      {
        q: "Can someone help me choose?",
        a: "Of course. [Contact us](/pages/contact) and we'll gladly help with sizing and styling.",
      },
    ],
  },
  {
    id: "care",
    title: "Product care",
    items: [
      {
        q: "How should I wash my printed tees?",
        a: "Turn them inside out, wash cold on a gentle cycle and dry flat in the shade. Avoid tumble drying and don't iron directly over the print.",
      },
      {
        q: "Will the print fade?",
        a: "Our prints are made to last. Washing inside out at a low temperature keeps colours vivid for longer.",
      },
      {
        q: "Why does my piece look slightly different from the photos?",
        a: "Our artworks are printed and finished with care, so small variations from piece to piece are natural — they make each one your own.",
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    items: [
      {
        q: "How do I create an account?",
        a: "Select the account icon at the top of any page and choose Create account. You'll need your name, email, phone number and a password.",
      },
      {
        q: "How do I update my details?",
        a: "Sign in and go to Account Settings to change your name, phone number, password and communication preferences.",
      },
      {
        q: "How do I delete my account?",
        a: "Go to Account Settings and choose Delete account. This permanently removes your account, order history and saved addresses.",
      },
    ],
  },
];
