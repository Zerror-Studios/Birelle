"use client";

import { useState } from "react";
import Link from "next/link";
import { RiAddLine, RiCheckLine } from "@remixicon/react";
import { formatPrice, getColours } from "@/data/products";
import { ONE_SIZE } from "@/lib/zcom/adapters";
import type { Product } from "@/types";
import { ImageSkeleton } from "@/components/ui/skeleton";
import QuickAddPicker, { needsNoChoice, type QuickAddFn } from "@/components/ui/QuickAddPicker";
import { useCart } from "@/components/providers/CartProvider";

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// The pieces the page picked (12 fill the 6 × 2 grid), each shown once
const ProductRelated = ({ products }: { products: Product[] }) => {
  const { add } = useCart();
  // The card whose + is open, by position
  const [picking, setPicking] = useState<number | null>(null);
  // Brief tick after a quick add
  const [added, setAdded] = useState<number[]>([]);

  const quickAdd = (index: number): QuickAddFn => (id, size, colour) => {
    add(id, size, colour);
    setPicking(null);
    setAdded((prev) => [...prev, index]);
    window.setTimeout(() => setAdded((prev) => prev.filter((p) => p !== index)), 1800);
  };

  // + asks for colour and size; a piece with nothing to choose goes straight in
  const plus = (product: Product, index: number) => {
    if (needsNoChoice(product)) return quickAdd(index)(product.id, ONE_SIZE, getColours(product)[0]);
    setPicking((open) => (open === index ? null : index));
  };


  return (
    <section id="pdp-related" className="pdp-related section overflow-hidden bg-white">
      <div className="container">
        <h2 className=" text-deep uppercase">You May Also Like</h2>
      </div>

      <ul className="container mt-stack grid grid-cols-2 gap-x-grid gap-y-10 md:mt-16 md:grid-cols-3 lg:grid-cols-6">
        {products.map((p, i) => {
          const isPicking = picking === i;
          const isAdded = added.includes(i);
          return (
            <li key={`${p.id}-${i}`}>
              <article className="group text-center">
                <div className="relative">
                  <Link href={p.href} aria-label={p.title} className="block">
                    <ImageSkeleton className="relative aspect-3/4 center overflow-hidden bg-white">
                      <img
                        src={p.image}
                        alt={p.title}
                        loading="lazy"
                        className={`size-full object-contain transition-transform duration-1000 ${ease} group-hover:scale-105`}
                      />
                    </ImageSkeleton>
                  </Link>
                  {/* Colour and size picker over the image of the card whose + was tapped */}
                  {isPicking && (
                    <QuickAddPicker
                      product={p}
                      onAdd={quickAdd(i)}
                      onClose={() => setPicking(null)}
                      className="absolute inset-x-0 bottom-0 z-1"
                    />
                  )}
                </div>
                <p className="mt-4 text-base text-ink">{formatPrice(p.price)}</p>
                <button
                  type="button"
                  onClick={() => plus(p, i)}
                  aria-expanded={needsNoChoice(p) ? undefined : isPicking}
                  aria-label={needsNoChoice(p) ? `Add ${p.title} to cart` : `Choose colour and size for ${p.title}`}
                  className="group/add mx-auto mt-1 center size-7 text-ink"
                >
                  {isAdded ? (
                    <RiCheckLine size={16} />
                  ) : (
                    // Turns a quarter on hover; open, it sits as a × to close the picker
                    <RiAddLine
                      size={16}
                      className={`transition-transform duration-500 ${ease} ${isPicking ? "rotate-45" : "group-hover/add:rotate-90"}`}
                    />
                  )}
                </button>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ProductRelated;
