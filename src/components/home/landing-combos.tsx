import Link from "next/link";
import { BundleCard } from "@/components/product/bundle-card";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/site/reveal";
import type { CardProduct } from "@/components/product/card";

const COMBO_LABELS: Record<string, string> = {
  "morning-brightening-duo": "BEST VALUE",
  "acne-pore-control-trio": "SPECIAL COMBO",
  "barrier-recovery-kit": "SAVE MORE",
};

export type LandingKit = {
  slug: string;
  name: string;
  tagline: string;
  whenToUse: string;
  products: CardProduct[];
};

export function LandingCombos({ kits }: { kits: LandingKit[] }) {
  if (kits.length === 0) return null;

  return (
    <section id="combos" className="scroll-mt-36 border-y border-outline-variant bg-surface-low">
      <div className="page py-section-md">
        <SectionHeading
          kicker="Paired routines"
          title="Exclusive Skincare Combos"
          copy="Better skincare routines. Better value."
          action={
            <Link href="/bundles" className="btn-line">
              View all kits
            </Link>
          }
        />
        <Reveal>
          <div className="grid gap-gutter-lg lg:grid-cols-3">
            {kits.map((kit) => (
              <BundleCard
                key={kit.slug}
                name={kit.name}
                tagline={kit.tagline}
                whenToUse={kit.whenToUse}
                products={kit.products}
                label={COMBO_LABELS[kit.slug] ?? "SPECIAL COMBO"}
              />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
