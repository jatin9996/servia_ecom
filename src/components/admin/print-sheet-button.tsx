"use client";

export function PrintSheetButton() {
  return (
    <button
      type="button"
      className="btn print:hidden"
      onClick={() => window.print()}
    >
      Print sheet
    </button>
  );
}
