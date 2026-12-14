import { CalendarDays, Search, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "How Agricultural Equipment Rental Works",
  description:
    "See how KrushiRent is designed to help farmers discover equipment, coordinate with local owners and plan rental dates.",
  path: "/how-it-works",
});

const steps = [
  {
    icon: Search,
    number: "01",
    title: "Explore equipment",
    description:
      "Browse live, owner-submitted equipment and filter by machine type, location and daily price.",
  },
  {
    icon: ShieldCheck,
    number: "02",
    title: "Review the details",
    description:
      "Review real photos, equipment details and owner-provided rental terms before choosing dates.",
  },
  {
    icon: CalendarDays,
    number: "03",
    title: "Coordinate the rental",
    description:
      "Send a booking request, wait for the owner to confirm, then pay securely when online payments are configured.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="public-main">
        <div className="section-wrap">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "How it works" },
            ]}
          />
        </div>
        <section className="public-hero section-wrap">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            How it works
          </span>
          <h1 className="public-title">
            A clearer path from <em>equipment to field.</em>
          </h1>
          <p className="public-intro">
            KrushiRent is designed to make finding and renting farm equipment
            straightforward for farmers and equipment owners.
          </p>
        </section>
        <section
          aria-labelledby="rental-steps-title"
          className="public-section section-wrap"
        >
          <div className="section-heading public-section-heading">
            <h2 id="rental-steps-title">
              Three steps, <em>one shared goal</em>
            </h2>
            <p>
              Search, request and manage rentals directly through your account.
            </p>
          </div>
          <div className="principle-grid">
            {steps.map(({ description, icon: Icon, number, title }) => (
              <article className="principle-card process-card" key={number}>
                <span className="step-number">{number}</span>
                <span className="category-icon">
                  <Icon aria-hidden="true" size={21} strokeWidth={1.7} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="public-notice section-wrap">
          <div>
            <h2>Ready to find the right machine?</h2>
            <p>
              Browse approved listings or create an account to request equipment
              and follow owner responses from your dashboard.
            </p>
          </div>
          <Link className="button button-outline" href="/equipment">Browse equipment</Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
