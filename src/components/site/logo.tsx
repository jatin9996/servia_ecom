import Image from "next/image";
import Link from "next/link";

export function Logo({
  tone = "ink",
  compact = false,
}: {
  tone?: "ink" | "ivory";
  compact?: boolean;
}) {
  const height = compact ? 44 : 52;

  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center"
      aria-label="Seravia Lifesciences home"
    >
      <Image
        src="/brand/seravia-logo.png"
        alt="Seravia Lifesciences"
        width={Math.round(height * 0.92)}
        height={height}
        priority
        className={`object-contain object-left ${
          tone === "ivory" ? "brightness-0 invert" : "brightness-0"
        }`}
        style={{ height, width: Math.round(height * 0.92) }}
      />
    </Link>
  );
}
