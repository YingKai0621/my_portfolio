import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { ExperienceAchievements } from "@/components/sections/experience-achievements";
import { GlacialHero } from "@/components/sections/glacial-hero";
import { SelectedWorks } from "@/components/sections/selected-works";
import { EngineeringResearch } from "@/components/sections/engineering-research";
import { Playground } from "@/components/sections/playground";
import { FoundationHeader } from "@/components/navigation/foundation-header";
import { StarlightTransition } from "@/components/motion/starlight-transition";

type HomePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const query = await searchParams;
  const starlightPreview = query.starlightPreview === "1";

  return (
    <>
      <FoundationHeader />
      <main id="main-content">
        <GlacialHero />
        <About />
        <SelectedWorks />
        <EngineeringResearch />
        <ExperienceAchievements />
        {starlightPreview ? (
          <StarlightTransition
            playground={<Playground />}
            contact={<Contact starlightPreview />}
          />
        ) : (
          <>
            <Playground />
            <Contact />
          </>
        )}
      </main>
    </>
  );
}
