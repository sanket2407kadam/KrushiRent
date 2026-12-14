import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { ResetPasswordForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ uid?: string; token?: string }>;
}) {
  const { uid = "", token = "" } = await searchParams;
  return (
    <AuthPage
      eyebrow="Account recovery"
      title="Choose a new password."
      description="Use a strong password you have not used here before."
    >
      <ResetPasswordForm uid={uid} token={token} />
    </AuthPage>
  );
}
