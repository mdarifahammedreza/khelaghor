import { FeaturedTurfs } from "@/components/home/FeaturedTurfs";
import { HomeHero } from "@/components/home/HomeHero";
import { Faq, HowItWorks, OwnerCta, PopularAreas, SportsCategories, Testimonials } from "@/components/home/HomeSections";
import { StatsStrip } from "@/components/home/StatsStrip";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <SportsCategories />
      <StatsStrip />
      <FeaturedTurfs />
      <HowItWorks />
      <PopularAreas />
      <Testimonials />
      <Faq />
      <OwnerCta />
    </>
  );
}
