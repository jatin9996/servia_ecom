import Link from "next/link";
import { nestFetch } from "@/lib/nest";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatUserError } from "@/lib/format-error";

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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-mono-sm text-secondary">RISK INTELLIGENCE</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">GoKwik RTO assessments</h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Observation-only return-to-origin risk insights. Unavailable assessments are never treated as low risk.
          </p>
        </div>
        {data ? (
          <StatusBadge
            status={data.enabled && data.configured ? "ACTIVE" : "CONFIGURATION REQUIRED"}
            label={data.enabled && data.configured ? "Connected" : data.enabled ? "Configuration required" : "Disabled"}
          />
        ) : null}
      </div>
      {data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Integration", data.enabled ? "Enabled" : "Disabled"],
            ["Configuration", data.configured ? "Complete" : "Required"],
            ["Total assessments", data.totalAssessments],
            ["Low risk", data.lowRisk],
            ["Medium risk", data.mediumRisk],
            ["High risk", data.highRisk],
            ["Unavailable / unassessed", data.unknownOrUnavailable],
            ["Average response", data.averageResponseMs != null ? `${data.averageResponseMs} ms` : "—"],
            ["Timeouts", data.timeoutCount],
            ["Last success", data.lastSuccessfulAssessmentAt ? new Date(data.lastSuccessfulAssessmentAt).toLocaleString("en-IN") : "Not yet"],
            ["COD policy", data.policyMode],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
              <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
              <p className="mt-1 font-title text-title-md text-on-surface">{String(value)}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-error/30 bg-error/5 p-4 font-body text-body-md text-error">
          {summary.ok ? "No assessment summary available yet." : formatUserError(summary.error, "Unable to load risk assessment summary.")}
        </div>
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
