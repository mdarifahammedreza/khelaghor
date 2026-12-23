import { FeaturedTurfs } from "@/components/home/FeaturedTurfs";
import { HomeHero } from "@/components/home/HomeHero";
import { Faq, HowItWorks, OwnerCta, PopularAreas, SportsCategories, Testimonials } from "@/components/home/HomeSections";
import { StatsStrip } from "@/components/home/StatsStrip";
import { FadeIn } from "@/components/motion/FadeIn";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      {/* Each section fades in the first time it scrolls into view. */}
      <FadeIn onScroll>
        <SportsCategories />
      </FadeIn>
      <FadeIn onScroll>
        <StatsStrip />
      </FadeIn>
      <FeaturedTurfs />
      <FadeIn onScroll>
        <HowItWorks />
      </FadeIn>
      <FadeIn onScroll>
        <PopularAreas />
      </FadeIn>
      <FadeIn onScroll>
        <Testimonials />
      </FadeIn>
      <FadeIn onScroll>
        <Faq />
      </FadeIn>
      <FadeIn onScroll>
        <OwnerCta />
      </FadeIn>
    </>
  );
}
