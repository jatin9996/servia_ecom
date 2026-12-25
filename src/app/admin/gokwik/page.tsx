import Link from "next/link";
import { nestFetch } from "@/lib/nest";

type Summary = {
  enabled: boolean;
  environment: string;
  configured: boolean;
  latestApiStatus: number | null;
  totalAssessments: number;
  lowRisk: number;
  mediumRisk: number;
  highRisk: number;
  unknownOrUnavailable: number;
  averageResponseMs: number | null;
  timeoutCount: number;
  lastSuccessfulAssessmentAt: string | null;
  policyMode: string;
};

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

export default async function Page() {
  const summary = await nestFetch<Summary>("/admin/gokwik", { auth: true });
  const list = await nestFetch<Assessment[]>("/admin/gokwik/assessments", { auth: true });
  const data = summary.ok ? summary.data : null;
  const rows = list.ok ? list.data : [];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">GoKwik RTO assessments</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Observation-only risk intelligence. COD and Razorpay checkout behaviour stay unchanged.
        </p>
      </div>
      {data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Integration", data.enabled ? "Enabled" : "Disabled"],
            ["Environment", data.environment],
            ["Latest API status", data.latestApiStatus ?? "—"],
            ["Total assessments", data.totalAssessments],
            ["Low risk", data.lowRisk],
            ["Medium risk", data.mediumRisk],
            ["High risk", data.highRisk],
            ["Unknown / unavailable", data.unknownOrUnavailable],
            ["Average response", data.averageResponseMs != null ? `${data.averageResponseMs} ms` : "—"],
            ["Timeouts", data.timeoutCount],
            ["Last success", data.lastSuccessfulAssessmentAt ?? "—"],
            ["COD policy", data.policyMode],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
              <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
              <p className="mt-1 font-title text-title-md text-on-surface">{String(value)}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="font-body text-body-md text-error">{summary.ok ? "No summary." : summary.error}</p>
      )}
      <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="min-w-full text-left">
          <thead>
            <tr className="font-label text-label-sm text-on-surface-variant">
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Outcome</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Inspect</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-outline-variant">
                <td className="px-4 py-3 font-body text-body-md">{row.createdAt}</td>
                <td className="px-4 py-3 font-body text-body-md">{row.outcome}</td>
                <td className="px-4 py-3 font-body text-body-md">{row.riskFlag ?? row.classification}</td>
                <td className="px-4 py-3 font-body text-body-md">{row.durationMs ?? "—"}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/gokwik/${row.id}`} className="text-primary underline">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
