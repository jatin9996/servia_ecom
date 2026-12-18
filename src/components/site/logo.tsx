import Image from "next/image";
import Link from "next/link";

export function Logo({
  tone = "ink",
  compact = false,
}: {
  tone?: "ink" | "ivory";
  compact?: boolean;
}) {
  const height = compact ? 32 : 38;

  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 items-center rounded-sm ${
        tone === "ink" ? "bg-primary px-1.5 py-1" : ""
      }`}
      aria-label="Seravia Lifesciences home"
    >
      <Image
        src="/brand/seravia-logo.png"
        alt="Seravia Lifesciences"
        width={Math.round(height * 1.45)}
        height={height}
        priority
        className="object-contain object-left brightness-0 invert"
        style={{ height, width: "auto" }}
      />
    </Link>
  );
}
