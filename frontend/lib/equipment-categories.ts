export type EquipmentCategory = {
  slug: string;
  name: string;
  title: string;
  description: string;
  summary: string;
  icon: "tractor" | "harvester" | "soil" | "seed" | "sprayer" | "tools";
};

export const equipmentCategories: EquipmentCategory[] = [
  {
    slug: "tractors",
    name: "Tractors",
    title: "Tractor Rental in India",
    description:
      "Explore approved tractor rental listings for land preparation, hauling and everyday farm work. Compare real owner photos, locations and daily rates across India.",
    summary: "For land preparation, hauling and all-season farm work.",
    icon: "tractor",
  },
  {
    slug: "harvesters",
    name: "Harvesters",
    title: "Harvester Rental in India",
    description:
      "Find approved harvester rental listings for your crop and season. Compare owner-submitted equipment and daily rates from local agricultural businesses.",
    summary: "Plan harvest work with equipment suited to your crop.",
    icon: "harvester",
  },
  {
    slug: "soil-preparation",
    name: "Soil preparation",
    title: "Soil Preparation Equipment Rental",
    description:
      "Explore approved rotavators, cultivators and ploughs for preparing farmland. Find local agricultural machinery with real photos and clear daily rates.",
    summary: "Rotavators, cultivators and ploughs for preparing fields.",
    icon: "soil",
  },
  {
    slug: "seed-drills",
    name: "Seed drills",
    title: "Seed Drill Rental in India",
    description:
      "Find approved seed drill rental listings for farm sowing. Compare real owner-provided equipment details and prices across India.",
    summary: "Support accurate sowing with the right equipment.",
    icon: "seed",
  },
  {
    slug: "sprayers",
    name: "Sprayers",
    title: "Agricultural Sprayer Rental",
    description:
      "Explore approved agricultural sprayer rental listings for farm operations, with verified local equipment details and daily prices.",
    summary: "Find spraying equipment for your field operations.",
    icon: "sprayer",
  },
  {
    slug: "other-equipment",
    name: "Other equipment",
    title: "Agricultural Equipment Rental in India",
    description:
      "Explore approved agricultural equipment rental listings for farms in India, with genuine owner-submitted photos, locations and daily rates.",
    summary: "Discover more machinery for the work your farm needs.",
    icon: "tools",
  },
];

export function getEquipmentCategory(slug: string) {
  return equipmentCategories.find((category) => category.slug === slug);
}
