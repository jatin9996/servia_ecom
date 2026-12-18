import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { Reveal } from "@/components/site/reveal";

const CATEGORY_COPY: Record<(typeof CATEGORIES)[number]["slug"], string> = {
  cleanser: "Begin your skincare routine with a refreshing cleanse.",
  serum: "Discover targeted skincare for your routine.",
  moisturiser: "Make hydration an essential part of your daily ritual.",
  sunscreen: "Make sun protection part of your everyday skincare habits.",
  treatment: "Give your skin the focused care and attention it deserves.",
};

export function LandingCategories() {
  return (
    <section id="categories" className="page py-section-md">
      <Reveal>
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
            Shop by category
          </p>
          <h2 className="mt-1.5 font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
            Find your everyday skincare essentials.
          </h2>
          <p className="mt-2 max-w-lg font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
            Explore our collection and discover products that complement your
            skincare routine.
          </p>
        </div>
      </Reveal>

      <Reveal delayMs={60}>
        <div className="seravia-stagger grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category, index) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="group flex flex-col gap-2 border-t border-outline-variant pt-4 transition-colors duration-state-change hover:border-primary"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-title text-[1.05rem] text-on-surface underline-offset-4 group-hover:underline sm:text-title-lg">
                {category.name}
              </h3>
              <p className="font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                {CATEGORY_COPY[category.slug]}
              </p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
