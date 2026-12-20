import Image from "next/image";
import Link from "next/link";

export function LandingPromo() {
  return (
    <section id="offer-banner" className="relative overflow-hidden">
      <div className="relative min-h-[320px] sm:min-h-[380px] lg:min-h-[440px]">
        <Image
          src="/stitch/storefront/image_1.png"
          alt="Seravia skincare bottles on stone"
          fill
          sizes="100vw"
          className="object-cover object-[80%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#fffdfb] via-[#fffdfb]/88 to-transparent" />
        <div className="page relative flex min-h-[320px] items-center py-section-md sm:min-h-[380px] lg:min-h-[440px]">
          <div className="max-w-lg">
            <p className="section-kicker">Everyday care</p>
            <h2 className="section-title">Your skin deserves better.</h2>
            <p className="section-copy">Discover skincare designed with purpose.</p>
            <Link href="/shop" className="btn mt-6">
              Explore products
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
