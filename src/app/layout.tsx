import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import "./globals.css";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CommandMenuProvider } from "@/components/layout/command-menu";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

// One variable family; the display style pulls its width axis down to 62.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  keywords: [...site.keywords],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  applicationName: `${site.name} — Portfolio`,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: `${site.name} — ${site.role}`,
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.description,
    creator: `@${site.handles.twitter}`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#10253E",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  description: site.description,
  url: site.url,
  email: site.email,
  homeLocation: { "@type": "Country", name: site.location },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "The LNM Institute of Information Technology (LNMIIT), Jaipur",
  },
  knowsAbout: [
    "Backend Engineering",
    "Full-Stack Development",
    "Distributed Systems",
    "Event-Driven Architecture",
    "System Design",
  ],
  sameAs: [site.socials.github, site.socials.linkedin],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn(archivo.variable, GeistMono.variable)}>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#top"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-coral focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-navy"
        >
          Skip to content
        </a>
        <CommandMenuProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </CommandMenuProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
