"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Sprout, Tractor } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const registerSchema = z
  .object({
    first_name: z.string().trim().min(1, "Enter your first name."),
    last_name: z.string().trim().min(1, "Enter your last name."),
    email: z.string().email("Enter a valid email address."),
    role: z.enum(["farmer", "owner"]),
    password: z.string().min(8, "Use at least 8 characters."),
    confirm_password: z.string(),
  })
  .refine((value) => value.password === value.confirm_password, {
    path: ["confirm_password"],
    message: "Passwords do not match.",
  });

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as { response?: { data?: { detail?: unknown } & Record<string, unknown> } }
    ).response;
    const data = response?.data;
    if (typeof data?.detail === "string") return data.detail;
    if (data) {
      const fieldError = Object.entries(data).find(([key]) => key !== "detail")?.[1];
      if (typeof fieldError === "string") return fieldError;
      if (Array.isArray(fieldError) && typeof fieldError[0] === "string") return fieldError[0];
    }
  }
  return "We could not complete that request. Please try again.";
}

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function submit(values: LoginValues) {
    setMessage("");
    try {
      await login(values.email, values.password);
      router.replace("/dashboard");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function demoSignIn(email: string) {
    setMessage("");
    setDemoLoading(true);
    try {
      await login(email, "KrushiDemo@2026");
      router.replace("/dashboard");
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={form.handleSubmit(submit)} noValidate>
      <label>
        Email address
        <input autoComplete="email" autoCapitalize="none" inputMode="email" placeholder="you@example.com" type="email" {...form.register("email")} />
        <span className="form-error">{form.formState.errors.email?.message}</span>
      </label>
      <label>
        Password
        <span className="auth-password-field">
          <input autoComplete="current-password" placeholder="Enter your password" type={showPassword ? "text" : "password"} {...form.register("password")} />
          <button aria-label={showPassword ? "Hide password" : "Show password"} className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} type="button">
            {showPassword ? <EyeOff aria-hidden="true" size={17} /> : <Eye aria-hidden="true" size={17} />}
          </button>
        </span>
        <span className="form-error">{form.formState.errors.password?.message}</span>
      </label>
      <div className="form-meta">
        <Link href="/forgot-password">Forgot password?</Link>
      </div>
      {message && <p className="form-alert" role="alert">{message}</p>}
      <button className="button button-primary auth-submit" disabled={form.formState.isSubmitting || demoLoading}>
        {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
      </button>
      <div className="demo-signin">
        <p>Just looking around?</p>
        <span>Explore the live demo dashboards</span>
        <div>
          <button type="button" className="button button-outline" disabled={demoLoading || form.formState.isSubmitting} onClick={() => demoSignIn("farmer@krushirent.demo")}>{demoLoading ? "Opening..." : "Farmer demo"}</button>
          <button type="button" className="button button-outline" disabled={demoLoading || form.formState.isSubmitting} onClick={() => demoSignIn("owner@krushirent.demo")}>Owner demo</button>
          <button type="button" className="button button-outline" disabled={demoLoading || form.formState.isSubmitting} onClick={() => demoSignIn("admin@krushirent.demo")}>Admin demo</button>
        </div>
      </div>
      <p className="auth-switch">
        New to KrushiRent? <Link href="/register">Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const { register: createAccount } = useAuth();
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "farmer" },
  });

  async function submit(values: RegisterValues) {
    setMessage("");
    try {
      await createAccount({
        email: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        role: values.role,
        password: values.password,
      });
      router.replace("/dashboard");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  return (
    <form className="auth-form register-form" onSubmit={form.handleSubmit(submit)} noValidate>
      <div className="form-two-columns">
        <label>
          First name
          <input autoComplete="given-name" placeholder="First name" {...form.register("first_name")} />
          <span className="form-error">{form.formState.errors.first_name?.message}</span>
        </label>
        <label>
          Last name
          <input autoComplete="family-name" placeholder="Last name" {...form.register("last_name")} />
          <span className="form-error">{form.formState.errors.last_name?.message}</span>
        </label>
      </div>
      <label>
        Email address
        <input autoComplete="email" autoCapitalize="none" inputMode="email" placeholder="you@example.com" type="email" {...form.register("email")} />
        <span className="form-error">{form.formState.errors.email?.message}</span>
      </label>
      <fieldset className="role-choice">
        <legend>I want to join as</legend>
        <div className="role-choice-options">
          <label className="role-choice-card">
            <input type="radio" value="farmer" {...form.register("role")} />
            <span className="role-choice-icon"><Sprout aria-hidden="true" size={19} /></span>
            <span><strong>Farmer</strong><small>Find equipment to rent</small></span>
          </label>
          <label className="role-choice-card">
            <input type="radio" value="owner" {...form.register("role")} />
            <span className="role-choice-icon"><Tractor aria-hidden="true" size={19} /></span>
            <span><strong>Equipment owner</strong><small>List machines for rent</small></span>
          </label>
        </div>
        <span className="form-error">{form.formState.errors.role?.message}</span>
      </fieldset>
      <label>
        Password
        <span className="auth-password-field">
          <input autoComplete="new-password" placeholder="At least 8 characters" type={showPassword ? "text" : "password"} {...form.register("password")} />
          <button aria-label={showPassword ? "Hide password" : "Show password"} className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} type="button">
            {showPassword ? <EyeOff aria-hidden="true" size={17} /> : <Eye aria-hidden="true" size={17} />}
          </button>
        </span>
        <span className="form-error">{form.formState.errors.password?.message}</span>
      </label>
      <label>
        Confirm password
        <span className="auth-password-field">
          <input autoComplete="new-password" placeholder="Enter your password again" type={showConfirmPassword ? "text" : "password"} {...form.register("confirm_password")} />
          <button aria-label={showConfirmPassword ? "Hide password" : "Show password"} className="password-toggle" onClick={() => setShowConfirmPassword((visible) => !visible)} type="button">
            {showConfirmPassword ? <EyeOff aria-hidden="true" size={17} /> : <Eye aria-hidden="true" size={17} />}
          </button>
        </span>
        <span className="form-error">{form.formState.errors.confirm_password?.message}</span>
      </label>
      {message && <p className="form-alert" role="alert">{message}</p>}
      <button className="button button-primary auth-submit" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "Creating account..." : "Create account"}
      </button>
      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post<{ detail: string }>("/auth/password-reset/", { email });
      setMessage(data.detail);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <label>
        Email address
        <input autoComplete="email" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-alert" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={loading}>
        {loading ? "Sending..." : "Send reset link"}
      </button>
      <p className="auth-switch"><Link href="/login">Back to sign in</Link></p>
    </form>
  );
}

export function ResetPasswordForm({ uid, token }: { uid: string; token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post<{ detail: string }>("/auth/password-reset/confirm/", {
        uid,
        token,
        password,
      });
      setMessage(data.detail);
      window.setTimeout(() => router.replace("/login"), 1200);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <label>
        New password
        <input autoComplete="new-password" minLength={8} required type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-alert" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={loading}>
        {loading ? "Updating..." : "Update password"}
      </button>
    </form>
  );
}
