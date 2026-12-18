import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";

export async function ExperienceAchievements() {
  const t = await getTranslations("About");
  const achievements = [
    { key: "seal", dateTime: "2025" },
    { key: "researchCompetition", dateTime: "2026" },
    { key: "nasa", dateTime: "2026-10" },
    { key: "topStudents", dateTime: null },
    { key: "academicExcellence", dateTime: null },
    { key: "researchCoauthor", dateTime: "2027" },
  ] as const;
  const certifications = [
    { key: "ux", dateTime: "2026-10" },
    { key: "oop", dateTime: "2026-03" },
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
                {dateTime
                  ? <time dateTime={dateTime}>{t(`achievements.${key}.date`)}</time>
                  : <p className="achievement-index-date">{t(`achievements.${key}.date`)}</p>}
                <div>
                  <p className="achievement-index-rank">{t(`achievements.${key}.rank`)}</p>
                  <h3>{t(`achievements.${key}.title`)}</h3>
                  <p className="achievement-index-context">{t(`achievements.${key}.context`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <section className="achievement-certifications" aria-labelledby="achievement-certifications-title">
            <h3 id="achievement-certifications-title">{t("certificationsTitle")}</h3>
            <ol className="certification-index">
              {certifications.map(({ key, dateTime }) => (
                <li className="certification-index-item" key={key}>
                  <time dateTime={dateTime}>{t(`certifications.${key}.date`)}</time>
                  <div>
                    <h4>{t(`certifications.${key}.title`)}</h4>
                    <p>{t(`certifications.${key}.issuer`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </Container>
    </section>
  );
}
