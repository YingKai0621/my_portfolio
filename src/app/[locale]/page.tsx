import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { ExperienceAchievements } from "@/components/sections/experience-achievements";
import { GlacialHero } from "@/components/sections/glacial-hero";
import { SelectedWorks } from "@/components/sections/selected-works";
import { EngineeringResearch } from "@/components/sections/engineering-research";
import { Playground } from "@/components/sections/playground";
import { FoundationHeader } from "@/components/navigation/foundation-header";

export default async function HomePage() {
  return (
    <>
      <FoundationHeader />
      <main id="main-content">
        <GlacialHero />
        <About />
        <SelectedWorks />
        <EngineeringResearch />
        <ExperienceAchievements />
        <Playground />
        <Contact />
      </main>
    </>
  );
}
