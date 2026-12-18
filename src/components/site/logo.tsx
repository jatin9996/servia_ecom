import Link from "next/link";

export function Logo({
  tone = "ink",
  compact = false,
}: {
  tone?: "ink" | "ivory";
  compact?: boolean;
}) {
  const colorClass = tone === "ivory" ? "text-white" : "text-primary";

  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-gutter-xs ${colorClass}`}
      aria-label="Seravia home"
    >
      <span
        className={`material-symbols-outlined ${compact ? "text-title-md" : "text-title-lg"}`}
        aria-hidden="true"
      >
        biotech
      </span>
      <span
        className={`font-headline tracking-tight ${
          compact ? "text-title-md" : "text-headline-md"
        }`}
      >
        SERAVIA
      </span>
    </Link>
  );
}
