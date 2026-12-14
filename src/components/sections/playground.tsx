import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { PlaygroundExperiments } from "@/components/sections/playground-experiments";

export async function Playground() {
  const t = await getTranslations("Playground");

  return (
    <section
      className="playground"
      id="playground"
      aria-labelledby="playground-title"
    >
      <Container className="playground-container">
        <header className="playground-header">
          <div>
            <p className="playground-label">{t("label")}</p>
            <h2 id="playground-title">
              <span>{t("headingFirst")}</span>
              <span>{t("headingSecond")}</span>
            </h2>
          </div>
          <p className="playground-introduction">{t("introduction")}</p>
        </header>

        <PlaygroundExperiments
          pauseLabel={t("pause")}
          resumeLabel={t("resume")}
          experimentsLabel={t("experiments")}
          interactionLabel={t("interact")}
          words={[t("kinetic.wordOne"), t("kinetic.wordTwo"), t("kinetic.wordThree")]}
          experiments={[
            {
              key: "matrix",
              number: "01",
              title: t("matrix.title"),
              description: t("matrix.description"),
              instruction: t("matrix.instruction"),
            },
            {
              key: "geometry",
              number: "02",
              title: t("geometry.title"),
              description: t("geometry.description"),
              instruction: t("geometry.instruction"),
            },
            {
              key: "kinetic",
              number: "03",
              title: t("kinetic.title"),
              description: t("kinetic.description"),
              instruction: t("kinetic.instruction"),
            },
          ]}
        />

        <p className="playground-disclosure">{t("disclosure")}</p>
      </Container>
    </section>
  );
}
