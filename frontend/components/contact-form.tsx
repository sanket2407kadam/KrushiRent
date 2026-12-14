"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setMessage("");
    setError("");
    try {
      await api.post("/contact/", {
        name: data.get("name"),
        email: data.get("email"),
        subject: data.get("subject"),
        message: data.get("message"),
      });
      form.reset();
      setMessage("Your message has been received by the KrushiRent support team.");
    } catch (requestError) {
      const detail = (
        requestError as { response?: { data?: { detail?: string } } }
      ).response?.data?.detail;
      setError(detail || "Your message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form contact-form" onSubmit={submit}>
      <div className="form-two-columns">
        <label>Name<input autoComplete="name" maxLength={120} name="name" required /></label>
        <label>Email<input autoComplete="email" maxLength={254} name="email" required type="email" /></label>
      </div>
      <label>Subject<input maxLength={160} name="subject" required /></label>
      <label>Message<textarea maxLength={4000} name="message" required rows={6} /></label>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-alert" role="alert">{error}</p>}
      <button className="button button-primary" disabled={busy}>{busy ? "Sending..." : "Send message"}</button>
    </form>
  );
}
