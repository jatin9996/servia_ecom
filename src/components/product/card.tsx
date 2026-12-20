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
  activeLabel?: string;
};

export function ProductCard({ product }: { product: CardProduct }) {
  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;
  const activeLine =
    product.activeLabel?.trim() || product.mark || product.concernLine;

  return (
    <article className="group card flex h-full flex-col overflow-hidden">
      <Link href={`/shop/${product.slug}`} className="block flex-1">
        <div className="relative grid aspect-[4/5] place-items-center overflow-hidden bg-surface-low sm:aspect-[3/4]">
          {product.badge ? (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-primary px-2.5 py-1 font-label text-[9px] uppercase tracking-[0.12em] text-primary-on">
              {product.badge}
            </span>
          ) : null}
          <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1">
            {discountPct > 0 ? (
              <span className="promo-chip">−{discountPct}%</span>
            ) : null}
            <WishlistButton productId={product.productId} />
          </div>
          <div className="transition duration-500 ease-out group-hover:scale-[1.05]">
            <Bottle
              accent={product.accent}
              mark={product.mark}
              size={132}
              category={product.category}
            />
          </div>
          <div className="absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 opacity-0 transition-opacity duration-state-change group-hover:opacity-100 sm:block">
            <QuickViewButton product={product} />
          </div>
        </div>

        <div className="px-3.5 pt-3.5 sm:px-4">
          <p className="font-label text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">
            {categoryName(product.category)}
          </p>
          <h3 className="mt-1 font-title text-[0.98rem] leading-snug tracking-tight text-on-surface sm:text-title-md">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 font-body text-[12px] leading-5 text-on-surface-variant sm:text-sm">
            {product.concernLine}
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
            {activeLine}
          </p>

          <div className="mt-2">
            {product.ratingCount > 0 ? (
              <Stars value={product.ratingAvg} count={product.ratingCount} />
            ) : (
              <span className="font-label text-[11px] text-on-surface-variant">
                New formula
              </span>
            )}
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-outline-variant/80 pt-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-sm tabular-nums text-on-surface sm:text-mono-md">
                {inr(product.price)}
              </span>
              {product.mrp > product.price ? (
                <span className="font-mono text-[11px] text-on-surface-variant line-through">
                  {inr(product.mrp)}
                </span>
              ) : null}
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-on-surface-variant">
              {product.whenToUse ? `${product.whenToUse} · ` : ""}
              {product.size}
            </span>
          </div>
        </div>
      </Link>

      <div className="mt-auto px-3.5 pb-3.5 pt-3 sm:px-4 sm:pb-4">
        <AddToBag product={product} compact />
      </div>
    </article>
  );
}
