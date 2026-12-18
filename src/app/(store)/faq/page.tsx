import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PolicyLayout } from "@/components/site/policy-layout";
import { getCmsPage } from "@/server/data";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqPage() {
  const page = await getCmsPage("faq");
  if (!page) notFound();
  return (
    <PolicyLayout active="faq" title={page.title}>
      <p className="whitespace-pre-line">{page.body}</p>
    </PolicyLayout>
  );
}
