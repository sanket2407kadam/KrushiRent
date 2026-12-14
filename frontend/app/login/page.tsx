import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page";
import { LoginForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <AuthPage
      eyebrow="Welcome back"
      title="Sign in to your account."
      description="Access your bookings, equipment and account details."
    >
      <LoginForm />
    </AuthPage>
  );
}
