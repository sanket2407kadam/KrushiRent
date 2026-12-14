import type { Metadata } from "next";
import { EquipmentAvailabilityManager } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Manage equipment availability",
  robots: { index: false, follow: false },
};

export default async function EquipmentAvailabilityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <EquipmentAvailabilityManager slug={slug} />;
}
