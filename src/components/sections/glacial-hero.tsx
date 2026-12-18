import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { LocaleSwitcher } from "@/components/navigation/locale-switcher";
import { GlacialHeroStage } from "./glacial-hero-stage";
import { S01Hud } from "./s01-hud";

export async function GlacialHero() {
  const t = await getTranslations("GlacialHero");

  return (
    <section className="awakening-hero simplified-hero" id="home" aria-labelledby="awakening-name" data-motion="playing">
      <div className="awakening-atmosphere" aria-hidden="true" />
      <div className="simplified-hero-stripe" aria-hidden="true" />
      <div className="awakening-dither" aria-hidden="true" />
      <div className="simplified-hero-scanlines" aria-hidden="true" />
      <GlacialHeroStage pauseLabel={t("pauseMotion")} resumeLabel={t("resumeMotion")} />
      <div className="simplified-hero-hud"><S01Hud /></div>
      <div className="simplified-hero-locale">
        <Suspense fallback={<div className="simplified-hero-locale-fallback" aria-hidden="true" />}>
          <LocaleSwitcher />
        </Suspense>
      </div>

      <div className="awakening-frame">
        <div className="simplified-hero-copy">
          <h1 className="simplified-hero-name" id="awakening-name">
            <span>{t("nameFirst")}</span>{" "}
            <span>{t("nameMiddle")}</span>{" "}
            <span>{t("nameLast")}</span>
          </h1>
          <p className="simplified-hero-role">{t("specialty")}</p>
          <p className="simplified-hero-intro">{t("description")}</p>
          <nav className="simplified-hero-actions" aria-label={t("linksLabel")}>
            <a className="simplified-hero-action simplified-hero-action-primary" href="#work">
              {t("projects")} <span aria-hidden="true">↘</span>
            </a>
            <a className="simplified-hero-action" href="#contact">
              {t("contact")} <span aria-hidden="true">↘</span>
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
}
