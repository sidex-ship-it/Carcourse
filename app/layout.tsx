import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import { agency } from "@/config/agency";
import "./globals.css";
import "@/components/brand.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : agency.siteUrl),
  ),
  title: `${agency.name} — продвижение товарных брендов в России`,
  description: agency.description,
  applicationName: agency.name,
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: `${agency.name} — продвижение товарных брендов в России`,
    description: agency.description,
    siteName: agency.name,
    locale: "ru_RU",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: agency.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: agency.name + " — продвижение товарных брендов",
    description: agency.description,
    images: ["/og.png"],
  },
};
export const viewport: Viewport = {
  themeColor: "#F7F7F5",
  width: "device-width",
  initialScale: 1,
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
