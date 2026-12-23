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
      <FadeIn>
        <SportsCategories />
      </FadeIn>
      <FadeIn>
        <StatsStrip />
      </FadeIn>
      <FeaturedTurfs />
      <FadeIn>
        <HowItWorks />
      </FadeIn>
      <FadeIn>
        <PopularAreas />
      </FadeIn>
      <FadeIn>
        <Testimonials />
      </FadeIn>
      <FadeIn>
        <Faq />
      </FadeIn>
      <FadeIn>
        <OwnerCta />
      </FadeIn>
    </>
  );
}
