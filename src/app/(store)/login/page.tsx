import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="page py-14">
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
