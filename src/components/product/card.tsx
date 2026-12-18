import Link from "next/link";
import { inr } from "@/lib/pricing";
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
    <article className="group flex h-full flex-col">
      <Link href={`/shop/${product.slug}`} className="block flex-1">
        <div
          className="relative grid aspect-[4/5] place-items-center overflow-hidden sm:aspect-[3/4]"
          style={{
            background: `linear-gradient(160deg, ${product.accent}22 0%, #f4f3f8 48%, #eeedf2 100%)`,
          }}
        >
          {product.badge ? (
            <span className="absolute left-0 top-2.5 z-10 bg-primary px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-primary-on">
              {product.badge}
            </span>
          ) : null}
          <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
            {discountPct > 0 ? (
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-secondary">
                −{discountPct}%
              </span>
            ) : null}
            <WishlistButton productId={product.productId} />
          </div>
          <div className="transition duration-300 ease-out group-hover:scale-[1.04]">
            <Bottle
              accent={product.accent}
              mark={product.mark}
              size={128}
              category={product.category}
            />
          </div>
          <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 opacity-0 transition-opacity duration-state-change group-hover:opacity-100 sm:block">
            <QuickViewButton product={product} />
          </div>
        </div>

        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary transition-colors duration-state-change group-hover:text-primary">
          {activeLine}
        </p>
        <h3 className="mt-1 font-title text-[0.95rem] leading-snug tracking-tight text-on-surface underline-offset-4 group-hover:underline sm:text-title-md">
          {product.name}
        </h3>

        <div className="mt-1.5">
          {product.ratingCount > 0 ? (
            <Stars value={product.ratingAvg} count={product.ratingCount} />
          ) : (
            <span className="font-label text-[11px] text-on-surface-variant">
              New formula
            </span>
          )}
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-outline-variant/70 pt-2.5">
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
      </Link>

      <div className="mt-2.5">
        <AddToBag product={product} compact />
      </div>
    </article>
  );
}
