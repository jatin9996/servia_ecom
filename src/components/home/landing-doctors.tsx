import Image from "next/image";
import Link from "next/link";

const values = [
  { value: "Clear", label: "Named actives & use guidance" },
  { value: "Simple", label: "Routines you can stick with" },
  { value: "Honest", label: "No fragrance theatre" },
] as const;

const doctors = [
  {
    name: "Dr. Elena Rostova, MD",
    role: "Chief Formulation Officer",
    bio: "Clinical dermatology focus on hyperpigmentation, melasma, and photoprotection for melanin-rich skin — guiding how Seravia chooses and explains its products.",
    image: "/stitch/storefront/image_7.png",
  },
  {
    name: "Dr. Marcus Vance, MD",
    role: "Director of Barrier Science",
    bio: "Barrier comfort and retinoid tolerability for sensitive skin in humid climates — shaping routines that feel considered, not complicated.",
    image: "/stitch/storefront/image_8.png",
  },
] as const;

export function LandingDoctors() {
  return (
    <section id="doctors" className="page py-section-md">
      <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
        <div id="clinical-proof" className="flex flex-col gap-gutter-lg lg:col-span-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
            Expertise you can trust
          </p>
          <h2 className="font-headline text-[1.45rem] leading-snug text-balance text-on-surface sm:text-[1.75rem]">
            Skincare guided by care, clarity and craft.
          </h2>
          <p className="font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
            We favour transparent product information, thoughtful selection and
            routines that respect Indian climate wear — humidity, hard water and
            high UV — without unnecessary complexity.
          </p>

          <div className="grid grid-cols-1 gap-gutter-sm pt-gutter-sm sm:grid-cols-3 sm:gap-gutter-md">
            {values.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-outline-variant bg-surface-low p-3 sm:p-gutter-md"
              >
                <p className="font-headline text-title-lg text-primary sm:text-headline-md">
                  {item.value}
                </p>
                <p className="mt-1 font-label text-label-sm text-on-surface-variant">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <Link
            href="/about"
            className="font-label text-label-lg text-primary underline underline-offset-4 hover:text-primary-container"
          >
            Discover our story →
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
                CLINICAL GUIDANCE · CUSTOMER TRUST
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
