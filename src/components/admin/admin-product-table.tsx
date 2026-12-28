"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/pricing";
import { ProductMedia } from "@/components/product/product-media";
import type { Product } from "@/lib/types";

export function AdminProductTable({ products }: { products: Product[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "live" | "draft">("all");
  const [sort, setSort] = useState<"name" | "price" | "stock">("name");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const pageSize = 10;

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const rows = products.filter((product) => {
      if (status === "live" && !product.active) return false;
      if (status === "draft" && product.active) return false;
      if (!term) return true;
      return [product.name, product.sku ?? "", product.slug, product.concernLine]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
    rows.sort((a, b) => {
      if (sort === "price") return (a.price ?? 0) - (b.price ?? 0);
      if (sort === "stock") return a.stock - b.stock;
      return a.name.localeCompare(b.name);
    });
    return rows;
  }, [products, q, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function runBulk(action: "publish" | "unpublish" | "archive") {
    if (!selected.length) return;
    if (!window.confirm(`Apply ${action} to ${selected.length} product(s)?`)) return;
    const response = await fetch("/api/admin/products/bulk-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selected, action }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setMessage(data.error ?? "Bulk update failed.");
      return;
    }
    setSelected([]);
    setMessage(`Bulk ${action} completed.`);
    router.refresh();
  }

  async function duplicate(id: string) {
    const response = await fetch(`/api/admin/products/${id}/duplicate`, { method: "POST" });
    const data = (await response.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!response.ok || !data.id) {
      setMessage(data.error ?? "Could not duplicate product.");
      return;
    }
    router.push(`/admin/products/${data.id}`);
    router.refresh();
  }

  async function archive(id: string) {
    if (!window.confirm("Archive this product? It will be hidden from the storefront.")) return;
    const response = await fetch(`/api/admin/products/${id}/archive`, { method: "POST" });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setMessage(data.error ?? "Could not archive product.");
      return;
    }
    setMessage("Product archived.");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <input
          className="field max-w-xs"
          placeholder="Search name, SKU, or slug"
          value={q}
          onChange={(event) => {
            setQ(event.target.value);
            setPage(1);
          }}
        />
        <select
          className="field max-w-[10rem]"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as typeof status);
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          <option value="live">Live</option>
          <option value="draft">Draft</option>
        </select>
        <select
          className="field max-w-[10rem]"
          value={sort}
          onChange={(event) => setSort(event.target.value as typeof sort)}
        >
          <option value="name">Sort by name</option>
          <option value="price">Sort by price</option>
          <option value="stock">Sort by stock</option>
        </select>
        <button type="button" className="btn" onClick={() => void runBulk("publish")}>
          Publish selected
        </button>
        <button type="button" className="rounded-full border border-outline-variant px-3 py-2 text-sm" onClick={() => void runBulk("unpublish")}>
          Unpublish selected
        </button>
        <button type="button" className="rounded-full border border-error/40 px-3 py-2 text-sm text-error" onClick={() => void runBulk("archive")}>
          Archive selected
        </button>
      </div>
      {message ? <p className="font-body text-label-sm text-primary">{message}</p> : null}
      <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[820px] text-left">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3.5 font-medium"> </th>
              <th className="px-4 py-3.5 font-medium">Formula</th>
              <th className="px-4 py-3.5 font-medium">SKU</th>
              <th className="px-4 py-3.5 font-medium">Price</th>
              <th className="px-4 py-3.5 font-medium">Stock</th>
              <th className="px-4 py-3.5 font-medium">Status</th>
              <th className="px-4 py-3.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((product) => (
              <tr key={product.id} className="border-t border-outline-variant hover:bg-surface-low">
                <td className="px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={selected.includes(product.id)}
                    onChange={(event) =>
                      setSelected((current) =>
                        event.target.checked
                          ? [...current, product.id]
                          : current.filter((id) => id !== product.id),
                      )
                    }
                  />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md border border-outline-variant/60 bg-surface-low">
                      <ProductMedia
                        src={product.imageUrl}
                        alt={product.name}
                        accent={product.accent}
                        mark={product.mark}
                        category={product.category}
                        fallbackSize={34}
                        sizes="44px"
                        paddingClassName="p-1"
                        variant="thumbnail"
                      />
                    </div>
                    <div>
                      <Link href={`/admin/products/${product.id}`} className="font-title text-title-md text-primary underline underline-offset-4">
                        {product.name}
                      </Link>
                      <span className="mt-0.5 block font-body text-label-sm text-on-surface-variant">
                        {product.concernLine}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface-variant">{product.sku || "—"}</td>
                <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums text-on-surface">
                  {product.price ? inr(product.price) : "—"}
                </td>
                <td className={`px-4 py-3.5 font-mono text-mono-md tabular-nums ${product.stock < 12 ? "font-semibold text-secondary" : "text-on-surface"}`}>
                  {product.stock}
                </td>
                <td className="px-4 py-3.5">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${product.active ? "bg-primary text-primary-on" : "bg-surface-container text-on-surface-variant"}`}>
                    {product.active ? "Live" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Link href={`/admin/products/${product.id}/preview`} className="underline">Preview</Link>
                    <button type="button" className="underline" onClick={() => void duplicate(product.id)}>Duplicate</button>
                    <button type="button" className="text-error underline" onClick={() => void archive(product.id)}>Archive</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between font-body text-label-sm text-on-surface-variant">
        <span>
          {filtered.length} product(s) · page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded border px-2 py-1 disabled:opacity-40">
            Previous
          </button>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} className="rounded border px-2 py-1 disabled:opacity-40">
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
