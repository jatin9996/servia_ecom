import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PolicyLayout } from "@/components/site/policy-layout";
import { getCmsPage } from "@/server/data";

export const metadata: Metadata = { title: "Terms" };

export default async function TermsPage() {
  const page = await getCmsPage("terms");
  if (!page) notFound();
  return (
    <PolicyLayout active="terms" title={page.title}>
      <p className="whitespace-pre-line">{page.body}</p>
    </PolicyLayout>
  );
}
