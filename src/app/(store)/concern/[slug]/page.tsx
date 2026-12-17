import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { store } from "@/lib/store";
import { CONCERNS, concernBySlug } from "@/lib/catalog";
import { toCard } from "@/lib/dto";
import { ProductCard } from "@/components/product/card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const concern = concernBySlug(slug);
  return { title: concern?.name ?? "Concern" };
}

export default async function ConcernPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const concern = concernBySlug(slug);
  if (!concern) notFound();
  const products = store.products
    .filter((product) => product.active && product.concerns.includes(slug))
    .sort((a, b) => a.featured - b.featured);

  return (
    <div className="page py-12">
      <div className="rounded-2xl border border-line bg-ivory p-7 sm:p-10">
        <p className="eyebrow">Targeted concern</p>
        <h1 className="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-ink sm:text-5xl">
          {concern.name}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/80">
          {concern.copy}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {CONCERNS.map((item) => (
            <Link
              key={item.slug}
              href={`/concern/${item.slug}`}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                item.slug === slug
                  ? "border-ink bg-ink text-ivory"
                  : "border-line bg-paper text-ink hover:border-ink"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>

      <p className="mt-8 text-xs font-medium uppercase tracking-[0.16em] text-stone">
        {products.length} matching {products.length === 1 ? "formula" : "formulas"}
      </p>

      <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={toCard(product)} />
        ))}
      </div>

      <div className="mt-12 rounded-xl border border-line bg-sand p-6 text-sm text-ink">
        Not sure where to start?{" "}
        <Link href="/routine" className="font-medium text-clay underline underline-offset-4">
          Build a personalised four-step routine →
        </Link>
      </div>
    </div>
  );
}
