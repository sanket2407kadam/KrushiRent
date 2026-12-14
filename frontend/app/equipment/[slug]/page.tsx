import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, Star } from "lucide-react";
import { notFound } from "next/navigation";
import { BookingRequestForm } from "@/components/booking-request-form";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type Listing = {
  title: string;
  slug: string;
  description: string;
  brand: string;
  model_name: string;
  year: number | null;
  price_per_day: string;
  city: string;
  state: string;
  category: { name: string };
  owner_name: string;
  images: { image_url: string | null; alt_text: string }[];
  average_rating: number | null;
  review_count: number;
};

type PageProps = { params: Promise<{ slug: string }> };
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";
export const dynamic = "force-dynamic";

async function getListing(slug: string): Promise<Listing | null> {
  const response = await fetch(`${apiBase}/equipment/${encodeURIComponent(slug)}/`, {
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Equipment API returned ${response.status}.`);
  return response.json() as Promise<Listing>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListing(slug);
  if (!listing) {
    return {
      title: "Equipment listing not found",
      robots: { index: false, follow: false },
    };
  }
  const title = `${listing.title} for rent in ${listing.city}`;
  return {
    title: `${title} | KrushiRent`,
    description: `${listing.title} for rent in ${listing.city}, ${listing.state}. View verified owner details, real photos and daily pricing on KrushiRent.`,
    alternates: { canonical: `/equipment/${listing.slug}` },
    openGraph: {
      title,
      description: listing.description.slice(0, 180),
      images: listing.images.flatMap((image) => image.image_url ? [image.image_url] : []),
      type: "article",
    },
  };
}

export default async function EquipmentDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const listing = await getListing(slug);
  if (!listing) notFound();
  const photos = listing.images.filter((image) => image.image_url);

  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="public-main">
        <div className="section-wrap">
          <Breadcrumbs items={[
            { label: "Home", href: "/" },
            { label: "Equipment", href: "/equipment" },
            { label: listing.title },
          ]} />
        </div>
        <section className="listing-detail section-wrap">
          <div className="listing-detail-main">
            <div className="listing-photo-grid">
              {photos.map((photo, index) => (
                <div className={`listing-photo listing-photo-${index}`} key={photo.image_url}>
                  <Image
                    alt={photo.alt_text || `${listing.title} photo ${index + 1}`}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 760px) 100vw, 65vw"
                    src={photo.image_url!}
                    unoptimized
                  />
                </div>
              ))}
            </div>
            <span className="eyebrow"><span className="eyebrow-dot" />{listing.category.name}</span>
            <h1 className="listing-title">{listing.title}</h1>
            <p className="listing-location"><MapPin aria-hidden="true" size={16} />{listing.city}, {listing.state}</p>
            {listing.average_rating && (
              <p className="listing-rating"><Star aria-hidden="true" size={16} fill="currentColor" /> {listing.average_rating} · {listing.review_count} reviews</p>
            )}
            <div className="listing-description">
              <h2>About this equipment</h2>
              <p>{listing.description}</p>
            </div>
            {(listing.brand || listing.model_name || listing.year) && (
              <dl className="listing-specs">
                {listing.brand && <div><dt>Brand</dt><dd>{listing.brand}</dd></div>}
                {listing.model_name && <div><dt>Model</dt><dd>{listing.model_name}</dd></div>}
                {listing.year && <div><dt>Year</dt><dd>{listing.year}</dd></div>}
              </dl>
            )}
            <div className="listing-owner">
              <span className="owner-avatar">{listing.owner_name.slice(0, 1).toUpperCase()}</span>
              <div><strong>Listed by {listing.owner_name}</strong><span>Equipment owner</span></div>
            </div>
            <Link className="text-link" href="/equipment"><ArrowLeft aria-hidden="true" size={15} /> Back to equipment</Link>
          </div>
          <aside className="listing-booking">
            <BookingRequestForm equipmentSlug={listing.slug} dailyRate={listing.price_per_day} />
          </aside>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
