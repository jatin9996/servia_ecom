import Link from "next/link";
import { inr } from "@/lib/pricing";
import { categoryName } from "@/lib/catalog";
import { Bottle } from "@/components/product/bottle";
import { Stars } from "@/components/product/stars";
import { AddToBag } from "@/components/product/add-to-bag";
import { WishlistButton } from "@/components/product/wishlist-button";
import { QuickViewButton } from "@/components/product/quick-view";
import type { BagItem } from "@/components/cart/cart-context";

export type CardProduct = Omit<BagItem, "qty"> & {
  badge: string | null;
  ratingAvg: number;
  ratingCount: number;
  category: string;
  whenToUse?: string;
};

export function ProductCard({ product }: { product: CardProduct }) {
  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <article className="group flex h-full flex-col rounded-xl border border-outline-variant bg-surface-lowest p-gutter-md transition-colors duration-state-change hover:border-primary/40">
      <Link href={`/shop/${product.slug}`} className="block flex-1">
        <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-lg bg-surface-low">
          {product.badge ? (
            <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-primary-on">
              {product.badge}
            </span>
          ) : null}
          <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5">
            {discountPct > 0 ? (
              <span className="rounded-full border border-outline-variant bg-surface-lowest px-2 py-0.5 font-mono text-[10px] font-medium text-secondary">
                {discountPct}% OFF
              </span>
            ) : null}
            <WishlistButton productId={product.productId} />
          </div>
          <div className="transition duration-300 group-hover:scale-[1.04]">
            <Bottle
              accent={product.accent}
              mark={product.mark}
              size={168}
              category={product.category}
            />
          </div>
          <div className="absolute bottom-9 left-1/2 z-10 -translate-x-1/2">
            <QuickViewButton product={product} />
          </div>
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">
            <span className="min-w-0 truncate">{categoryName(product.category)}</span>
            <span className="min-w-0 shrink-0 truncate text-right">
              {product.whenToUse ? `${product.whenToUse} · ` : ""}
              {product.size}
            </span>
          </div>
        </div>

        <p className="mt-3.5 font-mono text-mono-sm uppercase text-secondary">
          {product.concernLine}
        </p>
        <h3 className="mt-1 font-title text-title-lg leading-snug tracking-tight text-on-surface group-hover:text-primary">
          {product.name}
        </h3>

        <div className="mt-2">
          {product.ratingCount > 0 ? (
            <Stars value={product.ratingAvg} count={product.ratingCount} />
          ) : (
            <span className="inline-block rounded-full bg-surface-low px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
              New clinical formula
            </span>
          )}
        </div>

        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="font-mono text-mono-md tabular-nums text-on-surface">
            {inr(product.price)}
          </span>
          {product.mrp > product.price ? (
            <span className="font-mono text-mono-sm text-on-surface-variant line-through">
              {inr(product.mrp)}
            </span>
          ) : null}
        </div>
      </Link>

      <div className="mt-3.5 pt-1">
        <AddToBag product={product} compact />
      </div>
    </article>
  );
}
