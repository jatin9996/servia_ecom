import type { Metadata } from "next";
import { store } from "@/lib/store";
import { toCard } from "@/lib/dto";
import { RoutineQuiz } from "@/components/routine/quiz";
import { LayeringGuide } from "@/components/routine/layering-guide";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Find your routine" };

export default async function RoutinePage() {
  const products = store.products.filter((product) => product.active);
  return (
    <div className="page py-gutter-xl">
      <div className="mx-auto max-w-3xl">
        <span className="font-mono text-mono-sm text-secondary">DERMATOLOGIST CONSULTATION</span>
        <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
          Tell us the day your skin actually has.
        </h1>
        <p className="mt-4 font-body text-body-md text-on-surface-variant">
          Four questions. A cleanser, one treatment, a barrier cream, and SPF 50. No 12-step plan.
        </p>
        <div className="mt-10">
          <RoutineQuiz products={products.map(toCard)} />
        </div>
      </div>
      <div className="mt-section-md">
        <LayeringGuide />
      </div>
    </div>
  );
}
