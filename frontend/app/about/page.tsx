import { BadgeCheck, Handshake, Sprout } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About Us",
  description:
    "Learn about KrushiRent's goal: making agricultural equipment access simpler for farmers and equipment owners across India.",
  path: "/about",
});

const principles = [
  {
    icon: Sprout,
    title: "Built around farm work",
    description:
      "Equipment discovery should fit the crops, seasons and practical needs of Indian farms.",
  },
  {
    icon: Handshake,
    title: "Local owners matter",
    description:
      "The marketplace is designed to help equipment owners connect with farmers in their area.",
  },
  {
    icon: BadgeCheck,
    title: "Clear information first",
    description:
      "Listings should make equipment details, availability and rental terms easy to understand.",
  },
];

export default function AboutPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="public-main">
        <div className="section-wrap">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "About KrushiRent" },
            ]}
          />
        </div>
        <section className="public-hero section-wrap">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            About KrushiRent
          </span>
          <h1 className="public-title">
            Better access to equipment. <em>Stronger farm communities.</em>
          </h1>
          <p className="public-intro">
            KrushiRent connects farmers who need machinery with local owners
            who can make it available. Farmers can request rentals and owners
            manage listings, bookings and availability.
          </p>
        </section>
        <section
          aria-labelledby="about-principles-title"
          className="public-section section-wrap"
        >
          <div className="section-heading public-section-heading">
            <h2 id="about-principles-title">
              What guides <em>the work</em>
            </h2>
            <p>
              A practical marketplace should work for both sides of every
              equipment rental.
            </p>
          </div>
          <div className="principle-grid">
            {principles.map(({ description, icon: Icon, title }) => (
              <article className="principle-card" key={title}>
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
            <h2>Equipment access, made more local.</h2>
            <p>
              Approved real listings, role-based dashboards, booking requests,
              owner responses and profile tools are available through the
              marketplace.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
