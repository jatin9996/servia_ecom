"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CONCERNS } from "@/lib/catalog";
import { inr } from "@/lib/pricing";
import { Logo } from "@/components/site/logo";
import { Bottle } from "@/components/product/bottle";
import { useCart } from "@/components/cart/cart-context";
import { useAuth } from "@/components/auth/auth-context";
import { useWishlist } from "@/components/product/wishlist-context";
import type { CardProduct } from "@/components/product/card";

export function Header() {
  const { count, setOpen } = useCart();
  const { user } = useAuth();
  const { ids: savedIds } = useWishlist();
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CardProduct[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);
  const router = useRouter();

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
    setSearchFocused(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-lowest">
      <div className="bg-primary px-3 py-2 text-center text-primary-on sm:px-gutter-md">
        <p className="font-label text-[11px] leading-snug tracking-wide text-balance sm:text-label-sm">
          <span className="sm:hidden">Free shipping above ₹499 · </span>
          <span className="hidden sm:inline">
            Skincare, Thoughtfully Yours. · Free shipping above ₹499 ·{" "}
          </span>
          Code{" "}
          <span className="underline decoration-white/60 underline-offset-2">WELCOME10</span>
        </p>
      </div>

      <div className="page flex min-h-[52px] items-center justify-between gap-2 py-2 sm:min-h-[56px] sm:gap-3 sm:py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="inline-flex shrink-0 items-center justify-center rounded border border-outline-variant p-1.5 text-on-surface lg:hidden"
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
            className="hidden items-center gap-gutter-lg lg:flex"
          >
            <Link
              href="/shop"
              className="font-label text-label-lg text-on-surface transition-colors duration-state-change hover:text-primary"
            >
              Shop
            </Link>
            <Link
              href="/#regimen"
              className="font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-primary"
            >
              Routine
            </Link>
            <Link
              href="/about"
              className="hidden font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-primary xl:inline-block"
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

        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-gutter-sm">
          <form onSubmit={search} className="relative hidden xl:block">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
              placeholder="What are you looking for?"
              className="w-44 rounded-full border border-outline-variant bg-surface-low py-1.5 pl-3 pr-8 font-body text-label-sm text-on-surface outline-none transition-all duration-state-change placeholder:text-on-surface-variant focus:w-56 focus:border-primary focus:bg-surface-lowest"
              aria-label="Search products"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary"
            >
              <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
                search
              </span>
            </button>
            {searchFocused && query.trim().length >= 2 ? (
              <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-outline-variant bg-surface-lowest p-2 shadow-sheet">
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
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-state-change hover:bg-surface-low"
                      >
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded bg-surface-low">
                          <Bottle
                            accent={item.accent}
                            mark={item.mark}
                            size={34}
                            category={item.category}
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

          <Link
            href="/#clinical-proof"
            className="hidden items-center gap-gutter-xs rounded-full bg-surface-low px-gutter-md py-2 text-on-surface transition-colors duration-state-change hover:bg-surface-container sm:inline-flex"
          >
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              verified
            </span>
            <span className="font-label text-label-sm">Clinical Data</span>
          </Link>

          {savedIds.length > 0 ? (
            <Link
              href="/account#saved"
              className="hidden items-center gap-1 rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-1.5 font-label text-label-sm text-on-surface hover:border-primary md:inline-flex"
              aria-label={`${savedIds.length} saved formulas`}
            >
              <span className="material-symbols-outlined !text-[16px] text-primary" aria-hidden="true">
                favorite
              </span>
              <span className="tabular-nums">{savedIds.length}</span>
            </Link>
          ) : null}

          <Link
            href={user ? "/account" : "/login"}
            className="hidden rounded px-2.5 py-1.5 font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:bg-surface-low hover:text-primary md:inline-block"
          >
            {user ? user.name.split(" ")[0] : "Sign in"}
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded bg-primary px-2.5 py-2 text-primary-on transition-all duration-state-change ease-state-change hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-gutter-sm sm:px-gutter-md sm:py-2.5 ${
              bagPulse ? "scale-105 shadow-sheet" : "scale-100"
            }`}
            aria-label={`Open cart with ${count} items`}
          >
            <span
              className={`material-symbols-outlined text-title-md transition-transform duration-state-change ${
                bagPulse ? "scale-110" : "scale-100"
              }`}
              aria-hidden="true"
            >
              shopping_bag
            </span>
            <span className="hidden font-label text-label-lg tabular-nums sm:inline">
              Bag ({count})
            </span>
            <span className="font-label text-label-sm tabular-nums sm:hidden">{count}</span>
          </button>
        </div>
      </div>

      {menu ? (
        <div className="border-t border-outline-variant bg-surface-lowest px-gutter-md py-gutter-lg lg:hidden">
          <form onSubmit={search} className="mb-4 flex gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="What are you looking for?"
              className="field"
            />
            <button type="submit" className="btn px-4">
              Go
            </button>
          </form>
          <div className="grid gap-1">
            <Link
              href="/shop"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg hover:bg-surface-low"
            >
              Shop
            </Link>
            <Link
              href="/#regimen"
              onClick={() => setMenu(false)}
              className="rounded px-2 py-2 font-label text-label-lg text-on-surface-variant hover:bg-surface-low"
            >
              Routine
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
              href={user ? "/account" : "/login"}
              onClick={() => setMenu(false)}
              className="mt-2 rounded px-2 py-2 font-label text-label-lg text-primary hover:bg-surface-low"
            >
              {user ? `Account (${user.points} pts)` : "Sign in / Register"}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
