import { MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EquipmentMarketplace } from "@/components/equipment-marketplace";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { createPageMetadata } from "@/lib/seo";

type LocationPageProps = {
  params: Promise<{ location: string }>;
};

function formatLocation(slug: string) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function isValidLocationSlug(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export async function generateMetadata({ params }: LocationPageProps) {
  const { location } = await params;
  if (!isValidLocationSlug(location)) {
    return createPageMetadata({
      title: "Equipment near you",
      description: "Find agricultural equipment in your area with KrushiRent.",
      path: `/equipment/location/${location}`,
      noIndex: true,
    });
  }

  const name = formatLocation(location);
  return createPageMetadata({
    title: `Farm Equipment Rental in ${name}`,
    description: `Explore approved agricultural equipment rental listings in ${name}. Search real owner-published machinery by type and price on KrushiRent.`,
    path: `/equipment/location/${location}`,
    noIndex: true,
  });
}

export default async function EquipmentLocationPage({
  params,
}: LocationPageProps) {
  const { location } = await params;
  if (!isValidLocationSlug(location)) notFound();

  const name = formatLocation(location);
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="public-main">
        <div className="section-wrap">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Explore equipment", href: "/equipment" },
              { label: name },
            ]}
          />
        </div>
        <section className="public-hero section-wrap">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Local equipment discovery
          </span>
          <h1 className="public-title">
            Farm equipment rental in <em>{name}.</em>
          </h1>
          <p className="public-intro">
            Browse approved equipment from owners in {name}. Listings show real
            owner photos, location details and daily rental prices.
          </p>
        </section>
        <section className="contact-notice section-wrap">
          <span className="listings-empty-icon">
            <MapPin aria-hidden="true" size={22} />
          </span>
          <div>
            <h2>Equipment listings near {name}</h2>
            <p>
              Only administrator-approved listings appear in search. This
              location page remains out of search results until local inventory
              is verified.
            </p>
          </div>
        </section>
        <section className="public-section section-wrap">
          <EquipmentMarketplace initialCity={name} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
