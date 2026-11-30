"use client";

import { useEffect, useState } from "react";
import { useDeliveryUpdate } from "@zcom/storefront-kit/client";
import {
  DELIVERY_UPDATE_ERROR_COPY,
  DELIVERY_UPDATE_PATH,
  deliveryUpdateTokenOf,
  type DeliveryUpdateForm,
} from "@zcom/storefront-kit/core";
import NoticePage from "@/components/sections/notice/NoticePage";
import Button from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/form";

type Field = Exclude<keyof DeliveryUpdateForm, "note" | "preferredDate">;

const FIELDS: { name: Field; label: string; autoComplete: string; type?: string; inputMode?: "numeric" | "tel" }[] = [
  { name: "address1", label: "Address", autoComplete: "address-line1" },
  { name: "address2", label: "Apartment, landmark (optional)", autoComplete: "address-line2" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
  { name: "pincode", label: "PIN code", autoComplete: "postal-code", inputMode: "numeric" },
  { name: "phone", label: "Phone", autoComplete: "tel", type: "tel", inputMode: "tel" },
];

const STATUS_COPY: Record<string, { title: string; text: string }> = {
  CLOSED: { title: "Can't be changed", text: "This delivery was delivered, sent back, or the next attempt is already arranged." },
  EXPIRED: { title: "Link expired", text: "Reply to our WhatsApp message and we'll help you with the delivery." },
  INVALID: { title: "Link not valid", text: "Please use the link from our WhatsApp message or email." },
};

const errorText = (error: string | null) =>
  error ? (DELIVERY_UPDATE_ERROR_COPY as Record<string, string>)[error] ?? "Something went wrong. Try again." : null;

const DeliveryForm = ({ token }: { token: string | null }) => {
  const { status, page, loading, error, canSubmit, submit, saving, saveError } = useDeliveryUpdate(token);
  const [form, setForm] = useState<DeliveryUpdateForm>({});
  const [saved, setSaved] = useState(false);
  const set = (name: keyof DeliveryUpdateForm) => (value: string) => setForm((f) => ({ ...f, [name]: value }));

  if (loading && !page) {
    return (
      <NoticePage eyebrow="Delivery" title="One moment">
        <p aria-busy="true">Loading your delivery…</p>
      </NoticePage>
    );
  }
  if (error) {
    return (
      <NoticePage eyebrow="Delivery" title="Something went wrong" action={{ href: "/pages/contact", label: "Contact us" }}>
        <p>{errorText(error)}</p>
      </NoticePage>
    );
  }
  if (!canSubmit) {
    const copy = STATUS_COPY[status ?? ""] ?? STATUS_COPY.INVALID;
    return (
      <NoticePage eyebrow="Delivery" title={copy.title} action={{ href: "/pages/contact", label: "Contact us" }}>
        <p>{copy.text}</p>
      </NoticePage>
    );
  }

  const where = page?.city ? ` to ${page.city}${page.pincode ? ` ${page.pincode}` : ""}` : "";
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await submit(form)) setSaved(true);
  };

  return (
    <NoticePage eyebrow={page?.orderNo ? `Order ${page.orderNo}` : "Delivery"} title="Update your delivery">
      <p>
        {page?.courierName ?? "The courier"} couldn&apos;t deliver your order{where}. Tell us what to change and we&apos;ll
        ask them to try again.
      </p>
      {(saved || page?.status === "SUBMITTED") && (
        <p role="status" className="mt-4 text-ink">
          Thank you, we&apos;ve got your details. You can still change them below.
        </p>
      )}
      <form noValidate onSubmit={onSubmit} className="mt-8 flex flex-col gap-4 text-left">
        {FIELDS.map((f) => (
          <TextField
            key={f.name}
            label={f.label}
            name={f.name}
            type={f.type ?? "text"}
            inputMode={f.inputMode}
            autoComplete={f.autoComplete}
            value={form[f.name] ?? ""}
            onChange={set(f.name)}
          />
        ))}
        <label className="flex flex-col gap-1 text-xs text-muted">
          Deliver on (optional)
          <input
            type="date"
            name="preferredDate"
            min={page?.earliestDate}
            max={page?.latestDate}
            value={form.preferredDate ?? ""}
            onChange={(e) => set("preferredDate")(e.target.value)}
            className="border-b border-ink/30 py-2 text-sm text-ink outline-none focus:border-ink"
          />
        </label>
        <TextArea label="Note for the courier (optional)" rows={3} maxLength={500} value={form.note ?? ""} onChange={set("note")} />
        {saveError && (
          <p role="alert" className="text-xs text-danger">
            {errorText(saveError)}
          </p>
        )}
        <Button type="submit" disabled={saving} aria-busy={saving} className="mt-4 w-full">
          {saving ? "Saving…" : "Save delivery details"}
        </Button>
      </form>
    </NoticePage>
  );
};

const DeliveryUpdate = () => {
  // Read the link once, then drop the token from the address bar (history, analytics page URLs)
  const [token, setToken] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const read = deliveryUpdateTokenOf(window.location.search);
    window.history.replaceState(null, "", DELIVERY_UPDATE_PATH);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the token only exists in the browser's address bar
    setToken(read);
  }, []);

  if (token === undefined) {
    return (
      <NoticePage eyebrow="Delivery" title="One moment">
        <p>Loading your delivery…</p>
      </NoticePage>
    );
  }
  return <DeliveryForm token={token} />;
};

export default DeliveryUpdate;
