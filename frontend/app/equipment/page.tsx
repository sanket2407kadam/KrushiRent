import Link from "next/link";
import {
  ArrowRight,
  Combine,
  Droplets,
  Sprout,
  Tractor,
  Wheat,
  Shovel,
} from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EquipmentMarketplace } from "@/components/equipment-marketplace";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { equipmentCategories } from "@/lib/equipment-categories";
import { createPageMetadata } from "@/lib/seo";

const categoryIcons = {
  tractor: Tractor,
  harvester: Combine,
  soil: Shovel,
  seed: Sprout,
  sprayer: Droplets,
  tools: Wheat,
};

export const metadata = createPageMetadata({
  title: "Explore Agricultural Equipment",
  description:
    "Explore tractors, harvesters, rotavators, seed drills and more. Find agricultural equipment categories for farms across India with KrushiRent.",
  path: "/equipment",
});

export default function EquipmentPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="public-main">
        <div className="section-wrap">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Explore equipment" },
            ]}
          />
        </div>

        <section className="public-hero section-wrap">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Explore equipment
          </span>
          <h1 className="public-title">
            The right equipment for <em>the work ahead.</em>
          </h1>
          <p className="public-intro">
            Find real, owner-published equipment for every stage of the season.
            Search by machine, category, location and daily budget.
          </p>
        </section>

        <section
          aria-labelledby="equipment-categories-title"
          className="public-section section-wrap"
        >
          <div className="section-heading public-section-heading">
            <h2 id="equipment-categories-title">
              Browse by <em>category</em>
            </h2>
            <p>
              Listings are created by equipment owners and reviewed before they
              become visible. No demo inventory or made-up prices.
            </p>
          </div>
          <div className="category-grid">
            {equipmentCategories.map((category) => {
              const Icon = categoryIcons[category.icon];
              return (
                <Link
                  aria-label={`Explore ${category.name.toLowerCase()}`}
                  className="category-card"
                  href={`/equipment/categories/${category.slug}`}
                  key={category.slug}
                >
                  <span className="category-icon">
                    <Icon aria-hidden="true" size={21} strokeWidth={1.7} />
                  </span>
                  <span className="category-label">
                    {category.name} <ArrowRight aria-hidden="true" size={15} />
                  </span>
                  <span className="category-summary">
                    {category.summary}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="public-section section-wrap">
          <div className="section-heading public-section-heading">
            <h2>Equipment near <em>your farm.</em></h2>
            <p>Filter live, approved listings by category, city and daily price.</p>
          </div>
          <EquipmentMarketplace />
        </section>

        <section className="public-notice section-wrap">
          <div>
            <h2>Real listings, when owners are ready.</h2>
            <p>
              Have equipment to rent? Create an owner account and publish a
              listing with your own photos and rental price.
            </p>
          </div>
          <Link className="button button-outline" href="/register">
            List your equipment <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
