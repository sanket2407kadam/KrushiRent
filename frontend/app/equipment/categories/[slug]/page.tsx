import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EquipmentMarketplace } from "@/components/equipment-marketplace";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  equipmentCategories,
  getEquipmentCategory,
} from "@/lib/equipment-categories";
import { createPageMetadata } from "@/lib/seo";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return equipmentCategories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getEquipmentCategory(slug);
  if (!category) {
    return createPageMetadata({
      title: "Equipment category not found",
      description: "This equipment category could not be found.",
      path: `/equipment/categories/${slug}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: category.title,
    description: category.description,
    path: `/equipment/categories/${category.slug}`,
  });
}

export default async function EquipmentCategoryPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;
  const category = getEquipmentCategory(slug);
  if (!category) notFound();

  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="public-main">
        <div className="section-wrap">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Explore equipment", href: "/equipment" },
              { label: category.name },
            ]}
          />
        </div>

        <section className="public-hero section-wrap">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            Equipment category
          </span>
          <h1 className="public-title">
            {category.title.replace(" in India", "")} <em>for your farm.</em>
          </h1>
          <p className="public-intro">{category.description}</p>
        </section>

        <section className="public-section section-wrap">
          <EquipmentMarketplace initialCategory={category.slug} />
        </section>

        <div className="category-next section-wrap">
          <p>Looking for another kind of farm equipment?</p>
          <Link className="button button-outline" href="/equipment">
            Browse categories <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
