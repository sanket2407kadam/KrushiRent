import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { RegisterForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <AuthPage
      eyebrow="Join the marketplace"
      title="A better season starts here."
      description="Create an account as a farmer looking for equipment or an owner ready to list machinery."
    >
      <RegisterForm />
    </AuthPage>
  );
}
