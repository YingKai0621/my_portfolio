import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";

export async function ExperienceAchievements() {
  const t = await getTranslations("About");
  const pillars = ["engineering", "innovation", "research"] as const;

  return (
    <section className="experience-achievements" id="experience" aria-labelledby="experience-achievements-title">
      <Container>
        <div className="about-experience">
          <div className="about-experience-heading">
            <h2 id="experience-achievements-title">{t("experienceTitle")}</h2>
          </div>
          <div className="about-pillars">
            {pillars.map((key) => (
              <article className="about-pillar" key={key}>
                <h3>{t(`pillars.${key}.title`)}</h3>
                <p className="about-pillar-field">{t(`pillars.${key}.field`)}</p>
                <p className="about-pillar-description">{t(`pillars.${key}.description`)}</p>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
