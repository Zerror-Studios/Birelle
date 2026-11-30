"use client";

import { useSignupFormView, useStorefrontSignupForms } from "@zcom/storefront-kit/client";
import { pickFooterSignupForm } from "@zcom/storefront-kit/core";
import SignupFormBody from "./SignupFormBody";

// The store's footer sign-up form (kit 2.1.0): its newest FOOTER form, else its newest INLINE one. The design
// has no newsletter block, so nothing renders until the merchant makes one in Marketing › Forms.
const FooterSignup = ({ className = "" }: { className?: string }) => {
  const { forms } = useStorefrontSignupForms(null);
  const form = pickFooterSignupForm(forms);
  const ref = useSignupFormView(form?._id ?? null, { skip: !form });
  if (!form) return null;
  return (
    <div ref={ref} className={className}>
      <SignupFormBody form={form} idPrefix={`signup-footer-${form._id}`} />
    </div>
  );
};

export default FooterSignup;
