import type { ReactNode } from "react";

export function SectionHeading({
  kicker,
  title,
  copy,
  action,
  align = "left",
}: {
  kicker: string;
  title: string;
  copy?: string;
  action?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div
      className={`mb-8 flex flex-col gap-5 md:mb-10 ${
        align === "center"
          ? "items-center text-center"
          : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        <p className="section-kicker">{kicker}</p>
        <h2 className="section-title">{title}</h2>
        {copy ? <p className="section-copy">{copy}</p> : null}
      </div>
      {action ? <div className="min-w-0 lg:shrink-0">{action}</div> : null}
    </div>
  );
}
