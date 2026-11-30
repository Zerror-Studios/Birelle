"use client";

import { useState } from "react";
import { isValidPhoneNumber } from "libphonenumber-js";
import { useAuth as useZcomAuth, useMyEmailPreferences, useMyWhatsAppPreferences } from "@zcom/storefront-kit/client";
import { WHATSAPP_OPT_IN_LABEL, getErrorMessage } from "@zcom/storefront-kit/core";
import { Checkbox, PhoneField, TextField } from "@/components/ui/form";
import { toDialCode } from "@/lib/zcom/adapters";
import {
  EMAIL_CONFIRMATION_HINT,
  EMAIL_CONSENT_LABEL,
  EMAIL_NOTICE_VERSION,
  WHATSAPP_NOTICE_VERSION,
  consentErrorMessage,
  savedMessage,
  subscriptionCopy,
} from "@/lib/consent";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import type { User } from "@/types";
import Button from "@/components/ui/Button";
import { AccountHeading, Panel } from "./ui";

// --- Personal details ---------------------------------------------------------

const DetailsForm = ({ user }: { user: User }) => {
  const { updateUser } = useAuth();
  const toast = useToast();
  const initial = { firstName: user.firstName, lastName: user.lastName, phoneCountry: user.phoneCountry, phone: user.phone };
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof initial, string>>>({});

  const dirty = (Object.keys(initial) as (keyof typeof initial)[]).some((k) => values[k] !== initial[k]);

  const set = <K extends keyof typeof initial>(key: K) => (value: (typeof initial)[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (!values.firstName.trim()) found.firstName = "Enter your first name";
    if (!values.lastName.trim()) found.lastName = "Enter your last name";
    if (!isValidPhoneNumber(values.phone, values.phoneCountry)) found.phone = "Enter a valid number for the selected country";
    setErrors(found);
    if (Object.keys(found).length) return;

    updateUser({ ...values, firstName: values.firstName.trim(), lastName: values.lastName.trim() });
    toast.success("Your details have been updated");
  };

  return (
    <Panel title="Personal details">
      <form noValidate onSubmit={submit}>
        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <TextField
            label="First name*"
            autoComplete="given-name"
            value={values.firstName}
            onChange={set("firstName")}
            error={errors.firstName}
          />
          <TextField
            label="Last name*"
            autoComplete="family-name"
            value={values.lastName}
            onChange={set("lastName")}
            error={errors.lastName}
          />
          {/* Email is the sign-in name, so it isn't editable here */}
          <div className="sm:col-span-2">
            <TextField label="Email" type="email" value={user.email} onChange={() => {}} readOnly className="opacity-60" />
            <p className="mt-1.5 text-xs text-muted">Your email is used to sign in. Contact us to change it.</p>
          </div>
          <PhoneField
            label="Contact number*"
            className="sm:col-span-2"
            country={values.phoneCountry}
            value={values.phone}
            onCountryChange={set("phoneCountry")}
            onChange={set("phone")}
            error={errors.phone}
          />
        </div>
        <Button type="submit" disabled={!dirty} className="mt-8">
          Save changes
        </Button>
      </form>
    </Panel>
  );
};

// --- Password ---------------------------------------------------------------

// The store has no in-account password change: like "Forgot your password?", it emails a reset link
// (to /reset-password) to the sign-in address
const PasswordPanel = ({ user }: { user: User }) => {
  const zcomAuth = useZcomAuth();
  const toast = useToast();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    setSending(true);
    try {
      await zcomAuth.requestPasswordReset(user.email);
      setSent(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <Panel title="Password">
      <p className="max-w-lg text-sm leading-relaxed text-muted">
        {sent
          ? `We've emailed a link to ${user.email}. Open it to choose a new password; it works for 30 minutes.`
          : `To change your password, we'll email a secure link to ${user.email}.`}
      </p>
      <Button onClick={send} disabled={sending} aria-busy={sending} className="mt-8">
        {sent ? "Send the link again" : "Email me a reset link"}
      </Button>
    </Panel>
  );
};

// --- Communication ------------------------------------------------------------

// News and offers by email (kit 2.1.0): subscribing is pending until the shopper clicks the confirmation email
const EmailBox = () => {
  const toast = useToast();
  const email = useMyEmailPreferences({ noticeVersion: EMAIL_NOTICE_VERSION });
  const subscription = email.preferences?.subscription;
  const status = subscriptionCopy(subscription);

  const change = async (marketing: boolean) => {
    const next = await email.save(marketing);
    if (next) toast.success(savedMessage(next.subscription));
  };

  if (email.loading && !email.preferences) return <p className="text-sm text-muted">Loading your email preferences…</p>;
  if (email.error) return <p className="text-sm text-danger">{consentErrorMessage(email.error)}</p>;

  return (
    <div>
      <Checkbox
        checked={subscription === "subscribed" || subscription === "pending"}
        onChange={(checked) => void change(checked)}
        label={<span className="text-sm">{EMAIL_CONSENT_LABEL}</span>}
      />
      <p className="mt-1.5 pl-[1.625rem] text-xs text-muted">{subscription === "unsubscribed" ? EMAIL_CONFIRMATION_HINT : status.description}</p>
      {email.saveError && (
        <p role="alert" className="mt-1.5 pl-[1.625rem] text-xs text-danger">
          {consentErrorMessage(email.saveError, email.retryAfterMs)}
        </p>
      )}
    </div>
  );
};

// Updates and offers on WhatsApp (kit 2.2.0): opting in sends a WhatsApp "Yes" message; pending until tapped.
// The number is asked for the first time (prefilled with the account's).
const WhatsAppBox = ({ user }: { user: User }) => {
  const toast = useToast();
  const whatsapp = useMyWhatsAppPreferences({ noticeVersion: WHATSAPP_NOTICE_VERSION });
  const prefs = whatsapp.preferences;
  const [asking, setAsking] = useState(false);
  const [phoneCountry, setPhoneCountry] = useState(user.phoneCountry);
  const [phone, setPhone] = useState(user.phone);

  const optOut = async () => {
    if (await whatsapp.save(false)) toast.success("Saved. You won't get WhatsApp updates any more.");
  };
  const optIn = async () => {
    const next = await whatsapp.save(true, prefs?.phone && !asking ? null : `${toDialCode(phoneCountry)}${phone}`);
    if (next) {
      setAsking(false);
      toast.success(next.pending ? "Check WhatsApp and tap Yes to confirm." : "Saved. You'll get updates on WhatsApp.");
    }
  };

  if (whatsapp.loading && !prefs) return <p className="text-sm text-muted">Loading your WhatsApp preferences…</p>;
  if (whatsapp.error) return <p className="text-sm text-danger">{consentErrorMessage(whatsapp.error)}</p>;

  const on = !!prefs && (prefs.optedIn || prefs.pending);
  return (
    <div>
      <Checkbox
        checked={on || asking}
        onChange={(checked) => {
          if (!checked) {
            setAsking(false);
            if (on) void optOut();
          } else if (prefs?.phone) void optIn();
          else setAsking(true);
        }}
        label={<span className="text-sm">{WHATSAPP_OPT_IN_LABEL}</span>}
      />
      <p className="mt-1.5 pl-[1.625rem] text-xs text-muted">
        {prefs?.pending
          ? "Waiting for your Yes on WhatsApp."
          : prefs?.optedIn
            ? `On for ${prefs.phone ?? "your number"}.`
            : "We only message the number you give us, and you can stop at any time."}
      </p>
      {asking && (
        <div className="mt-4 flex animate-panel-in flex-col gap-4 pl-[1.625rem] sm:flex-row sm:items-end">
          <PhoneField
            label="WhatsApp number*"
            className="flex-1"
            country={phoneCountry}
            value={phone}
            onCountryChange={setPhoneCountry}
            onChange={setPhone}
          />
          <Button onClick={optIn} disabled={whatsapp.saving} aria-busy={whatsapp.saving}>
            Send confirmation
          </Button>
        </div>
      )}
      {whatsapp.saveError && (
        <p role="alert" className="mt-1.5 pl-[1.625rem] text-xs text-danger">
          {consentErrorMessage(whatsapp.saveError, whatsapp.retryAfterMs)}
        </p>
      )}
    </div>
  );
};

const Preferences = ({ user }: { user: User }) => (
  <Panel title="Communication">
    <div className="flex flex-col gap-6">
      <EmailBox />
      <WhatsAppBox user={user} />
      <p className="text-xs text-muted">Emails about your orders always reach you.</p>
    </div>
  </Panel>
);

// --- Delete account -----------------------------------------------------------

const DeleteAccount = () => {
  const { deleteAccount } = useAuth();
  const [confirming, setConfirming] = useState(false);

  return (
    <Panel title="Delete account">
      <p className="max-w-lg text-sm leading-relaxed text-muted">
        This permanently removes your account, order history and saved addresses. It can&apos;t be undone.
      </p>
      {confirming ? (
        <div className="mt-6 flex animate-panel-in flex-col gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-ink sm:mr-3">Are you sure?</p>
          <button
            type="button"
            onClick={deleteAccount}
            className="secondary-font h-12 bg-danger px-8 text-sm uppercase leading-none text-white transition-colors duration-500 hover:bg-ink"
          >
            Yes, delete my account
          </button>
          <Button onClick={() => setConfirming(false)}>Keep my account</Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-6 text-sm text-danger underline underline-offset-4 transition-opacity hover:opacity-70"
        >
          Delete my account
        </button>
      )}
    </Panel>
  );
};

const AccountSettings = () => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="account-settings">
      <AccountHeading title="Account Settings" description="Update your details, password and how we keep in touch." />
      <div className="mt-8 flex flex-col gap-4 md:mt-10 lg:gap-6">
        <DetailsForm user={user} />
        <PasswordPanel user={user} />
        <Preferences user={user} />
        <DeleteAccount />
      </div>
    </div>
  );
};

export default AccountSettings;
