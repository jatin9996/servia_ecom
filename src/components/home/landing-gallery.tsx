import Image from "next/image";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/site/reveal";

const GALLERY = [
  {
    src: "/stitch/storefront/image_1.png",
    alt: "Seravia bottles arranged on stone",
  },
  {
    src: "/stitch/storefront/image_2.png",
    alt: "Seravia skincare still life",
  },
  {
    src: "/stitch/storefront/image_3.png",
    alt: "Seravia product photography",
  },
  {
    src: "/stitch/storefront/image_4.png",
    alt: "Seravia formula presentation",
  },
  {
    src: "/stitch/storefront/image_5.png",
    alt: "Seravia routine imagery",
  },
  {
    src: "/stitch/storefront/image_6.png",
    alt: "Seravia brand visual",
  },
] as const;

export function LandingGallery() {
  return (
    <section id="gallery" className="page py-section-md">
      <SectionHeading
        kicker="Brand imagery"
        title="A quieter look at Seravia."
        copy="Campaign stills from the current Seravia collection. Social profiles will appear here when they go live."
      />
      <Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {GALLERY.map((item) => (
            <figure
              key={item.src}
              className="gallery-tile relative aspect-square overflow-hidden rounded-md bg-surface-low"
            >
              <Image
                src={item.src}
                alt={item.alt}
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
