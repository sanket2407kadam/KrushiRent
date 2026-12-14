import type { Metadata } from "next";
import { OwnerEquipmentForm } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Add equipment",
  robots: { index: false, follow: false },
};

export default function NewEquipmentPage() {
  return <OwnerEquipmentForm />;
}
