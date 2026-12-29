"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES, CONCERNS } from "@/lib/catalog";
import { inr } from "@/lib/pricing";
import { Logo } from "@/components/site/logo";
import { PromoAnnouncement } from "@/components/promo/promo-announcement";
import { ProductMedia } from "@/components/product/product-media";
import { useCart } from "@/components/cart/cart-context";
import { useAuth } from "@/components/auth/auth-context";
import { useWishlist } from "@/components/product/wishlist-context";
import type { CardProduct } from "@/components/product/card";

export function Header({ showAnnouncement = true }: { showAnnouncement?: boolean } = {}) {
  const { count, setOpen, ready: cartReady } = useCart();
  const { user, loading: authLoading } = useAuth();
  const { ids: savedIds } = useWishlist();
  const signedIn = !authLoading && Boolean(user);
  const bagCount = cartReady ? count : 0;
  const [menu, setMenu] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CardProduct[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);
  const shopMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setShopOpen(false);
    setMenu(false);
    setSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    if (!shopOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShopOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (shopMenuRef.current && !shopMenuRef.current.contains(event.target as Node)) {
        setShopOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [shopOpen]);

  useEffect(() => {
    if (count < 1) return;
    setBagPulse(true);
    const timer = window.setTimeout(() => setBagPulse(false), 420);
    return () => window.clearTimeout(timer);
  }, [count]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { products?: CardProduct[] };
        setResults(data.products ?? []);
      } catch {
        // Ignore aborted searches
      }
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  function search(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setMenu(false);
    setSearchOpen(false);
    setSearchFocused(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  const iconBtn =
    "inline-flex h-10 w-10 items-center justify-center text-on-surface transition-opacity duration-state-change hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-lowest/95 backdrop-blur-md">
      {showAnnouncement ? <PromoAnnouncement /> : null}

      <div className="page flex min-h-[60px] items-center justify-between gap-2 py-2 sm:min-h-[72px] sm:gap-3 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
          <button
            type="button"
            className="inline-flex shrink-0 items-center justify-center rounded-sm border border-outline-variant p-1.5 text-on-surface lg:hidden"
            onClick={() => setMenu((value) => !value)}
            aria-label="Toggle menu"
            aria-expanded={menu}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {menu ? "close" : "menu"}
            </span>
          </button>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            <div
              ref={shopMenuRef}
              className="relative"
              onMouseEnter={() => setShopOpen(true)}
              onMouseLeave={() => setShopOpen(false)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setShopOpen(false);
                }
              }}
            >
              <Link
                href="/shop"
                onClick={() => setShopOpen(false)}
                className="inline-flex items-center gap-1 font-label text-label-sm uppercase tracking-[0.14em] text-on-surface transition-colors duration-state-change hover:text-on-surface-variant"
                aria-expanded={shopOpen}
                aria-haspopup="true"
              >
                Shop
                <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
                  expand_more
                </span>
              </Link>
              <div
                className={`absolute left-0 top-full z-40 w-[min(42rem,70vw)] pt-3 transition duration-state-change ${
                  shopOpen
                    ? "visible translate-y-0 opacity-100"
                    : "pointer-events-none invisible -translate-y-1 opacity-0"
                }`}
              >
                <div className="grid grid-cols-2 gap-6 rounded-md border border-outline-variant bg-surface-lowest p-5 shadow-sheet">
                  <div>
                    <p className="font-label text-[10px] uppercase tracking-[0.16em] text-on-surface-variant">
                      Categories
                    </p>
                    <ul className="mt-3 space-y-2">
                      {CATEGORIES.map((category) => (
                        <li key={category.slug}>
                          <Link
                            href={`/shop?category=${category.slug}`}
                            className="font-label text-label-lg text-on-surface hover:text-on-surface-variant"
                            onClick={() => setShopOpen(false)}
                          >
                            {category.name}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link
                          href="/bundles"
                          className="font-label text-label-lg text-on-surface hover:text-on-surface-variant"
                          onClick={() => setShopOpen(false)}
                        >
                          Combo kits
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-label text-[10px] uppercase tracking-[0.16em] text-on-surface-variant">
                      By concern
                    </p>
                    <ul className="mt-3 grid grid-cols-1 gap-2">
                      {CONCERNS.map((concern) => (
                        <li key={concern.slug}>
                          <Link
                            href={`/concern/${concern.slug}`}
                            className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
                            onClick={() => setShopOpen(false)}
                          >
                            {concern.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <Link
              href="/bundles"
              className="font-label text-label-sm uppercase tracking-[0.14em] text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
            >
              Combos
            </Link>
            <Link
              href="/about"
              className="font-label text-label-sm uppercase tracking-[0.14em] text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
            >
              About
            </Link>
          </nav>
        </div>

        <div className="flex shrink-0 justify-center">
          <span className="sm:hidden">
            <Logo compact />
          </span>
          <span className="hidden sm:inline">
            <Logo />
          </span>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-0.5 sm:gap-1">
          <button
            type="button"
            className={iconBtn}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((value) => !value)}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {searchOpen ? "close" : "search"}
            </span>
          </button>

          <Link
            href={signedIn ? "/account" : "/login"}
            className={iconBtn}
            aria-label={signedIn ? "Account" : "Sign in"}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              person
            </span>
          </Link>

          <Link
            href={signedIn ? "/account#saved" : "/login"}
            className={`${iconBtn} relative`}
            aria-label={
              savedIds.length > 0
                ? `${savedIds.length} saved formulas`
                : "Wishlist"
            }
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              favorite
            </span>
            {savedIds.length > 0 ? (
              <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-on-surface px-1 font-label text-[9px] tabular-nums text-white">
                {savedIds.length}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`${iconBtn} relative ${bagPulse ? "opacity-80" : "opacity-100"}`}
            aria-label={`Open cart with ${bagCount} items`}
          >
            <span
              className={`material-symbols-outlined text-[22px] transition-transform duration-state-change ${
                bagPulse ? "scale-110" : "scale-100"
              }`}
              aria-hidden="true"
            >
              shopping_bag
            </span>
            <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-on-surface px-1 font-label text-[9px] tabular-nums text-white">
              {bagCount}
            </span>
          </button>
        </div>
      </div>

      {searchOpen ? (
        <div className="border-t border-outline-variant bg-surface-lowest">
          <form onSubmit={search} className="page relative py-3">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search products, concerns, or actives"
              className="field pr-12"
              aria-label="Search products"
              autoFocus
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-8 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary sm:right-10"
            >
              <span className="material-symbols-outlined !text-[20px]" aria-hidden="true">
                search
              </span>
            </button>
            {searchFocused && query.trim().length >= 2 ? (
              <div className="absolute left-4 right-4 top-full z-40 mt-1 border border-outline-variant bg-surface-lowest p-2 shadow-sheet sm:left-6 sm:right-6 lg:left-10 lg:right-10">
                {results.length === 0 ? (
                  <p className="px-3 py-3 font-body text-label-sm text-on-surface-variant">
                    No formulas found for &ldquo;{query.trim()}&rdquo;.
                  </p>
                ) : (
                  <>
                    <p className="px-2.5 py-1 font-mono text-mono-sm uppercase text-on-surface-variant">
                      Matching formulations
                    </p>
                    {results.map((item) => (
                      <Link
                        key={item.productId}
                        href={`/shop/${item.slug}`}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchOpen(false);
                        }}
                        className="flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-state-change hover:bg-surface-low"
                      >
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-surface-low">
                          <ProductMedia
                            src={item.imageUrl}
                            alt={item.name}
                            accent={item.accent}
                            mark={item.mark}
                            category={item.category}
                            fallbackSize={30}
                            sizes="40px"
                            paddingClassName="p-1"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-title text-label-sm text-on-surface">
                            {item.name}
                          </p>
                          <p className="truncate font-body text-label-sm text-on-surface-variant">
                            {item.concernLine}
                          </p>
                        </div>
                        <span className="font-mono text-mono-sm text-primary">
                          {inr(item.price)}
                        </span>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            ) : null}
          </form>
        </div>
      ) : null}

      {menu ? (
        <div className="seravia-hero-rise border-t border-outline-variant bg-surface-lowest px-gutter-md py-gutter-lg lg:hidden">
          <div className="grid gap-1">
            <Link
              href="/shop"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg hover:bg-surface-low"
            >
              Shop
            </Link>
            <Link
              href="/bundles"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg text-on-surface-variant hover:bg-surface-low"
            >
              Combo kits
            </Link>
            <Link
              href="/about"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg text-on-surface-variant hover:bg-surface-low"
            >
              About Us
            </Link>
            <Link
              href="/why-seravia"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg text-on-surface-variant hover:bg-surface-low"
            >
              Why Seravia
            </Link>
            <Link
              href="/guide"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg text-on-surface-variant hover:bg-surface-low"
            >
              Skincare Guide
            </Link>
            <Link
              href="/ingredients"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg text-on-surface-variant hover:bg-surface-low"
            >
              Ingredient Index
            </Link>
            <Link
              href="/track-order"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg text-on-surface-variant hover:bg-surface-low"
            >
              Track Order
            </Link>
            <p className="px-2 pt-2 font-mono text-mono-sm uppercase text-on-surface-variant">
              Categories
            </p>
            <div className="grid grid-cols-2 gap-1">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  onClick={() => setMenu(false)}
                  className="rounded px-2 py-1.5 font-label text-label-sm text-on-surface/85 hover:bg-surface-low"
                >
                  {category.name}
                </Link>
              ))}
            </div>
            <p className="px-2 pt-2 font-mono text-mono-sm uppercase text-on-surface-variant">
              By concern
            </p>
            <div className="grid grid-cols-2 gap-1">
              {CONCERNS.map((concern) => (
                <Link
                  key={concern.slug}
                  href={`/concern/${concern.slug}`}
                  onClick={() => setMenu(false)}
                  className="rounded px-2 py-1.5 font-label text-label-sm text-on-surface/85 hover:bg-surface-low"
                >
                  {concern.name}
                </Link>
              ))}
            </div>
            <Link
              href={signedIn ? "/account" : "/login"}
              onClick={() => setMenu(false)}
              className="mt-2 rounded px-2 py-2 font-label text-label-lg text-primary hover:bg-surface-low"
            >
              {signedIn && user ? `Account (${user.points} pts)` : "Sign in / Register"}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
