import type { Metadata, Viewport } from "next";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import "./sections.css";

export const metadata: Metadata = {
  title: "Porsche — Beyond the Redline",
  description:
    "Engineered Emotion. An independent, cinematic concept experience built around the Porsche 911 GT3 RS: interactive 3D, engineering visualisations, a shader configurator and a motorsport museum.",
  applicationName: "Beyond the Redline",
  authors: [{ name: "Beyond the Redline concept studio" }],
  keywords: ["Porsche", "911 GT3 RS", "automotive", "interactive", "Three.js", "concept"],
  openGraph: {
    title: "Porsche — Beyond the Redline",
    description: "Precision has a pulse. An independent cinematic concept experience.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#080808",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-mode="sport" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
