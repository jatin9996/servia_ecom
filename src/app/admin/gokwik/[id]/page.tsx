import Link from "next/link";
import { notFound } from "next/navigation";
import { nestFetch } from "@/lib/nest";

type Assessment = {
  id: string;
  checkoutRef: string;
  gokwikRequestId: string | null;
  riskFlag: string | null;
  riskReason: string | null;
  classification: string;
  apiStatus: number | null;
  outcome: string;
  policyOutcome: string;
  durationMs: number | null;
  environment: string;
  createdAt: string;
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await nestFetch<Assessment>(`/admin/gokwik/assessments/${id}`, { auth: true });
  if (!result.ok) notFound();
  const row = result.data;
  return (
    <div className="flex max-w-2xl flex-col gap-gutter-md">
      <Link href="/admin/gokwik" className="font-label text-label-sm text-primary underline">
        Back to assessments
      </Link>
      <h1 className="font-headline text-headline-md text-on-surface">Assessment {row.id}</h1>
      <dl className="grid gap-2 rounded-xl border border-outline-variant bg-surface-lowest p-4">
        {[
          ["Checkout reference", row.checkoutRef],
          ["GoKwik request ID", row.gokwikRequestId ?? "—"],
          ["Risk flag", row.riskFlag ?? "—"],
          ["Risk reason", row.riskReason || "—"],
          ["Classification", row.classification],
          ["API status", row.apiStatus ?? "—"],
          ["Outcome", row.outcome],
          ["Policy outcome", row.policyOutcome],
          ["Duration", row.durationMs != null ? `${row.durationMs} ms` : "—"],
          ["Environment", row.environment],
          ["Created", row.createdAt],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="font-label text-label-sm text-on-surface-variant">{label}</dt>
            <dd className="font-body text-body-md text-on-surface">{String(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
