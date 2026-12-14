"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Search, Tractor } from "lucide-react";
import { useEffect, useState } from "react";
import { equipmentCategories } from "@/lib/equipment-categories";
import { api } from "@/lib/api";

type EquipmentListing = {
  id: number;
  title: string;
  slug: string;
  description: string;
  price_per_day: string;
  city: string;
  state: string;
  category: { name: string; slug: string };
  images: { image_url: string | null; alt_text: string }[];
  average_rating: number | null;
  review_count: number;
};

type EquipmentResponse = {
  results: EquipmentListing[];
};

export function EquipmentMarketplace({
  initialCategory = "",
  initialCity = "",
}: {
  initialCategory?: string;
  initialCity?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState(initialCity);
  const [maxPrice, setMaxPrice] = useState("");
  const [items, setItems] = useState<EquipmentListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      api
        .get<EquipmentResponse>("/equipment/", {
          params: {
            ...(category ? { category } : {}),
            ...(search.trim() ? { search: search.trim() } : {}),
            ...(city.trim() ? { city: city.trim() } : {}),
            ...(maxPrice ? { max_price: maxPrice } : {}),
          },
        })
        .then(({ data }) => {
          if (active) setItems(data.results);
        })
        .catch(() => {
          if (active) setError("Equipment could not be loaded. Please try again.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [category, search, city, maxPrice]);

  return (
    <div className="marketplace">
      <form className="marketplace-filters" onSubmit={(event) => event.preventDefault()}>
        <label className="market-search">
          <Search aria-hidden="true" size={17} />
          <span className="sr-only">Search equipment</span>
          <input
            placeholder="Search tractors, harvesters..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {equipmentCategories.map((item) => (
              <option key={item.slug} value={item.slug}>{item.name}</option>
            ))}
          </select>
        </label>
        <label className="market-location">
          <MapPin aria-hidden="true" size={16} />
          <span className="sr-only">City</span>
          <input
            placeholder="City"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />
        </label>
        <label className="market-price">
          <span className="sr-only">Maximum daily price</span>
          <input
            min="1"
            placeholder="Max ₹ / day"
            type="number"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
          />
        </label>
      </form>

      {loading && <p className="marketplace-state" role="status">Finding available equipment…</p>}
      {error && <p className="form-alert marketplace-state" role="alert">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <div className="marketplace-empty">
          <span className="listings-empty-icon"><Tractor aria-hidden="true" size={24} /></span>
          <h2>No verified listings match yet</h2>
          <p>Try another location or category, or create an owner account to add a real machine.</p>
          <Link className="button button-outline" href="/register">List equipment <ArrowRight aria-hidden="true" size={15} /></Link>
        </div>
      )}
      {!loading && items.length > 0 && (
        <div className="equipment-grid">
          {items.map((item) => {
            const image = item.images.find((entry) => entry.image_url);
            return (
              <Link className="equipment-card" href={`/equipment/${item.slug}`} key={item.id}>
                <div className="equipment-card-image">
                  {image?.image_url ? (
                    <Image
                      alt={image.alt_text || item.title}
                      fill
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                      src={image.image_url}
                      unoptimized
                    />
                  ) : <Tractor aria-hidden="true" size={30} />}
                  <span>{item.category.name}</span>
                </div>
                <div className="equipment-card-copy">
                  <div className="equipment-card-title">
                    <h2>{item.title}</h2>
                    <ArrowRight aria-hidden="true" size={16} />
                  </div>
                  <p className="equipment-card-location"><MapPin aria-hidden="true" size={14} />{item.city}, {item.state}</p>
                  <div className="equipment-card-price">
                    <strong>₹{Number(item.price_per_day).toLocaleString("en-IN")}</strong>
                    <span>/ day</span>
                    {item.average_rating && <span className="equipment-rating">★ {item.average_rating} ({item.review_count})</span>}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
