import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Combine,
  Droplets,
  MapPin,
  ShieldCheck,
  Shovel,
  Sprout,
  Tractor,
  Wheat,
} from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { equipmentCategories } from "@/lib/equipment-categories";

const categoryIcons = {
  tractor: Tractor,
  harvester: Combine,
  soil: Shovel,
  seed: Sprout,
  sprayer: Droplets,
  tools: Wheat,
};

const steps = [
  {
    number: "01",
    title: "Choose what the field needs",
    description:
      "Explore equipment by type and find the right machine for the work ahead.",
  },
  {
    number: "02",
    title: "Find a local owner",
    description:
      "Compare equipment details, availability and rental terms before you request.",
  },
  {
    number: "03",
    title: "Plan your season",
    description:
      "Coordinate dates with the owner and get the equipment to your farm.",
  },
];

export default function HomePage() {
  return (
    <div className="page-shell">
      <SiteHeader />

      <main>
        <section aria-labelledby="hero-title" className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              A marketplace rooted in India
            </span>
            <h1 id="hero-title">
              Good farming starts with the <em>right tools.</em>
            </h1>
            <p className="hero-description">
              Find tractors, harvesters and farm equipment for rent from local
              owners. Get the machine you need, only for the season you need it.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#categories">
                Explore equipment <ArrowRight aria-hidden="true" size={16} />
              </a>
              <a className="button button-outline" href="#how-it-works">
                How it works
              </a>
            </div>
            <div className="hero-notes">
              <span>
                <MapPin aria-hidden="true" size={14} /> Made for local farming
              </span>
              <span>
                <ShieldCheck aria-hidden="true" size={14} /> Clear rental details
              </span>
            </div>
          </div>
          <figure className="hero-visual">
            <div className="hero-image-frame">
              <Image
                alt="A farmer plowing a field with a tractor in the green countryside of Ooty, India"
                className="hero-image"
                src="/images/hero-farmer-green-field.jpg"
                fill
                priority
                sizes="(max-width: 760px) 100vw, (max-width: 1050px) 50vw, 560px"
              />
            </div>
            <figcaption className="photo-credit">
              <a
                href="https://www.pexels.com/photo/farmer-on-tractor-on-field-26730197/"
                rel="noreferrer"
                target="_blank"
              >
                Farmer working in Ooty, India · Photo by Binny Thomas
                <ArrowUpRight aria-hidden="true" size={13} />
              </a>
            </figcaption>
          </figure>
        </section>

        <section aria-label="Marketplace values" className="trust-strip">
          <div className="trust-inner">
            <div className="trust-item">
              <span className="trust-icon">
                <Tractor aria-hidden="true" size={18} />
              </span>
              <div>
                <strong>Equipment close to home</strong>
                <p>Discover machinery from local owners</p>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">
                <BadgeCheck aria-hidden="true" size={18} />
              </span>
              <div>
                <strong>Details you can understand</strong>
                <p>Know what you are renting before you request</p>
              </div>
            </div>
            <div className="trust-item">
              <span className="trust-icon">
                <Wheat aria-hidden="true" size={18} />
              </span>
              <div>
                <strong>Built around the season</strong>
                <p>Find the right tool for the job ahead</p>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="categories-title"
          className="categories-section section-wrap"
          id="categories"
        >
          <div className="section-heading">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              The equipment marketplace
            </span>
            <h2 id="categories-title">
              The right machine for <em>the next job.</em>
            </h2>
            <p>
              From preparing the soil to bringing in the harvest, start with the
              equipment your farm needs.
            </p>
          </div>
          <div className="category-grid">
            {equipmentCategories.map((category) => {
              const Icon = categoryIcons[category.icon];
              return (
                <Link
                  aria-label={`Explore ${category.name.toLowerCase()} equipment`}
                  className="category-card"
                  href={`/equipment/categories/${category.slug}`}
                  key={category.slug}
                >
                  <span className="category-icon">
                    <Icon aria-hidden="true" size={21} strokeWidth={1.7} />
                  </span>
                  <span className="category-label">
                    {category.name} <ChevronRight aria-hidden="true" size={15} />
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="category-footnote">
            Equipment appears only after an owner submits real details and an
            administrator approves the listing.
          </p>
        </section>

        <section
          aria-labelledby="owner-story-title"
          className="story-section"
          id="for-owners"
        >
          <div className="story-grid section-wrap">
            <figure className="story-photo-wrap">
              <div className="story-photo">
                <Image
                  alt="Two Indian women farmers working beside a blue tractor"
                  src="/images/women-farmers-blue-tractor.jpg"
                  fill
                  sizes="(max-width: 760px) 92vw, 560px"
                />
              </div>
              <figcaption className="story-photo-credit">
                <a
                  href="https://www.pexels.com/photo/farmers-in-india-20445171/"
                  rel="noreferrer"
                  target="_blank"
                >
                  Indian farmers · Photo by EqualStock
                  <ArrowUpRight aria-hidden="true" size={13} />
                </a>
              </figcaption>
            </figure>
            <div className="story-copy">
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                A better way to share
              </span>
              <h2 id="owner-story-title">
                Your equipment can help another farm <em>move forward.</em>
              </h2>
              <p>
                Put idle machinery to work between your own jobs. Connect with
                farmers nearby and manage rental requests from your dashboard.
              </p>
              <ul className="story-points">
                <li>
                  <Check aria-hidden="true" size={16} /> Present your equipment
                  clearly
                </li>
                <li>
                  <Check aria-hidden="true" size={16} /> Coordinate requests and
                  availability
                </li>
                <li>
                  <Check aria-hidden="true" size={16} /> Keep ownership in your
                  hands
                </li>
              </ul>
              <a className="button button-outline" href="#how-it-works">
                See how sharing works <ArrowRight aria-hidden="true" size={15} />
              </a>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="steps-title"
          className="steps-section"
          id="how-it-works"
        >
          <div className="steps-inner">
            <div className="section-heading">
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Simple by design
              </span>
              <h2 id="steps-title">
                From search to soil, <em>with less friction.</em>
              </h2>
              <p>
                A clearer way for farmers and equipment owners to find each
                other and plan the work.
              </p>
            </div>
            <div className="steps-grid">
              {steps.map((step) => (
                <article className="step-card" key={step.number}>
                  <span className="step-number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="owner-cta-title"
          className="owner-cta section-wrap"
        >
          <div className="owner-cta-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              For equipment owners
            </span>
            <h2 id="owner-cta-title">Put your machinery to work.</h2>
            <p>
              Share what you own with farmers who need it. Add real photos,
              manage availability and respond to booking requests.
            </p>
          </div>
          <Link className="button button-light owner-cta-action" href="/register">
            Become an equipment owner <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
