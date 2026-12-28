import Image from "next/image";
import Link from "next/link";
import { cloudinaryDeliveryUrl } from "@/lib/cloudinary-url";
import { mediaUrl } from "@/lib/media";

export function LandingPromo({
  imageUrl,
  heading,
  body,
  ctaLabel,
  ctaHref,
}: {
  imageUrl?: string | null;
  heading?: string | null;
  body?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
}) {
  const safeImg = imageUrl?.trim() ? cloudinaryDeliveryUrl(mediaUrl(imageUrl.trim()), "banner") : null;
  const hasCopy = Boolean(heading?.trim() || body?.trim() || (ctaLabel?.trim() && ctaHref?.trim()));
  if (!safeImg && !hasCopy) return null;

  return (
    <section id="offer-banner" className="relative overflow-hidden">
      <div className="relative min-h-[320px] sm:min-h-[380px] lg:min-h-[440px] bg-surface-low">
        {safeImg ? (
          <Image
            src={safeImg}
            alt={heading?.trim() || "Seravia promotion"}
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        ) : null}
        {hasCopy ? (
          <>
            {safeImg ? (
              <div className="absolute inset-0 bg-gradient-to-r from-[#fffdfb] via-[#fffdfb]/88 to-transparent" />
            ) : null}
            <div className="page relative flex min-h-[320px] items-center py-section-md sm:min-h-[380px] lg:min-h-[440px]">
              <div className="max-w-lg">
                {heading?.trim() ? <h2 className="section-title">{heading.trim()}</h2> : null}
                {body?.trim() ? <p className="section-copy">{body.trim()}</p> : null}
                {ctaLabel?.trim() && ctaHref?.trim() ? (
                  <Link href={ctaHref.trim()} className="btn mt-6">
                    {ctaLabel.trim()}
                  </Link>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
