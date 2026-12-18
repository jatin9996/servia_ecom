import Image from "next/image";
import Link from "next/link";

const metrics = [
  { value: "94%", label: "Barrier TEWL reduction" },
  { value: "89%", label: "Visible tone evenness" },
  { value: "0%", label: "Added fragrance or dyes" },
] as const;

const doctors = [
  {
    name: "Dr. Elena Rostova, MD",
    role: "Chief Formulation Officer",
    bio: "14 years in clinical dermatology specializing in hyperpigmentation, melasma, and antioxidant photoprotection for melanin-rich skin.",
    image: "/stitch/storefront/image_7.png",
  },
  {
    name: "Dr. Marcus Vance, MD",
    role: "Director of Barrier Science",
    bio: "Lead investigator on lipid-ratio restoration and encapsulated retinoid tolerability for sensitive skin in humid climates.",
    image: "/stitch/storefront/image_8.png",
  },
] as const;

export function LandingDoctors() {
  return (
    <section id="doctors" className="page py-section-md">
      <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
        <div id="clinical-proof" className="flex flex-col gap-gutter-lg lg:col-span-5">
          <h2 className="font-headline text-headline-lg-mobile text-balance text-on-surface lg:text-headline-lg">
            Developed in clinic, verified by independent trials.
          </h2>
          <p className="font-body text-body-md text-pretty text-on-surface-variant">
            We formulate exclusively without fragrance, essential oils, or drying alcohols. Every
            batch is pH-tested and evaluated for Indian climate wear — humidity, hard water, and high
            UV.
          </p>

          <div className="grid grid-cols-1 gap-gutter-sm pt-gutter-sm sm:grid-cols-3 sm:gap-gutter-md">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg border border-outline-variant bg-surface-low p-3 sm:p-gutter-md"
              >
                <p className="font-headline text-title-lg tabular-nums text-primary sm:text-headline-md">
                  {metric.value}
                </p>
                <p className="mt-1 font-label text-label-sm text-on-surface-variant">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>

          <Link
            href="/about"
            className="font-label text-label-lg text-primary underline underline-offset-4 hover:text-primary-container"
          >
            Read our clinical standards →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:col-span-7">
          {doctors.map((doctor) => (
            <article
              key={doctor.name}
              className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
            >
              <div className="flex items-center gap-gutter-md">
                <Image
                  src={doctor.image}
                  alt={doctor.name}
                  width={64}
                  height={64}
                  className="h-16 w-16 rounded-full border border-outline-variant object-cover"
                />
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">{doctor.name}</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">{doctor.role}</p>
                </div>
              </div>
              <p className="font-body text-body-md text-pretty text-on-surface-variant">
                {doctor.bio}
              </p>
              <span className="font-mono text-mono-sm text-secondary">
                BOARD-CERTIFIED · FAAD
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
