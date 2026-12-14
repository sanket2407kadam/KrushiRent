import { Mail } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactForm } from "@/components/contact-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact Us",
  description:
    "Contact the KrushiRent support team about agricultural equipment listings, rental bookings or your account.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="public-main">
        <div className="section-wrap">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Contact" },
            ]}
          />
        </div>
        <section className="public-hero section-wrap">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Contact
          </span>
          <h1 className="public-title">
            How can we <em>help you?</em>
          </h1>
          <p className="public-intro">
            Send a message to the KrushiRent support team. Your message is saved
            securely for an administrator to review.
          </p>
        </section>
        <section className="contact-notice section-wrap">
          <span className="listings-empty-icon">
            <Mail aria-hidden="true" size={22} />
          </span>
          <div>
            <h2>Contact KrushiRent support</h2>
            <p>
              Share a question about equipment, bookings or your account.
              Personal details are visible only to platform administrators.
            </p>
          </div>
        </section>
        <section className="section-wrap contact-form-wrap">
          <ContactForm />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
