"use client";

import { useState } from "react";
import { useBackInStock } from "@zcom/storefront-kit/client";
import { getErrorMessage } from "@zcom/storefront-kit/core";
import { useAuth } from "@/components/providers/AuthProvider";
import { ONE_SIZE, findVariantId } from "@/lib/zcom/adapters";
import { SelectField, TextField } from "@/components/ui/form";
import Button from "@/components/ui/Button";
import type { Product } from "@/types";

// "Notify me" for sizes sold out in the chosen colour (kit useBackInStock). A signed-in shopper is emailed at
// their account address; a guest gives an email and confirms it first (/back-in-stock/confirm).
const ProductNotifyMe = ({ product, colour, soldOutSizes }: { product: Product; colour: string; soldOutSizes: string[] }) => {
  const { user } = useAuth();
  const { request, pending } = useBackInStock();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(soldOutSizes[0] ?? "");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  if (soldOutSizes.length === 0 || !product.zcom) return null;
  const chosen = soldOutSizes.includes(size) ? size : soldOutSizes[0];
  const what = chosen === ONE_SIZE ? "it" : `size ${chosen}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address");
      return;
    }
    try {
      const result = await request({
        productId: product.zcom!.productId,
        variantId: findVariantId(product, chosen, colour),
        email: user ? undefined : email.trim(),
      });
      setDone(
        result?.needsConfirmation
          ? "Check your inbox: confirm your email and we'll write when it's back."
          : `We'll email you when ${what} is back.`,
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (done) {
    return (
      <p role="status" className="mt-2 text-right text-xs text-ink">
        {done}
      </p>
    );
  }

  if (!open) {
    return (
      <p className="mt-1 text-right text-xs text-muted">
        {soldOutSizes.includes(ONE_SIZE) ? "Sold out?" : "Size sold out?"}{" "}
        <button type="button" onClick={() => setOpen(true)} className="text-ink underline underline-offset-2 transition-opacity hover:opacity-60">
          Notify me
        </button>
      </p>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="mt-3 flex animate-panel-in flex-col gap-3 border-t border-line pt-4 text-left">
      <p className="text-xs text-muted">Tell us which size, and we&apos;ll email you when it&apos;s back.</p>
      {soldOutSizes.length > 1 && (
        <SelectField
          label="Size"
          name="notify-size"
          options={soldOutSizes}
          value={chosen}
          onChange={setSize}
        />
      )}
      {!user && <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} />}
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      <Button type="submit" size="sm" disabled={pending} aria-busy={pending} className="self-start">
        Notify me{soldOutSizes.length === 1 && chosen !== ONE_SIZE ? ` (size ${chosen})` : ""}
      </Button>
    </form>
  );
};

export default ProductNotifyMe;
