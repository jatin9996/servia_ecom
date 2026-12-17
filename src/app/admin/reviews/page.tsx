import { store } from "@/lib/store";
import { ReviewToggle } from "@/components/admin/review-toggle";

export default async function ReviewsPage() {
  const productById = new Map(store.products.map((product) => [product.id, product]));
  const reviews = store.reviews
    .filter((review) => productById.has(review.productId))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((review) => ({ ...review, product: productById.get(review.productId)! }));

  return (
    <div>
      <p className="eyebrow">Notes</p>
      <h1 className="mt-1.5 font-serif text-4xl text-ink">Reviews</h1>
      <div className="mt-6 space-y-4">
        {reviews.map((review) => (
          <article key={review.id} className="rounded-xl border border-line bg-paper p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium uppercase tracking-[0.12em] text-clay">
                    {review.product.name}
                  </span>
                  <span className="text-stone">· {review.rating}/5</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      review.published ? "bg-sage text-ivory" : "bg-sand text-stone"
                    }`}
                  >
                    {review.published ? "Live" : "Hidden"}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-2xl text-ink">{review.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">{review.body}</p>
                <p className="mt-2.5 text-xs text-stone">
                  {review.author} · {review.skinType} · {review.concern}
                </p>
              </div>
              <ReviewToggle id={review.id} published={review.published} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
