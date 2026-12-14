import type { Metadata } from "next";
import { ProfileSettings } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Profile settings",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return <ProfileSettings />;
}
