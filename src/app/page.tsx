import { MobileCta } from "@/components/layout/mobile-cta";
import { SkillMatchProvider } from "@/components/skills/skill-match-context";
import { SiteNav } from "@/components/site/site-nav";
import { Hero } from "@/components/site/hero";
import { Stack } from "@/components/site/stack";
import { Work } from "@/components/site/work";
import { Timeline } from "@/components/site/timeline";
import { Principles } from "@/components/site/principles";
import { Marquee } from "@/components/site/marquee";
import { Contact } from "@/components/site/contact";
import { Wingmate } from "@/components/wingmate/wingmate";

export default function HomePage() {
  return (
    <SkillMatchProvider>
      <SiteNav />
      <main id="main">
        <Hero />
        <Stack />
        <Work />
        <Timeline />
        <Principles />
        <Marquee />
        <Contact />
      </main>
      {/* Room for the phone action bar so it never covers the footer. */}
      <div className="h-20 bg-navy lg:hidden" aria-hidden />
      <MobileCta />
      <Wingmate />
    </SkillMatchProvider>
  );
}
