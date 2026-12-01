"use client";

import { useState } from "react";
import Link from "next/link";
import { RiCheckLine } from "@remixicon/react";
import { isValidPhoneNumber, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";
import { PhoneField, SelectField, TextArea, TextField } from "@/components/ui/form";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { siteConfig } from "@/config/site";
import { useContactForm } from "@zcom/storefront-kit/client";
import { getErrorMessage } from "@zcom/storefront-kit/core";
import {
  CONTACT_TOPICS,
  MESSAGE_MAX,
  ORDER_TOPICS,
  validateContact,
  type ContactErrors,
  type ContactPayload,
  type ContactTopic,
} from "@/lib/contact";

type Values = Omit<ContactPayload, "phone"> & { phoneCountry: CountryCode; phone: string };

const EMPTY: Values = {
  topic: CONTACT_TOPICS[0],
  firstName: "",
  lastName: "",
  email: "",
  phoneCountry: siteConfig.address.country as CountryCode,
  phone: "",
  orderNumber: "",
  message: "",
};

const ContactForm = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  // Saved as a contact message in the store's Zcom dashboard (customer service submitContactForm)
  const contact = useContactForm();

  // Signed in: start with the account's name, email and phone (once per user)
  const [prefilledFor, setPrefilledFor] = useState<string | null>(null);
  if (user && prefilledFor !== user.id) {
    setPrefilledFor(user.id);
    setValues((v) => ({
      ...v,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneCountry: user.phoneCountry,
      phone: user.phone,
    }));
  }

  const set = <K extends keyof Values>(key: K) => (value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key as keyof ContactErrors]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const needsOrder = ORDER_TOPICS.includes(values.topic);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { phoneCountry, phone, ...rest } = values;
    const payload: ContactPayload = {
      ...rest,
      orderNumber: needsOrder ? values.orderNumber : "",
      phone: phone.trim() ? (parsePhoneNumberFromString(phone, phoneCountry)?.number ?? phone) : "",
    };

    const found = validateContact(payload);
    if (phone.trim() && !isValidPhoneNumber(phone, phoneCountry)) found.phone = "Enter a valid number for the selected country";
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error("Please check the highlighted fields");
      return;
    }

    // Honeypot: a hidden field people never see; bots that fill it get a quiet "success"
    if (honeypot) {
      setSent(true);
      return;
    }

    setPending(true);
    try {
      const subject = payload.orderNumber ? `${payload.topic} (order ${payload.orderNumber})` : payload.topic;
      const ok = await contact.submit({
        name: `${payload.firstName} ${payload.lastName}`.trim(),
        email: payload.email.trim(),
        phoneNumber: payload.phone,
        subject,
        message: payload.message.trim(),
      });
      if (!ok) {
        toast.error("We couldn't send your message", { description: "Please try again in a moment." });
        return;
      }
      setSent(true);
      toast.success("Message sent");
    } catch (error) {
      toast.error("We couldn't send your message", { description: getErrorMessage(error) });
    } finally {
      setPending(false);
    }
  };

  if (sent) {
    return (
      <div className="contact-sent flex animate-panel-in flex-col items-start">
        <span className="center size-10 rounded-full bg-deep text-white">
          <RiCheckLine size={20} />
        </span>
        <h2 className="primary-font mt-6 text-2xl text-ink md:text-3xl">Thank you, {values.firstName}</h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          Your message has reached our team. We&apos;ll reply to{" "}
          <span className="text-ink">{values.email}</span> as soon as we can.
        </p>
        <Button
          onClick={() => {
            setSent(false);
            setValues((v) => ({ ...v, orderNumber: "", message: "" }));
          }}
          className="mt-10"
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="contact-form relative lg:flex lg:min-h-0 lg:flex-col" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" className="secondary-font text-xs uppercase tracking-wide text-ink">
        Send us a message
      </h2>

      {/* Laptops and up: the form fills its column; the message row (last) takes whatever height is left, down to ~2 lines */}
      <div className="mt-4 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:min-h-0 lg:flex-1 lg:grid-rows-[repeat(4,auto)_minmax(0,1fr)] lg:gap-y-4 lg:[@media(height<42rem)]:gap-y-2">
        <SelectField
          label="Topic"
          name="topic"
          options={[...CONTACT_TOPICS]}
          className="sm:col-span-2"
          value={values.topic}
          onChange={(t) => set("topic")(t as ContactTopic)}
          error={errors.topic}
        />
        <TextField
          label="First name"
          autoComplete="given-name"
          value={values.firstName}
          onChange={set("firstName")}
          error={errors.firstName}
        />
        <TextField
          label="Last name"
          autoComplete="family-name"
          value={values.lastName}
          onChange={set("lastName")}
          error={errors.lastName}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          className="sm:col-span-2"
          value={values.email}
          onChange={set("email")}
          error={errors.email}
        />
        <PhoneField
          label="Phone (optional)"
          className={needsOrder ? "" : "sm:col-span-2"}
          country={values.phoneCountry}
          value={values.phone}
          onCountryChange={set("phoneCountry")}
          onChange={set("phone")}
          error={errors.phone}
        />
        {needsOrder && (
          <TextField
            label="Order number"
            optional
            className="animate-panel-in"
            value={values.orderNumber}
            onChange={(v) => set("orderNumber")(v.toUpperCase())}
          />
        )}
        <TextArea
          label="Message"
          rows={4}
          maxLength={MESSAGE_MAX}
          className="sm:col-span-2 lg:flex lg:flex-col lg:[&>div:first-child]:flex lg:[&>div:first-child]:flex-1 lg:[&>div:first-child]:min-h-0 lg:[&>div:first-child]:flex-col lg:[&_textarea]:min-h-16 lg:[&_textarea]:flex-1"
          value={values.message}
          onChange={set("message")}
          error={errors.message}
        />
      </div>

      {/* Honeypot — hidden from people and screen readers; bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8 lg:mt-6">
        <Button type="submit" disabled={pending} className="w-full shrink-0 sm:w-auto sm:px-12">
          {pending ? "Sending…" : "Send message"}
        </Button>
        <p className="text-xs leading-relaxed text-muted">
          We only use your details to reply. See our{" "}
          <Link href="/policies/privacy-policy" className="text-ink underline underline-offset-2 hover:opacity-60">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
};

export default ContactForm;
