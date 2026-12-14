import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { AboutCards } from "@/components/sections/about-cards";

export async function About() {
  const t = await getTranslations("About");

  const cards = ["explorer", "engineer", "builder"] as const;
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <Container>
        <div className="about-kicker">
          <span>{t("label")}</span>
          <span className="about-kicker-rule" aria-hidden="true" />
        </div>

        <div className="about-composition">
          <div className="about-copy">
            <h2 className="about-title" id="about-title">
              <span>{t("headingFirst")}</span>
              <span>{t("headingSecond")}</span>
            </h2>
            <div className="about-introduction">
              <p>{t("introductionFirst")}</p>
              <p>{t("introductionSecond")}</p>
            </div>
            <p className="about-personal-note">
              {t("personalNoteFirst")}
              <em>{t("personalNoteEmphasis")}</em>
            </p>
          </div>

          <AboutCards
            label={t("cardsLabel")}
            cards={cards.map((key) => ({
              key,
              title: t(`cards.${key}.title`),
              description: t(`cards.${key}.description`),
            }))}
          />
        </div>
      </Container>
    </section>
  );
}
