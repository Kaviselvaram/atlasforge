import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import SmoothScroll from "@/components/providers/SmoothScroll";
import Preloader from "@/components/Preloader";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageShell from "@/components/PageShell";
import Cursor from "@/components/ui/Cursor";
import { Grain } from "@/components/ui/Bits";

/**
 * The safety net.
 *
 * Satoshi and General Sans come from Fontshare's CDN, which returns a 500
 * often enough to have done so during this build. A third-party stylesheet is
 * the only render-blocking dependency on the page, and if it fails the site
 * falls all the way back to Helvetica — which wrecks a design carried almost
 * entirely by its typography.
 *
 * `next/font` downloads this at build time and self-hosts it, so the fallback
 * is served from our own origin and can never fail independently. Plus Jakarta
 * Sans is the closest widely-licensed geometric sans to Satoshi, so an outage
 * degrades the page rather than breaking it.
 */
const fallbackSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-fallback",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://atlasforge.co"),
  title: {
    default: "Atlas Forge — Strength, precisely made",
    template: "%s · Atlas Forge",
  },
  description:
    "A three-floor strength facility in Chennai. Calibrated iron, salaried coaches, and a room engineered so that motivation becomes unnecessary.",
  keywords: [
    "strength facility",
    "private coaching",
    "powerlifting",
    "luxury gym",
    "Chennai",
  ],
  openGraph: {
    title: "Atlas Forge — Strength, precisely made",
    description:
      "Calibrated iron, salaried coaches, and a room engineered so that motivation becomes unnecessary.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * The chrome lives here rather than on each page, so the masthead, the
 * footer, the cursor and the smooth-scroll instance survive a route change
 * instead of remounting. That is what makes navigation feel like moving
 * within one place rather than loading another.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fallbackSans.variable}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        {/* Two families, five weights. Satoshi stands in for Neue Montreal and
            Suisse Int'l, which are commercial licences we cannot ship. */}
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f%5B%5D=satoshi@300,400,500&f%5B%5D=general-sans@300,400,500&display=swap"
        />
      </head>
      <body>
        <SmoothScroll>
          <Preloader />
          <Cursor />
          <Grain />
          <Navigation />
          <PageShell>{children}</PageShell>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
