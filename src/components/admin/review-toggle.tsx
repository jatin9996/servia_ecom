"use client";

import { useRouter } from "next/navigation";

export function ReviewToggle({ id, published }: { id: string; published: boolean }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="shrink-0 rounded-md border border-line bg-ivory px-3 py-1.5 text-xs font-medium text-ink transition hover:border-clay"
      onClick={async () => {
        await fetch(`/api/admin/reviews/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ published: !published }),
        });
        router.refresh();
      }}
    >
      {published ? "Hide" : "Publish"}
    </button>
  );
}
