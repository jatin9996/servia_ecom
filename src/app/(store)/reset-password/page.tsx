import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/password-reset-forms";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <div className="page py-14">
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
