"use client";

import { useEffect, useRef, useState } from "react";
import { RiCloseLine } from "@remixicon/react";
import { formatPrice, getColours, getSizes, swatchFor } from "@/data/products";
import { ONE_SIZE, isSizeAvailable } from "@/lib/zcom/adapters";
import type { Product } from "@/types";

export type QuickAddFn = (id: string, size: string, colour?: string) => void;

// Nothing to choose: one size and at most one colour — a + adds straight away
export const needsNoChoice = (product: Product) => {
  const sizes = getSizes(product);
  return sizes.length === 1 && sizes[0] === ONE_SIZE && getColours(product).length <= 1;
};

type QuickAddPickerProps = {
  product: Product;
  onAdd: QuickAddFn;
  onClose: () => void;
  /** Placement only (margins, absolute positioning) */
  className?: string;
  /** Scroll the picker into view when it opens below the fold (the cart drawer) */
  scrollIntoView?: boolean;
};

// Quick add after a +: pick a colour (if it comes in more than one), then tapping a size adds it to the cart.
// Sizes sold out in the chosen colour are struck through. Escape closes it.
const QuickAddPicker = ({ product, onAdd, onClose, className = "", scrollIntoView = false }: QuickAddPickerProps) => {
  const colours = getColours(product);
  const sizes = getSizes(product);
  const [colour, setColour] = useState(product.colour || colours[0]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollIntoView) return;
    const id = requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    return () => cancelAnimationFrame(id);
  }, [scrollIntoView]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      role="group"
      aria-label={`Choose colour and size for ${product.title}`}
      className={`border border-line bg-white p-4 text-left animate-panel-in ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="min-w-0 truncate text-sm text-ink">
          {product.title} <span className="text-muted">· {formatPrice(product.price)}</span>
        </p>
        <button type="button" aria-label="Close" onClick={onClose} className="-m-1 shrink-0 p-1 text-ink transition-opacity hover:opacity-60">
          <RiCloseLine size={16} />
        </button>
      </div>

      {colours.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="text-xs text-muted">
            Colour: <span className="text-ink">{colour}</span>
          </p>
          <div role="radiogroup" aria-label="Colour" className="flex gap-1.5">
            {colours.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={c === colour}
                aria-label={c}
                title={c}
                onClick={() => setColour(c)}
                className={`center size-6 rounded-full border transition-colors duration-300 ${
                  c === colour ? "border-ink" : "border-transparent hover:border-ink/30"
                }`}
              >
                <span aria-hidden="true" className="size-4 rounded-full ring-1 ring-ink/10" style={{ background: swatchFor(c) }} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={colours.length > 1 ? "mt-3" : "mt-4"}>
        <p className="text-xs text-muted">Choose a size to add it</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {sizes.map((s) => {
            const soldOut = !isSizeAvailable(product, s, colour);
            return (
              <button
                key={s}
                type="button"
                disabled={soldOut}
                title={soldOut ? `${s} — sold out` : undefined}
                aria-label={soldOut ? `${s}, sold out` : `Add ${product.title}, ${[colour, s].filter(Boolean).join(", ")}, to cart`}
                onClick={() => onAdd(product.id, s, colour)}
                className={`h-8 border border-ink/30 text-xs text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 disabled:hover:border-ink/30 disabled:hover:bg-transparent disabled:hover:text-ink ${
                  s.length > 3 ? "px-3" : "w-10"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuickAddPicker;
