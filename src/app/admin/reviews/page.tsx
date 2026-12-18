import { store } from "@/lib/store";
import { ReviewToggle } from "@/components/admin/review-toggle";

export default async function ReviewsPage() {
  const productById = new Map(store.products.map((product) => [product.id, product]));
  const reviews = store.reviews
    .filter((review) => productById.has(review.productId))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((review) => ({ ...review, product: productById.get(review.productId)! }));

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">MODERATION</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Reviews</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          {reviews.length} clinical wear notes awaiting or published
        </p>
      </div>
      <div className="space-y-4">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-mono-sm text-secondary">
                    {review.product.name}
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    · {review.rating}/5
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      review.published
                        ? "bg-primary text-primary-on"
                        : "bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    {review.published ? "Live" : "Hidden"}
                  </span>
                </div>
                <h2 className="mt-2 font-title text-title-lg text-on-surface">{review.title}</h2>
                <p className="mt-2 font-body text-body-md leading-relaxed text-on-surface/85">
                  {review.body}
                </p>
                <p className="mt-2.5 font-label text-label-sm text-on-surface-variant">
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
