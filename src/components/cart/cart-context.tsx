"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { cartLineKey } from "@/lib/variant-utils";

export type BagItem = {
  productId: string;
  variantId?: string;
  variantName?: string;
  bundleId?: string;
  isBundle?: boolean;
  slug: string;
  name: string;
  concernLine: string;
  price: number;
  mrp: number;
  qty: number;
  accent: string;
  mark: string;
  size: string;
  stock: number;
  category?: string;
  imageUrl?: string | null;
};

type CartContextValue = {
  items: BagItem[];
  ready: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  count: number;
  subtotal: number;
  add: (item: Omit<BagItem, "qty">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const KEY = "seravia-bag";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as BagItem[]);
    } catch {
      localStorage.removeItem(KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return {
      items,
      ready,
      open,
      setOpen,
      count,
      subtotal,
      add: (item, qty = 1) => {
        trackEvent("add_to_cart", {
          productId: item.productId,
          name: item.name,
          price: item.price,
          qty,
        });
        setItems((current) => {
          const key = cartLineKey(item);
          const existing = current.find((entry) => cartLineKey(entry) === key);
          if (!existing) return [...current, { ...item, qty: Math.min(qty, item.stock) }];
          const next = Math.min(existing.stock, existing.qty + qty);
          return current.map((entry) =>
            cartLineKey(entry) === key
              ? { ...entry, qty: next, price: item.price, mrp: item.mrp, stock: item.stock, imageUrl: item.imageUrl ?? entry.imageUrl }
              : entry,
          );
        });
        setOpen(true);
      },
      setQty: (keyOrProductId, qty) => {
        setItems((current) =>
          current
            .map((entry) =>
              cartLineKey(entry) === keyOrProductId || entry.productId === keyOrProductId && !entry.variantId
                ? { ...entry, qty: Math.max(0, Math.min(entry.stock, qty)) }
                : entry,
            )
            .filter((entry) => entry.qty > 0),
        );
      },
      remove: (keyOrProductId) =>
        setItems((current) =>
          current.filter(
            (entry) =>
              cartLineKey(entry) !== keyOrProductId &&
              !(entry.productId === keyOrProductId && !entry.variantId),
          ),
        ),
      clear: () => setItems([]),
    };
  }, [items, open, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
