import Link from "next/link";
import { inr } from "@/lib/pricing";
import { ProductMedia } from "@/components/product/product-media";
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
  secondaryImageUrl?: string | null;
  hasVariants?: boolean;
};

export function ProductCard({ product }: { product: CardProduct }) {
  const savings = Math.max(0, product.mrp - product.price);
  const discountPct =
    product.mrp > product.price
      ? Math.round((savings / product.mrp) * 100)
      : 0;
  const soldOut = product.stock < 1;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const hasSecondImage = Boolean(
    product.secondaryImageUrl && product.secondaryImageUrl !== product.imageUrl,
  );

  return (
    <article className="group card flex h-full min-w-0 w-full flex-col overflow-hidden">
      <Link
        href={`/shop/${product.slug}`}
        className="flex min-w-0 flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="relative grid h-[148px] w-full shrink-0 place-items-center overflow-hidden bg-surface-low sm:h-[185px] lg:h-[205px]">
          {product.badge ? (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-primary px-2 py-0.5 font-label text-[9px] uppercase tracking-[0.12em] text-primary-on">
              {product.badge}
            </span>
          ) : null}
          <div className="absolute right-2 top-2 z-10 flex items-center gap-1">
            {discountPct > 0 ? (
              <span className="promo-chip !px-1.5 !py-0.5 !text-[10px]">−{discountPct}%</span>
            ) : null}
            <WishlistButton productId={product.productId} />
          </div>

          <div className="relative h-full w-full">
            <div
              className={`h-full w-full transition duration-300 ease-out ${
                hasSecondImage ? "lg:group-hover:opacity-0" : "group-hover:scale-[1.03]"
              }`}
            >
              <ProductMedia
                src={product.imageUrl}
                alt={product.name}
                accent={product.accent}
                mark={product.mark}
                category={product.category}
                fallbackSize={100}
                paddingClassName="p-2.5 sm:p-3"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </div>
            {hasSecondImage ? (
              <div className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-300 ease-out lg:block lg:group-hover:opacity-100">
                <ProductMedia
                  src={product.secondaryImageUrl}
                  alt=""
                  accent={product.accent}
                  mark={product.mark}
                  category={product.category}
                  fallbackSize={100}
                  paddingClassName="p-2.5 sm:p-3"
                  sizes="25vw"
                />
              </div>
            ) : null}
          </div>

          <div className="absolute bottom-2 left-1/2 z-10 hidden -translate-x-1/2 opacity-0 transition-opacity duration-state-change group-hover:opacity-100 sm:block">
            <QuickViewButton product={product} />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-2.5 pt-2.5 sm:px-3.5 sm:pt-3">
          <h3
            title={product.name}
            className="line-clamp-2 min-h-[2.45rem] break-words font-title text-[0.875rem] leading-snug tracking-tight text-on-surface sm:text-[0.95rem]"
          >
            {product.name}
          </h3>

          {product.size ? (
            <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-on-surface-variant">
              {product.size}
            </p>
          ) : null}

          <div className="mt-1.5 min-h-[1.25rem]">
            {product.ratingCount > 0 ? (
              <Stars value={product.ratingAvg} count={product.ratingCount} />
            ) : (
              <span className="font-label text-[11px] text-on-surface-variant">
                No reviews yet
              </span>
            )}
          </div>

          <div className="mt-auto pt-2">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 border-t border-outline-variant/70 pt-2">
              <span className="font-mono text-sm font-medium tabular-nums text-on-surface sm:text-mono-md">
                {inr(product.price)}
              </span>
              {product.mrp > product.price ? (
                <>
                  <span className="font-mono text-[11px] tabular-nums text-on-surface-variant line-through">
                    {inr(product.mrp)}
                  </span>
                  <span className="font-label text-[10px] text-promo">
                    Save {inr(savings)}
                  </span>
                </>
              ) : null}
            </div>
            <p
              className={`mt-1 font-label text-[11px] ${
                soldOut
                  ? "text-error"
                  : lowStock
                    ? "text-secondary"
                    : "text-on-surface-variant"
              }`}
            >
              {soldOut
                ? "Out of stock"
                : lowStock
                  ? `Only ${product.stock} left`
                  : "In stock"}
            </p>
          </div>
        </div>
      </Link>

      <div className="min-w-0 px-2.5 pb-3 pt-2.5 sm:px-3.5 sm:pb-3.5">
        {product.hasVariants ? (
          <Link href={`/shop/${product.slug}`} className="btn w-full min-w-0 px-2 text-center text-[11px] sm:text-xs">
            Select options
          </Link>
        ) : (
          <AddToBag product={product} compact />
        )}
      </div>
    </article>
  );
}
