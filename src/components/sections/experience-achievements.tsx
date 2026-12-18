import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";

export async function ExperienceAchievements() {
  const t = await getTranslations("About");
  const achievements = [
    { key: "seal", dateTime: "2025" },
    { key: "research", dateTime: "2026" },
    { key: "nasa", dateTime: "2026-10" },
  ] as const;

  return (
    <section className="experience-achievements" id="experience" aria-labelledby="experience-achievements-title">
      <Container>
        <div className="about-experience">
          <div className="about-experience-heading">
            <h2 id="experience-achievements-title">{t("experienceTitle")}</h2>
          </div>
          <ol className="achievement-index">
            {achievements.map(({ key, dateTime }) => (
              <li className="achievement-index-item" key={key}>
                <time dateTime={dateTime}>{t(`achievements.${key}.date`)}</time>
                <div>
                  <p className="achievement-index-rank">{t(`achievements.${key}.rank`)}</p>
                  <h3>{t(`achievements.${key}.title`)}</h3>
                  <p className="achievement-index-context">{t(`achievements.${key}.context`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
