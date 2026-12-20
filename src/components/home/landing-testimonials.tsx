import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/site/reveal";

export type LandingReview = {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  productName: string;
  productSlug: string;
  verified: boolean;
};

export function LandingTestimonials({ reviews }: { reviews: LandingReview[] }) {
  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="border-y border-outline-variant bg-surface-low">
      <div className="page py-section-md">
        <SectionHeading
          kicker="Customer notes"
          title="What people noticed in their routine."
          copy="Published product reviews from the Seravia catalogue. Individual experiences vary."
        />
        <Reveal>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {reviews.map((review) => (
              <article key={review.id} className="card flex h-full flex-col p-5">
                <p className="font-label text-label-sm text-on-surface" aria-label={`${review.rating} out of 5`}>
                  {"★".repeat(review.rating)}
                  <span className="text-outline-variant">{"★".repeat(5 - review.rating)}</span>
                </p>
                <h3 className="mt-3 font-title text-title-md text-on-surface">{review.title}</h3>
                <p className="mt-2 flex-1 font-body text-sm text-pretty text-on-surface-variant">
                  {review.body}
                </p>
                <footer className="mt-4 border-t border-outline-variant pt-3">
                  <p className="font-label text-label-sm text-on-surface">{review.author}</p>
                  <Link
                    href={`/shop/${review.productSlug}#reviews`}
                    className="mt-1 inline-block font-label text-[11px] text-on-surface-variant hover:text-on-surface"
                  >
                    {review.productName}
                    {review.verified ? " · Verified purchase" : ""}
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
