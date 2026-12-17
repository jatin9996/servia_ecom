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
  const router = useRouter();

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
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="bg-sage text-center text-[12px] tracking-wide text-ivory">
        <div className="page flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-2">
          <span>Dermatologist-formulated for Indian skin</span>
          <span className="hidden opacity-40 sm:inline">·</span>
          <span className="font-medium">
            Free shipping above ₹499 · Code <span className="underline decoration-ivory/60 underline-offset-2">WELCOME10</span> for 10% off
          </span>
        </div>
      </div>

      <div className="page relative flex h-[74px] items-center justify-between gap-4">
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-xs font-medium text-ink"
            onClick={() => setMenu((value) => !value)}
            aria-label="Toggle menu"
            aria-expanded={menu}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              {menu ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
            <span>Menu</span>
          </button>
        </div>

        <nav className="hidden items-center gap-6 text-sm font-medium text-ink/85 lg:flex">
          <Link href="/shop" className="transition hover:text-clay">Shop</Link>
          <Link href="/bundles" className="transition hover:text-clay">Kits</Link>
          <div className="group relative">
            <Link href="/shop" className="inline-flex items-center gap-1 py-2 transition hover:text-clay">
              <span>Concerns</span>
              <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <div className="invisible absolute left-0 top-full z-20 w-80 rounded-lg border border-line bg-paper p-2.5 opacity-0 shadow-sheet transition group-hover:visible group-hover:opacity-100">
              <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-stone">
                Shop by skin concern
              </p>
              {CONCERNS.map((concern) => (
                <Link
                  key={concern.slug}
                  href={`/concern/${concern.slug}`}
                  className="block rounded-md px-2.5 py-2 transition hover:bg-sand"
                >
                  <span className="block text-sm font-medium text-ink">{concern.name}</span>
                  <span className="block text-xs text-stone">{concern.line}</span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/routine" className="transition hover:text-clay">Routine Quiz</Link>
          <Link href="/ingredients" className="transition hover:text-clay">Ingredients</Link>
          <Link href="/about" className="transition hover:text-clay">Our Science</Link>
        </nav>

        <div className="lg:absolute lg:left-1/2 lg:-translate-x-1/2">
          <Logo />
        </div>

        <div className="flex items-center gap-3 text-sm sm:gap-4">
          <form onSubmit={search} className="relative hidden md:block">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search actives, SPF..."
              className="w-40 rounded-full border border-line bg-ivory py-1.5 pl-3.5 pr-8 text-xs text-ink outline-none transition placeholder:text-stone focus:w-52 focus:border-clay focus:bg-paper lg:w-48 lg:focus:w-60"
              aria-label="Search formulas"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone transition hover:text-ink"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
            </button>
            {searchFocused && query.trim().length >= 2 ? (
              <div className="absolute right-0 top-full z-30 mt-2 w-80 rounded-xl border border-line bg-paper p-2 shadow-sheet">
                {results.length === 0 ? (
                  <p className="px-3 py-3 text-xs text-stone">
                    No formulas found for &ldquo;{query.trim()}&rdquo;.
                  </p>
                ) : (
                  <>
                    <p className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-stone">
                      Matching formulas
                    </p>
                    {results.map((item) => (
                      <Link
                        key={item.productId}
                        href={`/shop/${item.slug}`}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => setSearchFocused(false)}
                        className="flex items-center gap-3 rounded-lg px-2.5 py-2 transition hover:bg-sand"
                      >
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-sand">
                          <Bottle accent={item.accent} mark={item.mark} size={34} category={item.category} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-ink">{item.name}</p>
                          <p className="truncate text-[11px] text-stone">{item.concernLine}</p>
                        </div>
                        <span className="text-xs font-semibold text-clay">{inr(item.price)}</span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setSearchFocused(false);
                        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                      }}
                      className="mt-1 w-full rounded-md border-t border-line px-2.5 py-2 text-left text-xs font-medium text-clay hover:bg-ivory"
                    >
                      View all results for &ldquo;{query.trim()}&rdquo; →
                    </button>
                  </>
                )}
              </div>
            ) : null}
          </form>

          {savedIds.length > 0 ? (
            <Link
              href="/account#saved"
              className="hidden items-center gap-1 rounded-full border border-line bg-ivory px-2.5 py-1 text-xs font-medium text-ink transition hover:border-ink sm:inline-flex"
              aria-label={`${savedIds.length} saved formulas`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-clay" aria-hidden="true">
                <path d="M12 20.5s-7.5-4.8-9.3-9.2C1.4 8 3.6 4.5 7.2 4.5c2 0 3.7 1 4.8 2.6 1.1-1.6 2.8-2.6 4.8-2.6 3.6 0 5.8 3.5 4.5 6.8-1.8 4.4-9.3 9.2-9.3 9.2z" />
              </svg>
              <span>{savedIds.length}</span>
            </Link>
          ) : null}

          <Link
            href={user ? "/account" : "/login"}
            className="hidden items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-ink transition hover:bg-sand sm:inline-flex"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20a7 7 0 0 1 14 0" strokeLinecap="round" />
            </svg>
            <span>{user ? user.name.split(" ")[0] : "Sign in"}</span>
          </Link>

          {user ? (
            <span className="hidden rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-medium text-sage xl:inline">
              {user.points} pts
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-ivory px-3 py-1.5 text-sm font-medium text-ink transition hover:border-ink hover:bg-sand"
            aria-label={`Open bag with ${count} items`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M6 7h12l1 13H5L6 7z" strokeLinejoin="round" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" strokeLinecap="round" />
            </svg>
            <span>Bag</span>
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1.5 text-[11px] font-semibold text-ivory">
              {count}
            </span>
          </button>
        </div>
      </div>

      {menu ? (
        <div className="border-t border-line bg-paper px-5 py-5 lg:hidden">
          <form onSubmit={search} className="mb-4 flex gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search formulas or actives"
              className="field"
            />
            <button type="submit" className="btn px-4">Go</button>
          </form>
          <div className="grid gap-1 text-sm">
            <Link href="/shop" onClick={() => setMenu(false)} className="rounded-md px-2 py-2 font-medium hover:bg-sand">
              Shop all formulas
            </Link>
            <p className="px-2 pt-2 text-[10px] font-medium uppercase tracking-[0.16em] text-stone">By concern</p>
            <div className="grid grid-cols-2 gap-1">
              {CONCERNS.map((concern) => (
                <Link
                  key={concern.slug}
                  href={`/concern/${concern.slug}`}
                  onClick={() => setMenu(false)}
                  className="rounded-md px-2 py-1.5 text-xs text-ink/85 hover:bg-sand"
                >
                  {concern.name}
                </Link>
              ))}
            </div>
            <div className="my-2 border-t border-line" />
            <Link href="/bundles" onClick={() => setMenu(false)} className="rounded-md px-2 py-2 hover:bg-sand">Routine Kits</Link>
            <Link href="/routine" onClick={() => setMenu(false)} className="rounded-md px-2 py-2 hover:bg-sand">Routine Quiz</Link>
            <Link href="/ingredients" onClick={() => setMenu(false)} className="rounded-md px-2 py-2 hover:bg-sand">Ingredient Index</Link>
            <Link href="/track-order" onClick={() => setMenu(false)} className="rounded-md px-2 py-2 hover:bg-sand">Track Order</Link>
            <Link href="/about" onClick={() => setMenu(false)} className="rounded-md px-2 py-2 hover:bg-sand">Our Science</Link>
            <Link href={user ? "/account" : "/login"} onClick={() => setMenu(false)} className="rounded-md px-2 py-2 font-medium text-clay hover:bg-sand">
              {user ? `Account (${user.points} pts)` : "Sign in / Register"}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
