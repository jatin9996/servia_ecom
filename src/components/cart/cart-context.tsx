"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { bagLineKey } from "@/lib/variants";

export { bagLineKey };

export type BagItem = {
  productId: string;
  variantId?: string | null;
  variantName?: string | null;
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
  setQty: (lineKey: string, qty: number) => void;
  remove: (lineKey: string) => void;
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
        const key = bagLineKey(item);
        trackEvent("add_to_cart", {
          productId: item.productId,
          variantId: item.variantId ?? undefined,
          name: item.name,
          price: item.price,
          qty,
        });
        setItems((current) => {
          const existing = current.find((entry) => bagLineKey(entry) === key);
          if (!existing) return [...current, { ...item, qty: Math.min(qty, item.stock) }];
          const next = Math.min(item.stock, existing.qty + qty);
          return current.map((entry) =>
            bagLineKey(entry) === key
              ? {
                  ...entry,
                  qty: next,
                  price: item.price,
                  mrp: item.mrp,
                  stock: item.stock,
                  size: item.size,
                  variantName: item.variantName ?? entry.variantName,
                  imageUrl: item.imageUrl ?? entry.imageUrl,
                }
              : entry,
          );
        });
        setOpen(true);
      },
      setQty: (lineKey, qty) => {
        setItems((current) =>
          current
            .map((entry) =>
              bagLineKey(entry) === lineKey || (!entry.variantId && entry.productId === lineKey)
                ? { ...entry, qty: Math.max(0, Math.min(entry.stock, qty)) }
                : entry,
            )
            .filter((entry) => entry.qty > 0),
        );
      },
      remove: (lineKey) =>
        setItems((current) =>
          current.filter(
            (entry) =>
              !(bagLineKey(entry) === lineKey || (!entry.variantId && entry.productId === lineKey)),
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
