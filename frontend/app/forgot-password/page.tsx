import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { ForgotPasswordForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthPage
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter the email used for your account and we will send reset instructions."
    >
      <ForgotPasswordForm />
    </AuthPage>
  );
}
