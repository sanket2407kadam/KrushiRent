"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";

export function BookingRequestForm({
  equipmentSlug,
  dailyRate,
}: {
  equipmentSlug: string;
  dailyRate: string;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const days = startDate && endDate
    ? Math.max(0, Math.floor((Date.parse(endDate) - Date.parse(startDate)) / 86_400_000) + 1)
    : 0;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/equipment/${equipmentSlug}`)}`);
      return;
    }
    if (user.role !== "farmer") {
      setError("Only farmer accounts can request equipment bookings.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/bookings/", {
        equipment_slug: equipmentSlug,
        start_date: startDate,
        end_date: endDate,
      });
      setMessage("Booking request sent. The equipment owner will respond in your dashboard.");
      window.setTimeout(() => router.push("/dashboard"), 900);
    } catch (requestError) {
      const detail = (
        requestError as { response?: { data?: { detail?: string; start_date?: string[] } } }
      ).response?.data;
      setError(detail?.detail || detail?.start_date?.[0] || "We could not submit this request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="booking-form" onSubmit={submit}>
      <div className="booking-rate">
        <strong>₹{Number(dailyRate).toLocaleString("en-IN")}</strong><span> / day</span>
      </div>
      <label>
        Start date
        <input min={today} required type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
      </label>
      <label>
        End date
        <input min={startDate || today} required type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
      </label>
      {days > 0 && (
        <p className="booking-estimate">
          {days} {days === 1 ? "day" : "days"} · estimate ₹{(Number(dailyRate) * days).toLocaleString("en-IN")}
        </p>
      )}
      {!user && !loading && <p className="booking-note">Sign in as a farmer to send a booking request.</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-alert" role="alert">{error}</p>}
      <button className="button button-primary auth-submit" disabled={submitting || loading}>
        {submitting ? "Sending request..." : "Request to book"}
      </button>
      <p className="booking-note">No payment is taken until the owner confirms the booking.</p>
    </form>
  );
}
