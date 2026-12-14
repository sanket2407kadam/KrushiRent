"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Bell, Check, CircleAlert, Plus, Tractor } from "lucide-react";
import { useAuth, type AuthUser } from "@/components/auth-provider";
import { api } from "@/lib/api";

type EquipmentListing = {
  id: number;
  title: string;
  slug: string;
  city: string;
  state: string;
  status: string;
  price_per_day: string;
  images: { image_url: string | null; alt_text: string }[];
};

type Booking = {
  id: number;
  equipment: { title: string; slug: string; city: string; state: string };
  start_date: string;
  end_date: string;
  total_days: number;
  total_price: string;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  farmer_email: string;
};

type NotificationItem = {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

type PaymentRecord = {
  id: number;
  equipment_title: string;
  amount: string;
  status: string;
  created_at: string;
};

type AdminStats = {
  users: number;
  farmers: number;
  owners: number;
  equipment: number;
  pending_equipment: number;
  active_equipment: number;
  bookings: number;
  pending_bookings: number;
  payments_paid_total: string;
};

type AdminUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: "farmer" | "owner" | "admin";
  is_active: boolean;
  created_at: string;
};

type AdminBooking = {
  id: number;
  equipment: string;
  equipment_slug: string;
  farmer: string;
  start_date: string;
  end_date: string;
  total_price: string;
  status: string;
};

type AdminPayment = {
  id: number;
  equipment: string;
  farmer: string;
  amount: string;
  currency: string;
  status: string;
  provider_order_id: string;
  provider_payment_id: string | null;
  created_at: string;
};

type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
  sort_order: number;
};

type AdminContactMessage = {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "in_progress" | "resolved";
  created_at: string;
};

type Paginated<T> = { results: T[] };

function extractResults<T>(data: T[] | Paginated<T>) {
  return Array.isArray(data) ? data : data.results;
}

function showApiError(error: unknown) {
  const response = (
    error as { response?: { data?: { detail?: string } } }
  ).response;
  return response?.data?.detail || "The request could not be completed. Please retry.";
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

function DashboardShell({
  user,
  children,
}: {
  user: AuthUser;
  children: React.ReactNode;
}) {
  const { logout } = useAuth();
  return (
    <div className="page-shell">
      <header className="dashboard-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><Tractor aria-hidden="true" size={19} /></span>
          <span className="brand-name">krushi<span>rent</span></span>
        </Link>
        <div className="dashboard-user">
          <span>{user.first_name || user.email}</span>
          <span className="role-tag">{user.role}</span>
          <button className="button button-outline" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main className="dashboard-main">
        <div className="dashboard-heading">
          <div>
            <span className="eyebrow"><span className="eyebrow-dot" />{user.role} workspace</span>
            <h1>Good to see you, <em>{user.first_name || "there"}.</em></h1>
          </div>
          <Link className="button button-outline" href="/dashboard/profile">Profile settings <ArrowRight aria-hidden="true" size={15} /></Link>
        </div>
        {children}
      </main>
    </div>
  );
}

function CountCard({ label, value }: { label: string; value: string | number }) {
  return <div className="dashboard-stat"><span>{label}</span><strong>{value}</strong></div>;
}

function BookingCard({
  booking,
  role,
  onChange,
  onError,
}: {
  booking: Booking;
  role: AuthUser["role"];
  onChange: () => void;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  async function transition(status: string) {
    setBusy(true);
    onError("");
    try {
      await api.post(`/bookings/${booking.id}/transition/`, { status });
      onChange();
    } catch (error) {
      onError(showApiError(error));
    } finally {
      setBusy(false);
    }
  }

  async function leaveReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post("/reviews/", { booking: booking.id, rating, comment });
      setReviewOpen(false);
      onChange();
    } catch (error) {
      onError(showApiError(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="booking-card">
      <div className="booking-card-main">
        <div>
          <Link className="booking-card-title" href={`/equipment/${booking.equipment.slug}`}>{booking.equipment.title}</Link>
          <p>{booking.equipment.city}, {booking.equipment.state} · {booking.start_date} to {booking.end_date}</p>
          {role === "owner" && <p>Requested by {booking.farmer_email}</p>}
        </div>
        <div className="booking-card-aside">
          <span className={`status-pill status-${booking.status}`}>{statusLabel(booking.status)}</span>
          <strong>₹{Number(booking.total_price).toLocaleString("en-IN")}</strong>
        </div>
      </div>
      <div className="booking-card-actions">
        {role === "owner" && booking.status === "pending" && (
          <>
            <button className="button button-primary" disabled={busy} onClick={() => transition("confirmed")}>Accept request</button>
            <button className="button button-outline" disabled={busy} onClick={() => transition("rejected")}>Decline</button>
          </>
        )}
        {role === "owner" && booking.status === "confirmed" && booking.end_date < new Date().toISOString().slice(0, 10) && (
          <button className="button button-outline" disabled={busy} onClick={() => transition("completed")}>Mark completed</button>
        )}
        {role === "farmer" && ["pending", "confirmed"].includes(booking.status) && (
          <button className="button button-outline" disabled={busy} onClick={() => transition("cancelled")}>Cancel request</button>
        )}
        {role === "farmer" && booking.status === "completed" && (
          <button className="button button-outline" onClick={() => setReviewOpen((open) => !open)}>Leave a review</button>
        )}
        {role === "farmer" && booking.status === "confirmed" && (
          <PaymentButton bookingId={booking.id} onComplete={onChange} onError={onError} />
        )}
      </div>
      {reviewOpen && (
        <form className="review-form" onSubmit={leaveReview}>
          <label>Rating
            <select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}
            </select>
          </label>
          <label>Review
            <textarea maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} />
          </label>
          <button className="button button-primary" disabled={busy}>Submit review</button>
        </form>
      )}
    </article>
  );
}

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string;
      amount: number;
      currency: string;
      name: string;
      description: string;
      order_id: string;
      handler: (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => void;
      modal: { ondismiss: () => void };
    }) => { open: () => void };
  }
}

function PaymentButton({
  bookingId,
  onComplete,
  onError,
}: {
  bookingId: number;
  onComplete: () => void;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function pay() {
    setBusy(true);
    onError("");
    try {
      const { data } = await api.post<{
        key_id: string;
        order_id: string;
        amount: number;
        currency: string;
      }>(`/payments/bookings/${bookingId}/order/`);
      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Razorpay checkout could not be loaded."));
          document.body.appendChild(script);
        });
      }
      if (!window.Razorpay) throw new Error("Razorpay checkout is unavailable.");
      const checkout = new window.Razorpay({
        key: data.key_id,
        amount: data.amount,
        currency: data.currency,
        name: "KrushiRent",
        description: "Equipment rental booking",
        order_id: data.order_id,
        handler: async (response) => {
          try {
            await api.post(`/payments/bookings/${bookingId}/verify/`, response);
            onComplete();
          } catch (error) {
            onError(showApiError(error));
          } finally {
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.open();
    } catch (error) {
      onError(error instanceof Error ? error.message : showApiError(error));
      setBusy(false);
    }
  }

  return <button className="button button-primary" disabled={busy} onClick={pay}>{busy ? "Opening payment..." : "Pay securely"}</button>;
}

function FarmerDashboard({ onError }: { onError: (message: string) => void }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<{ id: number; equipment_title: string; amount: string; status: string; created_at: string }[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [bookingResponse, paymentResponse, notificationResponse] = await Promise.all([
        api.get<Booking[] | Paginated<Booking>>("/bookings/"),
        api.get<{ results: typeof payments }>("/payments/"),
        api.get<{ results: NotificationItem[] }>("/notifications/"),
      ]);
      setBookings(extractResults(bookingResponse.data));
      setPayments(extractResults(paymentResponse.data));
      setNotifications(extractResults(notificationResponse.data));
    } catch (error) {
      onError(showApiError(error));
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function markRead(notificationId: number) {
    try {
      await api.post(`/notifications/${notificationId}/mark_read/`);
      await load();
    } catch (error) {
      onError(showApiError(error));
    }
  }

  return (
    <>
      <div className="dashboard-stats">
        <CountCard label="Your bookings" value={bookings.length} />
        <CountCard label="Awaiting owner" value={bookings.filter((booking) => booking.status === "pending").length} />
        <CountCard label="Payments" value={payments.length} />
      </div>
      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><h2>Your bookings</h2><p>Follow requests and confirmed equipment rentals.</p></div><Link className="button button-outline" href="/equipment">Browse equipment <ArrowRight size={15} /></Link></div>
        {loading ? <p className="dashboard-empty">Loading your bookings…</p> : bookings.length ? bookings.map((booking) => <BookingCard key={booking.id} booking={booking} role="farmer" onChange={load} onError={onError} />) : <div className="dashboard-empty"><p>No bookings yet. Find a machine for your next job.</p><Link className="text-link" href="/equipment">Explore equipment <ArrowRight size={15} /></Link></div>}
      </section>
      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><h2>Notifications</h2><p>Updates about your booking requests.</p></div></div>
        {notifications.length ? notifications.slice(0, 5).map((notification) => (
          <button className="notification-row notification-button" key={notification.id} type="button" onClick={() => markRead(notification.id)}>
            <Bell aria-hidden="true" size={16} />
            <div><strong>{notification.title}</strong><p>{notification.message}</p></div>
            {!notification.is_read && <span className="unread-dot" />}
          </button>
        )) : <p className="dashboard-empty">No notifications yet.</p>}
      </section>
      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><h2>Payment history</h2><p>Payments linked to your confirmed rentals.</p></div></div>
        {payments.length ? payments.map((payment) => (
          <article className="admin-table-row" key={payment.id}>
            <div><strong>{payment.equipment_title}</strong><p>{new Date(payment.created_at).toLocaleDateString("en-IN")}</p></div>
            <strong>₹{Number(payment.amount).toLocaleString("en-IN")}</strong>
            <span className={`status-pill status-${payment.status}`}>{statusLabel(payment.status)}</span>
          </article>
        )) : <p className="dashboard-empty">No payments have been recorded.</p>}
      </section>
    </>
  );
}

function OwnerDashboard({ onError }: { onError: (message: string) => void }) {
  const [equipment, setEquipment] = useState<EquipmentListing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [equipmentResponse, bookingResponse, paymentResponse, notificationResponse] = await Promise.all([
        api.get<EquipmentListing[] | Paginated<EquipmentListing>>("/equipment/mine/"),
        api.get<Booking[] | Paginated<Booking>>("/bookings/"),
        api.get<PaymentRecord[] | Paginated<PaymentRecord>>("/payments/"),
        api.get<Paginated<NotificationItem>>("/notifications/"),
      ]);
      setEquipment(extractResults(equipmentResponse.data));
      setBookings(extractResults(bookingResponse.data));
      setPayments(extractResults(paymentResponse.data));
      setNotifications(extractResults(notificationResponse.data));
    } catch (error) {
      onError(showApiError(error));
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function markRead(notificationId: number) {
    try {
      await api.post(`/notifications/${notificationId}/mark_read/`);
      await load();
    } catch (error) {
      onError(showApiError(error));
    }
  }

  return (
    <>
      <div className="dashboard-stats">
        <CountCard label="Your equipment" value={equipment.length} />
        <CountCard label="Active listings" value={equipment.filter((item) => item.status === "active").length} />
        <CountCard label="Pending requests" value={bookings.filter((item) => item.status === "pending").length} />
        <CountCard label="Earnings received" value={`₹${payments.filter((item) => item.status === "paid").reduce((sum, item) => sum + Number(item.amount), 0).toLocaleString("en-IN")}`} />
      </div>
      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><h2>Manage bookings</h2><p>Respond to farmers and update completed rentals.</p></div></div>
        {bookings.length ? bookings.map((booking) => <BookingCard key={booking.id} booking={booking} role="owner" onChange={load} onError={onError} />) : <p className="dashboard-empty">New booking requests will appear here.</p>}
      </section>
      <section className="dashboard-section">
        <div className="dashboard-section-heading"><div><h2>Notifications</h2><p>Updates about requests and rental activity.</p></div></div>
        {notifications.length ? notifications.slice(0, 5).map((notification) => (
          <button className="notification-row notification-button" key={notification.id} type="button" onClick={() => markRead(notification.id)}>
            <Bell aria-hidden="true" size={16} />
            <div><strong>{notification.title}</strong><p>{notification.message}</p></div>
            {!notification.is_read && <span className="unread-dot" />}
          </button>
        )) : <p className="dashboard-empty">No notifications yet.</p>}
      </section>
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div><h2>Your equipment</h2><p>Listings remain private until reviewed by an administrator.</p></div>
          <Link className="button button-primary" href="/dashboard/equipment/new"><Plus size={16} /> Add equipment</Link>
        </div>
        {loading ? <p className="dashboard-empty">Loading your equipment…</p> : equipment.length ? (
          <div className="owner-equipment-list">
            {equipment.map((item) => (
              <article className="owner-equipment-row" key={item.id}>
                {item.images[0]?.image_url ? <Image alt={item.images[0].alt_text || item.title} height={72} src={item.images[0].image_url} unoptimized width={90} /> : <span className="owner-equipment-placeholder"><Tractor size={24} /></span>}
                <div><strong>{item.title}</strong><p>{item.city}, {item.state} · ₹{Number(item.price_per_day).toLocaleString("en-IN")} / day</p><Link className="text-link" href={`/dashboard/equipment/${item.slug}/availability`}>Manage availability</Link></div>
                <span className={`status-pill status-${item.status}`}>{statusLabel(item.status)}</span>
              </article>
            ))}
          </div>
        ) : <p className="dashboard-empty">You have not listed equipment yet.</p>}
      </section>
    </>
  );
}

function AdminDashboard({ onError }: { onError: (message: string) => void }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [listings, setListings] = useState<EquipmentListing[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [tab, setTab] = useState<"overview" | "users" | "equipment" | "bookings" | "payments" | "categories" | "messages">("overview");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [statsResponse, listingResponse, usersResponse, bookingsResponse, paymentsResponse, categoriesResponse, messagesResponse] = await Promise.all([
        api.get<AdminStats>("/admin/overview/"),
        api.get<Paginated<EquipmentListing>>("/equipment/", { params: { all: "true" } }),
        api.get<Paginated<AdminUser>>("/admin/users/"),
        api.get<Paginated<AdminBooking>>("/admin/bookings/"),
        api.get<Paginated<AdminPayment>>("/admin/payments/"),
        api.get<Paginated<AdminCategory>>("/admin/categories/"),
        api.get<Paginated<AdminContactMessage>>("/admin/contact-messages/"),
      ]);
      setStats(statsResponse.data);
      setListings(listingResponse.data.results.filter((item) => item.status === "pending"));
      setUsers(extractResults(usersResponse.data));
      setBookings(extractResults(bookingsResponse.data));
      setPayments(extractResults(paymentsResponse.data));
      setCategories(extractResults(categoriesResponse.data));
      setMessages(extractResults(messagesResponse.data));
    } catch (error) {
      onError(showApiError(error));
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function moderate(slug: string, action: "approve" | "suspend") {
    try {
      await api.post(`/equipment/${slug}/${action}/`);
      await load();
    } catch (error) {
      onError(showApiError(error));
    }
  }

  async function updateUser(id: number, data: { is_active?: boolean; role?: AdminUser["role"] }) {
    try {
      await api.patch(`/admin/users/${id}/`, data);
      await load();
    } catch (error) {
      onError(showApiError(error));
    }
  }

  async function updateCategory(id: number, data: { is_active: boolean }) {
    try {
      await api.patch(`/admin/categories/${id}/`, data);
      await load();
    } catch (error) {
      onError(showApiError(error));
    }
  }

  async function updateMessage(id: number, statusValue: AdminContactMessage["status"]) {
    try {
      await api.patch(`/admin/contact-messages/${id}/`, { status: statusValue });
      await load();
    } catch (error) {
      onError(showApiError(error));
    }
  }

  return (
    <>
      {stats && <div className="dashboard-stats">
        <CountCard label="Registered users" value={stats.users} />
        <CountCard label="Equipment owners" value={stats.owners} />
        <CountCard label="Active equipment" value={stats.active_equipment} />
        <CountCard label="Pending bookings" value={stats.pending_bookings} />
      </div>}
      <nav className="admin-tabs" aria-label="Admin dashboard sections">
        {([
          ["overview", "Overview"],
          ["users", "Users"],
          ["equipment", "Equipment"],
          ["bookings", "Bookings"],
          ["payments", "Payments"],
          ["categories", "Categories"],
          ["messages", "Messages"],
        ] as const).map(([value, label]) => (
          <button className={tab === value ? "active" : ""} key={value} onClick={() => setTab(value)} type="button">{label}</button>
        ))}
      </nav>

      {loading ? <p className="dashboard-empty">Loading platform data…</p> : (
        <>
          {tab === "overview" && (
            <section className="dashboard-section">
              <div className="dashboard-section-heading"><div><h2>Listings awaiting review</h2><p>Review owner-submitted equipment before it appears publicly.</p></div><a className="button button-outline" href={`${(process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1").replace(/\/api\/v1\/?$/, "")}/admin/`} rel="noreferrer" target="_blank">Full Django admin <ArrowRight size={15} /></a></div>
              {listings.length ? listings.slice(0, 5).map((item) => (
                <article className="owner-equipment-row" key={item.id}>
                  {item.images[0]?.image_url ? <Image alt={item.images[0].alt_text || item.title} height={72} src={item.images[0].image_url} unoptimized width={90} /> : <span className="owner-equipment-placeholder"><Tractor size={24} /></span>}
                  <div><strong>{item.title}</strong><p>{item.city}, {item.state} · ₹{Number(item.price_per_day).toLocaleString("en-IN")} / day</p></div>
                  <button className="button button-primary" onClick={() => moderate(item.slug, "approve")}><Check size={15} /> Approve</button>
                </article>
              )) : <p className="dashboard-empty">No pending equipment listings.</p>}
            </section>
          )}

          {tab === "users" && (
            <section className="dashboard-section">
              <div className="dashboard-section-heading"><div><h2>User management</h2><p>Control account access and marketplace roles.</p></div></div>
              {users.map((user) => (
                <article className="admin-table-row" key={user.id}>
                  <div><strong>{user.first_name || user.last_name ? `${user.first_name} ${user.last_name}`.trim() : user.email}</strong><p>{user.email}</p></div>
                  <select aria-label={`Role for ${user.email}`} value={user.role} onChange={(event) => updateUser(user.id, { role: event.target.value as AdminUser["role"] })}>
                    <option value="farmer">Farmer</option><option value="owner">Owner</option><option value="admin">Admin</option>
                  </select>
                  <button className="button button-outline" onClick={() => updateUser(user.id, { is_active: !user.is_active })}>{user.is_active ? "Suspend" : "Activate"}</button>
                </article>
              ))}
            </section>
          )}

          {tab === "equipment" && (
            <section className="dashboard-section">
              <div className="dashboard-section-heading"><div><h2>Equipment management</h2><p>Approve or suspend every owner-submitted listing.</p></div></div>
              {listings.length ? listings.map((item) => (
                <article className="admin-table-row" key={item.id}>
                  <div><strong>{item.title}</strong><p>{item.city}, {item.state} · {statusLabel(item.status)}</p></div>
                  <button className="button button-primary" onClick={() => moderate(item.slug, "approve")}><Check size={15} /> Approve</button>
                  <button className="button button-outline" onClick={() => moderate(item.slug, "suspend")}>Suspend</button>
                </article>
              )) : <p className="dashboard-empty">No equipment is awaiting approval.</p>}
            </section>
          )}

          {tab === "bookings" && (
            <section className="dashboard-section">
              <div className="dashboard-section-heading"><div><h2>Booking management</h2><p>Monitor rental requests and confirmed activity.</p></div></div>
              {bookings.map((booking) => (
                <article className="admin-table-row" key={booking.id}>
                  <div><strong>{booking.equipment}</strong><p>{booking.farmer} · {booking.start_date} to {booking.end_date}</p></div>
                  <strong>₹{Number(booking.total_price).toLocaleString("en-IN")}</strong>
                  <span className={`status-pill status-${booking.status}`}>{statusLabel(booking.status)}</span>
                </article>
              ))}
            </section>
          )}

          {tab === "payments" && (
            <section className="dashboard-section">
              <div className="dashboard-section-heading"><div><h2>Payment management</h2><p>Review Razorpay transactions and settlement status.</p></div></div>
              {payments.map((payment) => (
                <article className="admin-table-row" key={payment.id}>
                  <div><strong>{payment.equipment}</strong><p>{payment.farmer} · {payment.provider_payment_id || payment.provider_order_id || "No provider reference"}</p></div>
                  <strong>₹{Number(payment.amount).toLocaleString("en-IN")}</strong>
                  <span className={`status-pill status-${payment.status}`}>{statusLabel(payment.status)}</span>
                </article>
              ))}
            </section>
          )}

          {tab === "categories" && (
            <section className="dashboard-section">
              <div className="dashboard-section-heading"><div><h2>Equipment categories</h2><p>Control categories shown across public discovery.</p></div></div>
              {categories.map((category) => (
                <article className="admin-table-row" key={category.id}>
                  <div><strong>{category.name}</strong><p>{category.description || category.slug}</p></div>
                  <button className="button button-outline" onClick={() => updateCategory(category.id, { is_active: !category.is_active })}>{category.is_active ? "Deactivate" : "Activate"}</button>
                </article>
              ))}
            </section>
          )}

          {tab === "messages" && (
            <section className="dashboard-section">
              <div className="dashboard-section-heading"><div><h2>Contact messages</h2><p>Manage support enquiries received through the public website.</p></div></div>
              {messages.map((message) => (
                <article className="admin-message-row" key={message.id}>
                  <div><strong>{message.subject}</strong><p>{message.name} · {message.email}</p><p>{message.message}</p></div>
                  <select aria-label={`Status for ${message.subject}`} value={message.status} onChange={(event) => updateMessage(message.id, event.target.value as AdminContactMessage["status"])}>
                    <option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option>
                  </select>
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}

export function Dashboard() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [error, setError] = useState("");
  const reportError = useCallback((message: string) => setError(message), []);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, router, user]);

  if (loading || !user) {
    return <main className="auth-page"><p className="dashboard-empty">Loading your secure workspace…</p></main>;
  }
  return (
    <DashboardShell user={user}>
      {error && <p className="form-alert" role="alert"><CircleAlert size={16} />{error}</p>}
      {user.role === "farmer" && <FarmerDashboard onError={reportError} />}
      {user.role === "owner" && <OwnerDashboard onError={reportError} />}
      {user.role === "admin" && <AdminDashboard onError={reportError} />}
    </DashboardShell>
  );
}

export function OwnerEquipmentForm() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get<{ results: { id: number; name: string }[] }>("/equipment/categories/")
      .then(({ data }) => setCategories(data.results))
      .catch(() => setError("Equipment categories could not be loaded."));
  }, []);

  useEffect(() => {
    if (!loading && user && user.role !== "owner") router.replace("/dashboard");
  }, [loading, router, user]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const photos = data.getAll("uploads").filter((file): file is File => file instanceof File && file.size > 0);
    if (!photos.length) {
      setError("Upload at least one real photo of the equipment.");
      return;
    }
    if (photos.length > 8) {
      setError("Upload no more than 8 photos.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.post("/equipment/", data, { headers: { "Content-Type": "multipart/form-data" } });
      router.push("/dashboard");
    } catch (requestError) {
      setError(showApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (loading || !user || user.role !== "owner") return <main className="auth-page"><p className="dashboard-empty">Checking account access…</p></main>;
  return (
    <DashboardShell user={user}>
      <section className="dashboard-section listing-form-section">
        <Link className="text-link" href="/dashboard">← Back to dashboard</Link>
        <h2>List your equipment</h2>
        <p>Use your actual machine details and photos. The listing stays private until approved.</p>
        <form className="auth-form listing-form" onSubmit={submit}>
          <label>Equipment name<input name="title" maxLength={160} required /></label>
          <label>Category<select name="category_id" required defaultValue=""><option disabled value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <div className="form-two-columns">
            <label>Brand<input name="brand" maxLength={100} /></label>
            <label>Model<input name="model_name" maxLength={100} /></label>
          </div>
          <label>Description<textarea name="description" maxLength={4000} required rows={5} /></label>
          <div className="form-two-columns">
            <label>Price per day (₹)<input min="1" name="price_per_day" required type="number" step="0.01" /></label>
            <label>Year<input min="1950" max={new Date().getFullYear() + 1} name="year" type="number" /></label>
          </div>
          <div className="form-two-columns">
            <label>City<input name="city" maxLength={100} required /></label>
            <label>State<input name="state" maxLength={100} required /></label>
          </div>
          <label>Full address (not shown publicly)<input name="address" maxLength={250} /></label>
          <label>Equipment photos (up to 8, max 8 MB each)<input accept="image/jpeg,image/png,image/webp" multiple name="uploads" required type="file" /></label>
          {error && <p className="form-alert" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? "Submitting listing..." : "Submit for review"}</button>
        </form>
      </section>
    </DashboardShell>
  );
}

export function ProfileSettings() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, router, user]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setMessage("");
    try {
      await api.patch("/auth/me/", {
        first_name: form.get("first_name"),
        last_name: form.get("last_name"),
        profile: {
          phone: form.get("phone"),
          city: form.get("city"),
          state: form.get("state"),
          bio: form.get("bio"),
        },
      });
      await refreshUser();
      setMessage("Profile saved.");
    } catch (requestError) {
      setError(showApiError(requestError));
    }
  }

  if (loading || !user) return <main className="auth-page"><p className="dashboard-empty">Loading profile…</p></main>;
  return (
    <DashboardShell user={user}>
      <section className="dashboard-section listing-form-section">
        <h2>Profile settings</h2>
        <p>Update your contact and account details.</p>
        <form className="auth-form listing-form" onSubmit={submit}>
          <label>Email (cannot be changed)<input disabled value={user.email} /></label>
          <div className="form-two-columns">
            <label>First name<input name="first_name" defaultValue={user.first_name} required /></label>
            <label>Last name<input name="last_name" defaultValue={user.last_name} required /></label>
          </div>
          <label>Phone<input name="phone" defaultValue={user.profile.phone} maxLength={20} /></label>
          <div className="form-two-columns">
            <label>City<input name="city" defaultValue={user.profile.city} /></label>
            <label>State<input name="state" defaultValue={user.profile.state} /></label>
          </div>
          <label>About you<textarea name="bio" defaultValue={user.profile.bio} maxLength={500} rows={4} /></label>
          {message && <p className="form-success" role="status">{message}</p>}
          {error && <p className="form-alert" role="alert">{error}</p>}
          <button className="button button-primary auth-submit">Save profile</button>
        </form>
      </section>
    </DashboardShell>
  );
}

export function EquipmentAvailabilityManager({ slug }: { slug: string }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [periods, setPeriods] = useState<{ id: number; start_date: string; end_date: string; note: string }[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<typeof periods>(`/equipment/${slug}/availability/`);
      setPeriods(data);
    } catch (requestError) {
      setError(showApiError(requestError));
    }
  }, [slug]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  useEffect(() => {
    if (!loading && user && user.role !== "owner") router.replace("/dashboard");
  }, [loading, router, user]);

  async function addPeriod(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    setError("");
    try {
      await api.post(`/equipment/${slug}/availability/`, {
        start_date: form.get("start_date"),
        end_date: form.get("end_date"),
        note: form.get("note"),
      });
      formElement.reset();
      await load();
    } catch (requestError) {
      setError(showApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function removePeriod(id: number) {
    setBusy(true);
    setError("");
    try {
      await api.delete(`/equipment/${slug}/availability/${id}/`);
      await load();
    } catch (requestError) {
      setError(showApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  if (loading || !user || user.role !== "owner") {
    return <main className="auth-page"><p className="dashboard-empty">Checking account access…</p></main>;
  }

  return (
    <DashboardShell user={user}>
      <section className="dashboard-section listing-form-section">
        <Link className="text-link" href="/dashboard">← Back to dashboard</Link>
        <h2>Manage unavailable dates</h2>
        <p>Block dates when your machine is already in use or being maintained. Existing booking requests cannot overlap.</p>
        {error && <p className="form-alert" role="alert">{error}</p>}
        <form className="availability-form" onSubmit={addPeriod}>
          <label>From<input name="start_date" min={new Date().toISOString().slice(0, 10)} required type="date" /></label>
          <label>To<input name="end_date" min={new Date().toISOString().slice(0, 10)} required type="date" /></label>
          <label>Note<input maxLength={180} name="note" placeholder="Optional, private note" /></label>
          <button className="button button-primary" disabled={busy}>Block dates</button>
        </form>
        <div className="availability-periods">
          {periods.length ? periods.map((period) => (
            <div className="availability-row" key={period.id}>
              <span>{period.start_date} — {period.end_date}</span>
              <span>{period.note || "Unavailable"}</span>
              <button className="button button-outline" disabled={busy} onClick={() => removePeriod(period.id)}>Remove</button>
            </div>
          )) : <p className="dashboard-empty">No unavailable dates have been added.</p>}
        </div>
      </section>
    </DashboardShell>
  );
}
