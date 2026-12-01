"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  RiAddLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiSubtractLine,
} from "@remixicon/react";
import Button from "@/components/ui/Button";
import { useCart } from "@/components/providers/CartProvider";
import { formatPrice, getColours } from "@/data/products";
import { ONE_SIZE } from "@/lib/zcom/adapters";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { ImageSkeleton } from "@/components/ui/skeleton";
import QuickAddPicker, { needsNoChoice, type QuickAddFn } from "@/components/ui/QuickAddPicker";
import { siteConfig } from "@/config/site";
import type { Product } from "@/types";

const FREE_DELIVERY_FROM = siteConfig.shipping.freeOver;

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

type SuggestionProps = { product: Product; picking: boolean; onPlus: () => void; onOpen: () => void };

// Compact recommendation card — three to a view (gap-3 between them); name and price on the left,
// the + opposite them asks for colour and size
const Suggestion = ({ product, picking, onPlus, onOpen }: SuggestionProps) => (
  <li className="flex w-[calc((100%-1.5rem)/3)] shrink-0 snap-start flex-col">
    <Link
      href={product.href}
      onClick={onOpen}
      className={`group block aspect-4/5 overflow-hidden outline -outline-offset-1 transition-[outline-color] duration-300 ${
        picking ? "outline-ink" : "outline-transparent"
      }`}
    >
      <ImageSkeleton className="size-full">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className={`size-full object-contain transition-transform duration-700 ${ease} group-hover:scale-105`}
        />
      </ImageSkeleton>
    </Link>

    <div className="mt-2 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <Link href={product.href} onClick={onOpen} className="block truncate text-xs text-ink">
          <span className="link-line">{product.title}</span>
        </Link>
        <p className="mt-0.5 text-xs tabular-nums text-muted">{formatPrice(product.price)}</p>
      </div>

      {/* Ink fills up from the bottom on hover and the + turns a quarter; open, it stays filled as a × */}
      <button
        type="button"
        onClick={onPlus}
        aria-expanded={needsNoChoice(product) ? undefined : picking}
        aria-label={needsNoChoice(product) ? `Add ${product.title} to cart` : `Choose colour and size for ${product.title}`}
        className={`group/add relative center size-7 shrink-0 overflow-hidden border transition-colors duration-500 ${ease} ${
          picking ? "border-ink text-white" : "border-ink/25 text-ink hover:border-ink hover:text-white"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-0 origin-bottom bg-ink transition-transform duration-500 ${ease} ${
            picking ? "scale-y-100" : "scale-y-0 group-hover/add:scale-y-100"
          }`}
        />
        <RiAddLine
          size={15}
          className={`relative transition-transform duration-500 ${ease} ${picking ? "rotate-45" : "group-hover/add:rotate-90"}`}
        />
      </button>
    </div>
  </li>
);

// Horizontal row of suggestions: swipe on touch, arrows on desktop (the scrollbar is hidden)
const Suggestions = ({ products, onAdd, onOpen }: { products: Product[]; onAdd: QuickAddFn; onOpen: () => void }) => {
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [pickingId, setPickingId] = useState<string | null>(null);
  const picking = products.find((p) => p.id === pickingId);

  const plus = (product: Product) => {
    if (needsNoChoice(product)) return onAdd(product.id, ONE_SIZE, getColours(product)[0]);
    setPickingId((id) => (id === product.id ? null : product.id));
  };

  const quickAdd: QuickAddFn = (id, size, colour) => {
    onAdd(id, size, colour);
    setPickingId(null);
  };

  const updateEdges = () => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [products.length]);

  // One card (plus its gap) per click
  const step = (dir: 1 | -1) => {
    const el = trackRef.current;
    const card = el?.querySelector("li");
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 12), behavior: "smooth" });
  };

  const arrowClass =
    "center size-8 border border-ink/30 text-ink transition-[opacity,border-color] duration-300 hover:border-ink disabled:pointer-events-none disabled:opacity-30";

  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="secondary-font text-base font-medium text-ink">You may also like</h3>
        {products.length > 3 && (
          <div className="flex gap-2">
            <button type="button" aria-label="Previous suggestions" onClick={() => step(-1)} disabled={edges.start} className={arrowClass}>
              <RiArrowLeftSLine size={16} />
            </button>
            <button type="button" aria-label="Next suggestions" onClick={() => step(1)} disabled={edges.end} className={arrowClass}>
              <RiArrowRightSLine size={16} />
            </button>
          </div>
        )}
      </div>
      <ul ref={trackRef} onScroll={updateEdges} className="scroller_none mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain">
        {products.map((p) => (
          <Suggestion key={p.id} product={p} picking={p.id === pickingId} onPlus={() => plus(p)} onOpen={onOpen} />
        ))}
      </ul>
      {/* Keyed so a different piece starts on its own colour */}
      {picking && (
        <QuickAddPicker
          key={picking.id}
          product={picking}
          onAdd={quickAdd}
          onClose={() => setPickingId(null)}
          className="mt-4 scroll-mb-6"
          scrollIntoView
        />
      )}
    </>
  );
};

const CartDrawer = () => {
  const { lines, count, subtotal, isOpen, close, add, setQty, remove } = useCart();
  const { products } = useCatalog();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Lock page scroll, focus the close button, close on Escape
  useEffect(() => {
    if (!isOpen) return;

    window.lenis?.stop();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);

    return () => {
      window.lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  // "You may also like" fills an empty bag only; once something is in it, the items have the drawer to themselves
  const suggestions = lines.length === 0 ? products.slice(0, 4) : [];
  const remaining = FREE_DELIVERY_FROM == null ? 0 : Math.max(0, FREE_DELIVERY_FROM - subtotal);
  const progress = FREE_DELIVERY_FROM == null ? 0 : Math.min(1, subtotal / FREE_DELIVERY_FROM);

  return (
    <div className={`cart-drawer fixed inset-0 z-100 ${isOpen ? "" : "pointer-events-none"}`} inert={!isOpen}>
      {/* Backdrop — blurs the page behind */}
      <button
        type="button"
        aria-label="Close cart"
        tabIndex={-1}
        onClick={close}
        className={`absolute inset-0 cursor-default bg-black/40 backdrop-blur-sm transition-opacity duration-700 ${ease} ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={`absolute inset-y-0 right-0 flex w-full flex-col border-l border-line bg-white transition-transform duration-700 md:w-drawer ${ease} ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div data-lenis-prevent className="flex flex-1 flex-col overflow-y-auto *:shrink-0 overscroll-contain px-6 pb-10 pt-6 md:px-8">
          {/* Head */}
          <div className="flex items-start justify-between">
            {/* Item count in a small circle at the heading's top-right corner (like the header's bag badge) */}
            <h2 className="secondary-font flex items-start gap-1 text-2xl font-semibold text-ink">
              Your Cart
              {count > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className="center size-5 animate-panel-in rounded-full bg-ink text-[0.625rem] font-medium leading-none text-white"
                  >
                    {count}
                  </span>
                  <span className="sr-only">
                    , {count} {count === 1 ? "item" : "items"}
                  </span>
                </>
              )}
            </h2>
            <button
              ref={closeRef}
              type="button"
              aria-label="Close cart"
              onClick={close}
              className="center size-8 text-ink transition-transform duration-500 hover:rotate-90"
            >
              <RiCloseLine size={22} />
            </button>
          </div>

          {/* Free-delivery meter, once the store has a free-shipping amount */}
          {FREE_DELIVERY_FROM != null && (
            <div className="mt-8">
              <p className="text-base text-ink">
                {remaining === 0
                  ? "Your order will be shipped with free delivery"
                  : `Spend ${formatPrice(remaining)} more for free delivery`}
              </p>
              <div className="mt-3 h-px w-full bg-line">
                <div
                  className={`h-px origin-left bg-ink transition-transform duration-700 ${ease}`}
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
            </div>
          )}

          {/* Lines */}
          {lines.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <p className="primary-font text-xl text-deep">Your cart is empty</p>
              <Button href="/collections/all" className="mt-6">
                Shop the collection
              </Button>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-line">
              {lines.map((line) => (
                <li key={line.key} className="flex gap-5 py-6 animate-panel-in">
                  <Link
                    href={line.product.href}
                    onClick={close}
                    className="block aspect-3/4 w-24 shrink-0 overflow-hidden"
                  >
                    <ImageSkeleton className="size-full">
                      <img src={line.product.image} alt={line.product.title} className="cover" />
                    </ImageSkeleton>
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-medium text-ink">{line.product.title}</p>
                      <p className="shrink-0 text-sm text-ink">{formatPrice(line.product.price * line.qty)}</p>
                    </div>
                    <p className="mt-3 text-sm text-ink">Colour: {line.colour}</p>
                    <p className="mt-1.5 text-sm text-ink">Size: {line.size}</p>

                    <div className="mt-4 flex items-center justify-between gap-5">
                      <div className="flex h-7 items-center border border-ink/30">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${line.product.title}`}
                          onClick={() => setQty(line.key, line.qty - 1)}
                          className="center h-full w-7 text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
                        >
                          <RiSubtractLine size={12} />
                        </button>
                        <span aria-live="polite" className="w-6 text-center text-sm tabular-nums text-ink">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${line.product.title}`}
                          onClick={() => setQty(line.key, line.qty + 1)}
                          className="center h-full w-7 text-ink transition-colors duration-300 hover:bg-ink hover:text-white"
                        >
                          <RiAddLine size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${line.product.title}`}
                        onClick={() => remove(line.key)}
                        className="center size-7 text-ink transition-opacity hover:opacity-60"
                      >
                        <RiDeleteBinLine size={16} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Suggestions — empty cart only, pinned to the bottom */}
          {suggestions.length > 0 && (
            <div className="mt-auto border-t border-line pt-6">
              <Suggestions products={suggestions} onAdd={(id, size, colour) => add(id, size, colour)} onOpen={close} />
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="bg-neutral-100 px-6 pb-6 pt-6 md:px-8">
          <div className="flex items-baseline justify-between text-ink">
            <span className="text-base">Subtotal</span>
            <span className="text-base tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-1 text-sm text-muted">Taxes and shipping calculated at checkout.</p>
          <Button
            href="/checkout"
            onClick={close}
            aria-disabled={lines.length === 0}
            tabIndex={lines.length === 0 ? -1 : undefined}
            className="mt-5 w-full"
          >
            Securely checkout
          </Button>
        </div>
      </aside>
    </div>
  );
};

export default CartDrawer;
