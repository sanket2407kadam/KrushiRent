import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/manrope";
import "@fontsource-variable/playfair-display";
import "./globals.css";
import { siteUrl } from "@/lib/seo";
import { AuthProvider } from "@/components/auth-provider";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "KrushiRent | Agricultural Equipment Rental",
    template: "%s | KrushiRent",
  },
  description:
    "Find tractors, harvesters and farm equipment for rent from local owners across India. Get the right machine for your next season with KrushiRent.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "KrushiRent | Agricultural Equipment Rental",
    description:
      "Good farming starts with the right tools. Discover agricultural equipment for rent from local owners across India.",
    url: siteUrl.toString(),
    siteName: "KrushiRent",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "KrushiRent | Agricultural Equipment Rental",
    description:
      "Discover agricultural equipment for rent from local owners across India.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
