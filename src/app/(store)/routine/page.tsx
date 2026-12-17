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
    <div className="page py-14">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Routine builder</p>
        <h1 className="mt-2 font-serif text-5xl tracking-tight text-ink">
          Tell us the day your skin actually has.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink/75">
          Four questions. A cleanser, one treatment, a barrier cream, and SPF 50. No 12-step plan.
        </p>
        <div className="mt-10">
          <RoutineQuiz products={products.map(toCard)} />
        </div>
      </div>
      <div className="mt-16">
        <LayeringGuide />
      </div>
    </div>
  );
}
