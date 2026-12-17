"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { Bottle } from "@/components/product/bottle";
import type { CardProduct } from "@/components/product/card";

const questions = [
  {
    key: "concern",
    prompt: "What is your primary skin goal?",
    sub: "Choose the concern you want to address first.",
    options: [
      { id: "pigmentation", label: "Pigmentation, dark spots, or sun tan" },
      { id: "acne", label: "Acne, blackheads, and excess oil" },
      { id: "barrier", label: "Sensitivity, stinging, or a damaged barrier" },
      { id: "ageing", label: "Early fine lines and uneven texture" },
      { id: "dehydration", label: "Tight, dehydrated skin in AC or heat" },
    ],
  },
  {
    key: "skin",
    prompt: "How does your skin feel by mid-afternoon?",
    sub: "Think about a normal workday without blotting.",
    options: [
      { id: "Oily", label: "Shiny across forehead, nose, and cheeks" },
      { id: "Dry", label: "Tight, dull, or occasionally flaky" },
      { id: "Combination", label: "Oily T-zone, normal or dry cheeks" },
      { id: "Sensitive", label: "Flushes or stings easily with new products" },
    ],
  },
  {
    key: "day",
    prompt: "Where do you spend most of your daytime hours?",
    sub: "Climate and UV exposure shape your morning step.",
    options: [
      { id: "outdoor", label: "Mostly outdoors or commuting in direct sun" },
      { id: "office", label: "Air-conditioned office with a warm commute" },
      { id: "humid", label: "Humid coastal or monsoon-prone weather" },
      { id: "dry", label: "Dry inland heat" },
    ],
  },
  {
    key: "tolerance",
    prompt: "How experienced is your skin with active ingredients?",
    sub: "We adjust active strength to protect your skin barrier.",
    options: [
      { id: "new", label: "New to acids and retinoids" },
      { id: "steady", label: "Used to actives most evenings" },
      { id: "reactive", label: "Strong formulas tend to make me peel" },
    ],
  },
] as const;

const serumFor: Record<string, string> = {
  pigmentation: "tranexamic-3",
  acne: "salicylic-acid-2",
  barrier: "hyaluronic-2",
  ageing: "retinol-0-3",
  dehydration: "hyaluronic-2",
};

const stepLabels = [
  "Step 1 · Cleanse",
  "Step 2 · Treat",
  "Step 3 · Moisturise",
  "Step 4 · Protect",
];

export function RoutineQuiz({ products }: { products: CardProduct[] }) {
  const { add } = useCart();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [addedRoutine, setAddedRoutine] = useState(false);

  const routine = useMemo(() => {
    const bySlug = new Map(products.map((product) => [product.slug, product]));
    const concern = answers.concern ?? "pigmentation";
    const reactive = answers.tolerance === "reactive" || answers.tolerance === "new";
    const serumSlug = concern === "ageing" && reactive ? "hyaluronic-2" : serumFor[concern];
    const slugs = ["amino-cleanser", serumSlug, "ceramide-barrier-cream", "spf-50-fluid"];
    return slugs.map((slug) => bySlug.get(slug)).filter((item): item is CardProduct => Boolean(item));
  }, [answers.concern, answers.tolerance, products]);

  if (step >= questions.length) {
    const total = routine.reduce((sum, item) => sum + item.price, 0);
    const totalMrp = routine.reduce((sum, item) => sum + item.mrp, 0);
    const savings = Math.max(0, totalMrp - total);
    const note =
      answers.tolerance === "reactive"
        ? "Because your skin is reactive, your treatment step focuses on barrier hydration first. Introduce stronger actives after two calm weeks."
        : answers.day === "outdoor"
          ? "With high daytime sun exposure, daily SPF 50 is what protects every rupee you spend on serums."
          : "Four simple steps: cleanse gently, treat one concern, support your barrier, and wear sunscreen every morning.";

    return (
      <div className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory">
            Custom 4-step routine
          </span>
          <button
            type="button"
            className="text-xs font-medium text-stone underline hover:text-ink"
            onClick={() => {
              setStep(0);
              setAnswers({});
              setAddedRoutine(false);
            }}
          >
            Retake quiz
          </button>
        </div>
        <h2 className="mt-4 font-serif text-4xl tracking-tight text-ink">
          Your AM / PM regimen
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/80">{note}</p>

        <div className="mt-8 grid gap-3.5">
          {routine.map((product, index) => (
            <div
              key={product.slug}
              className="grid grid-cols-[84px_1fr_auto] items-center gap-4 rounded-xl border border-line bg-ivory p-3.5"
            >
              <Link
                href={`/shop/${product.slug}`}
                className="grid place-items-center rounded-lg bg-sand py-2"
              >
                <Bottle accent={product.accent} mark={product.mark} size={88} category={product.category} />
              </Link>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-clay">
                  {stepLabels[index]} · {product.whenToUse ?? "Daily"} · {product.size}
                </p>
                <Link href={`/shop/${product.slug}`} className="mt-0.5 block font-serif text-2xl text-ink hover:text-clay">
                  {product.name}
                </Link>
                <p className="text-xs text-stone">{product.concernLine}</p>
              </div>
              <div className="pr-2 text-right">
                <p className="text-sm font-semibold text-ink">{inr(product.price)}</p>
                {product.mrp > product.price ? (
                  <p className="text-xs text-stone line-through">{inr(product.mrp)}</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-sand p-5">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-stone">Complete 4-step kit</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-ink">{inr(total)}</span>
              {savings > 0 ? (
                <span className="text-xs font-medium text-clay">Save {inr(savings)} off MRP</span>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            className={addedRoutine ? "btn-dark" : "btn"}
            onClick={() => {
              routine.forEach((product) => add(product as Omit<BagItem, "qty">, 1));
              setAddedRoutine(true);
            }}
          >
            {addedRoutine ? "Routine added to bag ✓" : `Add all 4 steps · ${inr(total)}`}
          </button>
        </div>
      </div>
    );
  }

  const question = questions[step];
  const progress = Math.round(((step + 1) / questions.length) * 100);

  return (
    <div className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium uppercase tracking-[0.16em] text-stone">
          Question {step + 1} of {questions.length}
        </span>
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            className="font-medium text-clay hover:underline"
          >
            ← Back
          </button>
        ) : null}
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-sand">
        <div
          className="h-full rounded-full bg-clay transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <h2 className="mt-6 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
        {question.prompt}
      </h2>
      <p className="mt-2 text-sm text-stone">{question.sub}</p>

      <div className="mt-7 grid gap-3">
        {question.options.map((option) => {
          const selected = answers[question.key] === option.id;
          return (
            <button
              key={option.id}
              type="button"
              className={`flex items-center justify-between rounded-xl border px-5 py-4 text-left text-sm transition ${
                selected
                  ? "border-clay bg-sand font-medium text-ink"
                  : "border-line bg-ivory text-ink hover:border-ink hover:bg-paper"
              }`}
              onClick={() => {
                setAnswers((current) => ({ ...current, [question.key]: option.id }));
                setStep((value) => value + 1);
              }}
            >
              <span>{option.label}</span>
              <span className="text-stone">→</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
