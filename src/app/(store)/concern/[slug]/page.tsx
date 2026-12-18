import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { store } from "@/lib/store";
import { CONCERNS, concernBySlug } from "@/lib/catalog";
import { toCard } from "@/lib/dto";
import { ProductCard } from "@/components/product/card";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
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
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <section className="rounded-xl border border-outline-variant bg-surface-low p-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">TARGETED CONCERN</span>
        <h1 className="mt-2 max-w-3xl font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
          {concern.name}
        </h1>
        <p className="mt-4 max-w-2xl font-body text-body-md text-on-surface-variant">
          {concern.copy}
        </p>
        <div className="mt-6 flex flex-wrap gap-gutter-sm">
          {CONCERNS.map((item) => (
            <Link
              key={item.slug}
              href={`/concern/${item.slug}`}
              className={`rounded-full border px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ${
                item.slug === slug
                  ? "border-primary bg-primary text-primary-on"
                  : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </section>

      <p className="font-mono text-mono-sm uppercase tabular-nums text-on-surface-variant">
        Showing {products.length} matching {products.length === 1 ? "formulation" : "formulations"}
      </p>

      <div className="grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={toCard(product)} />
        ))}
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-low p-gutter-lg font-body text-body-md text-on-surface">
        Not sure where to start?{" "}
        <Link
          href="/routine"
          className="font-medium text-primary underline underline-offset-4"
        >
          Build a personalised four-step routine →
        </Link>
      </div>
    </div>
  );
}
