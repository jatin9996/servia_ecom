"use client";

import { useRef, useState } from "react";
import Link from "next/link";

type PreviewRow = {
  rowNumber: number;
  sku: string;
  productName: string;
  productId: string | null;
  status: "VALID" | "INVALID";
  errors: string[];
  normalized: {
    sku: string;
    weightGrams: number;
    lengthCm: number;
    breadthCm: number;
    heightCm: number;
    hsn: string;
    gstPercent: number;
    fragile: boolean;
    physical: boolean;
    notes: string;
  } | null;
  previous: {
    sku: string;
    weightGrams: number;
    lengthCm: number;
    breadthCm: number;
    heightCm: number;
    hsn: string;
    gstPercent: number;
    fragile: boolean;
    physical: boolean;
    measurementStatus: string;
  } | null;
  raw: {
    rowNumber: number;
    sku: string;
    weightGrams: string;
    lengthCm: string;
    breadthCm: string;
    heightCm: string;
    hsn: string;
    gstPercent: string;
    fragile: string;
    physical: string;
    notes: string;
  };
  willChange: boolean;
  willInvalidateVerification: boolean;
};

type PreviewResponse = {
  fileName: string;
  format: "csv" | "xlsx";
  source: string;
  fileHash: string;
  idempotencyKey: string;
  duplicateOfBatch: {
    id: string;
    batchCode: string;
    status: string;
    createdAt: string;
    updatedProducts: number;
  } | null;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  willInvalidateCount: number;
  rows: PreviewRow[];
};

type ConfirmResult = {
  batchCode: string;
  status: string;
  updatedProducts: number;
  failedProducts: number;
  batch: { id: string; batchCode: string; status: string };
};

export function MeasurementImportClient() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [mode, setMode] = useState<"STRICT" | "VALID_ONLY">("STRICT");
  const [confirmValidOnly, setConfirmValidOnly] = useState(false);
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ConfirmResult | null>(null);

  function resetSelection() {
    setPreview(null);
    setResult(null);
    setError("");
    setMode("STRICT");
    setConfirmValidOnly(false);
    setAllowDuplicate(false);
  }

  async function runPreview(selected: File) {
    setLoading(true);
    setError("");
    setResult(null);
    setPreview(null);
    setMode("STRICT");
    setConfirmValidOnly(false);
    setAllowDuplicate(false);

    const formData = new FormData();
    formData.append("file", selected);

    try {
      const response = await fetch("/api/admin/products/measurement-imports/preview", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => null)) as
        | PreviewResponse
        | { error?: string }
        | null;
      if (!response.ok || !payload || !("rows" in payload)) {
        setError(
          (payload && "error" in payload && payload.error) ||
            "Could not validate the uploaded file.",
        );
        return;
      }
      setPreview(payload);
    } catch {
      setError("Network error while validating the file.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm() {
    if (!file || !preview) return;
    if (preview.duplicateOfBatch && !allowDuplicate) {
      setError("Acknowledge duplicate re-import before confirming.");
      return;
    }
    if (mode === "VALID_ONLY" && preview.invalidRows > 0 && !confirmValidOnly) {
      setError("Confirm that you reviewed the invalid rows before importing valid rows only.");
      return;
    }

    setConfirming(true);
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("mode", mode);
    formData.append("confirmValidOnly", String(confirmValidOnly));
    formData.append("allowDuplicate", String(allowDuplicate));
    formData.append("idempotencyKey", preview.idempotencyKey);

    try {
      const response = await fetch("/api/admin/products/measurement-imports/confirm", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => null)) as
        | ConfirmResult
        | { error?: string }
        | null;
      if (!response.ok || !payload || !("batchCode" in payload)) {
        setError(
          (payload && "error" in payload && payload.error) ||
            "Could not save measurement import.",
        );
        return;
      }
      setResult(payload);
      setPreview(null);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setError("Network error while saving the import.");
    } finally {
      setConfirming(false);
    }
  }

  const canConfirm =
    Boolean(file && preview) &&
    !confirming &&
    !(preview?.duplicateOfBatch && !allowDuplicate) &&
    (mode === "STRICT"
      ? (preview?.invalidRows ?? 0) === 0
      : (preview?.validRows ?? 0) > 0 &&
        ((preview?.invalidRows ?? 0) === 0 || confirmValidOnly));

  return (
    <div className="flex flex-col gap-6">
      {/* Step 1: Download template */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-5">
        <span className="font-mono text-mono-sm text-secondary">STEP 1</span>
        <h2 className="mt-1 font-title text-title-md text-on-surface">
          Download Warehouse Measurement Template
        </h2>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Populated templates include all active physical SKUs with blank measurement entry
          columns. Historical catalog defaults are shown only in clearly labelled reference
          columns and are never copied as verified data.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href="/api/admin/products/measurement-template?format=xlsx&mode=populated"
            className="btn"
          >
            Download Template (XLSX)
          </a>
          <a
            href="/api/admin/products/measurement-template?format=csv&mode=populated"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Download Template (CSV)
          </a>
          <a
            href="/api/admin/products/measurement-template?format=xlsx&mode=blank"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Blank Template (XLSX)
          </a>
          <a
            href="/api/admin/products/measurement-template?format=csv&mode=blank"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Blank Template (CSV)
          </a>
          <Link
            href="/admin/products/shipping/print"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-primary hover:border-primary"
          >
            Printable Sheet
          </Link>
        </div>
      </section>

      {/* Step 2: Upload completed file */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-5">
        <span className="font-mono text-mono-sm text-secondary">STEP 2</span>
        <h2 className="mt-1 font-title text-title-md text-on-surface">
          Upload Completed CSV or XLSX File
        </h2>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Supported formats: <code>.xlsx</code> and <code>.csv</code> (max 2 MB, up to 500 rows).
          Uploading validates the entire file on the server before anything is saved.
          Imported products are marked <strong>NEEDS_REVIEW</strong> and are never automatically
          verified.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx"
            aria-label="Upload warehouse measurement file"
            className="block text-sm text-on-surface file:mr-3 file:rounded-full file:border file:border-outline-variant file:bg-surface-low file:px-4 file:py-2 file:font-label file:text-label-sm file:text-on-surface hover:file:border-primary"
            onChange={(event) => {
              const selected = event.target.files?.[0] ?? null;
              setFile(selected);
              resetSelection();
              if (selected) void runPreview(selected);
            }}
          />
          {file && !loading ? (
            <button
              type="button"
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
              onClick={() => void runPreview(file)}
            >
              Re-validate file
            </button>
          ) : null}
        </div>

        {loading ? (
          <p className="mt-3 font-body text-body-md text-on-surface-variant">
            Validating all rows on the server…
          </p>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-lg border border-error/40 bg-error/5 p-3 font-body text-body-md text-error">
            {error}
          </div>
        ) : null}
      </section>

      {/* Success result */}
      {result ? (
        <section className="rounded-xl border border-primary/40 bg-surface-lowest p-5">
          <span className="font-mono text-mono-sm text-primary">IMPORT COMPLETE</span>
          <h2 className="mt-1 font-title text-title-md text-on-surface">
            Batch {result.batchCode} — {result.status}
          </h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Updated <strong>{result.updatedProducts}</strong> product(s)
            {result.failedProducts > 0
              ? ` and skipped ${result.failedProducts} invalid row(s).`
              : "."}{" "}
            All imported products have been marked <strong>NEEDS_REVIEW</strong> and remain
            blocked from live Shiprocket shipping until an administrator explicitly verifies them.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/admin/products/shipping" className="btn">
              Review &amp; verify products
            </Link>
            <Link
              href="/admin/products/shipping/import-history"
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
            >
              View import history
            </Link>
            <Link
              href="/admin/shipping/readiness"
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
            >
              Shipping readiness
            </Link>
          </div>
        </section>
      ) : null}

      {/* Step 3: Preview & Confirm */}
      {preview ? (
        <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono text-mono-sm text-secondary">STEP 3</span>
              <h2 className="mt-1 font-title text-title-md text-on-surface">
                Import Preview — {preview.fileName}
              </h2>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">
                Source: {preview.source} · Review every row before confirming.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-mono-sm">
              <span className="rounded-full border border-outline-variant px-3 py-1">
                Total: {preview.totalRows}
              </span>
              <span className="rounded-full border border-primary/40 px-3 py-1 text-primary">
                Valid: {preview.validRows}
              </span>
              <span className="rounded-full border border-error/40 px-3 py-1 text-error">
                Invalid: {preview.invalidRows}
              </span>
            </div>
          </div>

          {preview.duplicateOfBatch ? (
            <div className="rounded-lg border border-secondary/50 bg-surface-low p-3">
              <p className="font-body text-body-md text-on-surface">
                <strong>Duplicate file detected:</strong> This exact file was previously imported
                in batch <code>{preview.duplicateOfBatch.batchCode}</code> (
                {new Date(preview.duplicateOfBatch.createdAt).toLocaleString("en-IN")}).
              </p>
              <label className="mt-2 inline-flex items-center gap-2 font-body text-label-sm text-on-surface">
                <input
                  type="checkbox"
                  checked={allowDuplicate}
                  onChange={(event) => setAllowDuplicate(event.target.checked)}
                />
                I understand this is a duplicate file and want to re-import it.
              </label>
            </div>
          ) : null}

          {preview.willInvalidateCount > 0 ? (
            <div className="rounded-lg border border-secondary/50 bg-surface-low p-3 font-body text-body-md text-on-surface">
              <strong>Note:</strong> {preview.willInvalidateCount} previously verified product(s)
              will be reset to <strong>NEEDS_REVIEW</strong> with their previous verifier cleared.
            </div>
          ) : null}

          <div className="overflow-auto rounded-lg border border-outline-variant">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Row</th>
                  <th className="px-3 py-2.5 font-medium">SKU</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Weight / L×B×H</th>
                  <th className="px-3 py-2.5 font-medium">HSN / GST</th>
                  <th className="px-3 py-2.5 font-medium">Fragile / Physical</th>
                  <th className="px-3 py-2.5 font-medium">Result / Error</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr
                    key={`${row.rowNumber}-${row.sku}`}
                    className={`border-t border-outline-variant align-top ${
                      row.status === "INVALID" ? "bg-error/5" : ""
                    }`}
                  >
                    <td className="px-3 py-2.5 font-mono text-mono-sm">{row.rowNumber}</td>
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-mono-sm text-on-surface">
                        {row.sku || "—"}
                      </span>
                      {row.productName ? (
                        <span className="block text-label-sm text-on-surface-variant">
                          {row.productName}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-mono-sm">
                      <span
                        className={
                          row.status === "VALID" ? "text-primary font-semibold" : "text-error font-semibold"
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-mono-sm text-on-surface">
                      {row.raw.weightGrams || "—"} g · {row.raw.lengthCm || "—"}×
                      {row.raw.breadthCm || "—"}×{row.raw.heightCm || "—"} cm
                      {row.previous ? (
                        <span className="block text-label-sm text-on-surface-variant">
                          Prev: {row.previous.weightGrams} g · {row.previous.lengthCm}×
                          {row.previous.breadthCm}×{row.previous.heightCm} cm
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-mono-sm">
                      {row.raw.hsn || "—"} / {row.raw.gstPercent || "—"}%
                    </td>
                    <td className="px-3 py-2.5 font-mono text-mono-sm">
                      {row.raw.fragile || "—"} / {row.raw.physical || "—"}
                    </td>
                    <td className="px-3 py-2.5 font-body text-label-sm">
                      {row.status === "VALID" ? (
                        <span className="text-primary">
                          Ready for import (will become NEEDS_REVIEW
                          {row.willInvalidateVerification ? ", clears prior verification" : ""})
                        </span>
                      ) : (
                        <ul className="list-disc space-y-0.5 pl-4 text-error">
                          {row.errors.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Import mode selector */}
          <div className="rounded-lg border border-outline-variant bg-surface-low p-4">
            <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Import mode
            </p>
            <div className="mt-2 flex flex-col gap-2">
              <label className="inline-flex items-start gap-2 font-body text-body-md text-on-surface">
                <input
                  type="radio"
                  name="importMode"
                  checked={mode === "STRICT"}
                  onChange={() => {
                    setMode("STRICT");
                    setConfirmValidOnly(false);
                  }}
                />
                <span>
                  <strong>Strict import (default)</strong> — Reject the entire file if any row is
                  invalid.
                </span>
              </label>
              <label className="inline-flex items-start gap-2 font-body text-body-md text-on-surface">
                <input
                  type="radio"
                  name="importMode"
                  checked={mode === "VALID_ONLY"}
                  onChange={() => setMode("VALID_ONLY")}
                />
                <span>
                  <strong>Valid-row import</strong> — Import valid rows only and skip invalid rows
                  (requires explicit confirmation).
                </span>
              </label>
            </div>

            {mode === "VALID_ONLY" && preview.invalidRows > 0 ? (
              <label className="mt-3 inline-flex items-center gap-2 font-body text-label-sm text-error">
                <input
                  type="checkbox"
                  checked={confirmValidOnly}
                  onChange={(event) => setConfirmValidOnly(event.target.checked)}
                />
                I reviewed the {preview.invalidRows} invalid row(s) and explicitly confirm
                importing only the {preview.validRows} valid row(s).
              </label>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn"
              disabled={!canConfirm}
              onClick={() => void handleConfirm()}
            >
              {confirming
                ? "Importing…"
                : mode === "STRICT"
                  ? "Confirm & Import All Rows"
                  : `Confirm & Import ${preview.validRows} Valid Row(s)`}
            </button>
            <span className="font-body text-label-sm text-on-surface-variant">
              Imported measurements require administrator verification before live shipping is
              enabled.
            </span>
          </div>
        </section>
      ) : null}
    </div>
  );
}
