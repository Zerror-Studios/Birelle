"use client";

import { useSignupForm } from "@zcom/storefront-kit/client";
import type { SignupFormData } from "@zcom/storefront-kit/core";
import Button from "@/components/ui/Button";
import { EMAIL_CONFIRMATION_HINT, signupFormMessage } from "@/lib/consent";

// One of the store's own sign-up forms (dashboard Marketing › Forms; kit 2.1.0 / 2.2.0), in Birelle's styling.
// Fields come from the form (email, optional first name, optional WhatsApp number with its unticked box).
// Every text of a form is plain text. Success is always "check your inbox" (double opt-in).

type Props = {
  form: SignupFormData;
  idPrefix: string;
  titleId?: string;
  descriptionId?: string;
  /** Pop-up: a "Continue shopping" button after a sign-up */
  onDone?: () => void;
};

const inputClass =
  "w-full border-b border-ink/30 bg-transparent py-2 text-sm text-ink outline-none transition-colors hover:border-ink/60 focus:border-ink aria-[invalid=true]:border-danger";

const SignupFormBody = ({ form, idPrefix, titleId = `${idPrefix}-title`, descriptionId = `${idPrefix}-description`, onDone }: Props) => {
  const signup = useSignupForm(form._id, { form, idPrefix });
  const view = signup.view;
  if (!view) return null;

  const status = signupFormMessage(signup.state, signup.retryAfterMs, signup.message);
  const done = signup.state === "pending";
  const sending = signup.state === "sending";
  const messageId = `${idPrefix}-message`;
  const noticeId = `${idPrefix}-notice`;

  return (
    <div className="signup-form">
      <h2 id={titleId} className="secondary-font text-sm uppercase tracking-wide">
        {view.heading || "Join the list"}
      </h2>
      {view.description && (
        <p id={descriptionId} className="mt-2 text-xs leading-relaxed text-muted">
          {view.description}
        </p>
      )}

      {!done && (
        <form noValidate onSubmit={signup.handleSubmit} className="mt-4 flex flex-col gap-4">
          {view.fields.map((field) => {
            const props = signup.inputProps(field.name);
            if (!props) return null;
            return (
              <div key={field.name}>
                <label htmlFor={props.id} className="text-xs text-muted">
                  {field.label}
                  {field.required ? "" : " (optional)"}
                </label>
                <input {...props} className={inputClass} aria-describedby={`${noticeId} ${messageId}`} />
              </div>
            );
          })}
          {signup.whatsappCheckboxProps && view.whatsapp && (
            <label htmlFor={signup.whatsappCheckboxProps.id} className="flex cursor-pointer items-start gap-2.5 text-xs text-ink">
              <input {...signup.whatsappCheckboxProps} className="mt-0.5 size-4 accent-deep" />
              {view.whatsapp.label}
            </label>
          )}
          {signup.honeypotProps && (
            <div className="sr-only" aria-hidden="true">
              <label htmlFor={signup.honeypotProps.id}>{view.honeypot.label}</label>
              <input {...signup.honeypotProps} />
            </div>
          )}
          <Button type="submit" size="sm" disabled={sending} aria-busy={sending} className="self-start">
            {sending ? "Signing up…" : view.buttonText || "Sign up"}
          </Button>
          <p id={noticeId} className="text-[0.6875rem] leading-relaxed text-muted">
            {view.consentText} {EMAIL_CONFIRMATION_HINT}
          </p>
        </form>
      )}

      <p
        id={messageId}
        role={status.isError ? "alert" : "status"}
        aria-live={status.isError ? "assertive" : "polite"}
        className={`mt-3 text-xs ${status.isError ? "text-danger" : "text-ink"}`}
      >
        {status.text}
      </p>
      {done && onDone && (
        <Button size="sm" onClick={onDone} className="mt-4">
          Continue shopping
        </Button>
      )}
    </div>
  );
};

export default SignupFormBody;
