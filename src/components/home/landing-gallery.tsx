import Image from "next/image";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/site/reveal";
import { cloudinaryDeliveryUrl } from "@/lib/cloudinary-url";
import { mediaUrl } from "@/lib/media";
import type { GalleryImageItem } from "@/lib/types";

export function LandingGallery({ images = [] }: { images?: GalleryImageItem[] }) {
  const valid = images.filter((item) => Boolean(item?.url?.trim()));
  if (valid.length === 0) return null;

  return (
    <section id="gallery" className="page py-section-md">
      <SectionHeading
        kicker="Brand imagery"
        title="A quieter look at Seravia."
        copy="Selected imagery from Seravia Lifesciences."
      />
      <Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {valid.map((item, idx) => (
            <figure
              key={`${item.url}-${idx}`}
              className="gallery-tile relative aspect-square overflow-hidden rounded-md bg-surface-low"
            >
              <Image
                src={cloudinaryDeliveryUrl(mediaUrl(item.url), "category")}
                alt={item.alt?.trim() || "Seravia brand image"}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover"
              />
            </figure>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
