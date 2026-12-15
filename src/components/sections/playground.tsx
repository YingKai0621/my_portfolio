import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { MidnightWorkspace } from "@/components/sections/midnight-workspace";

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
              {t("heading")}
            </h2>
          </div>
          <p className="playground-introduction">{t("introduction")}</p>
        </header>

        <MidnightWorkspace
          copy={{
            artworkAlt: t("workspace.artworkAlt"),
            terminalTitle: t("workspace.terminalTitle"),
            version: t("workspace.version"),
            ready: t("workspace.ready"),
            welcomeLead: t("workspace.welcomeLead"),
            welcomeAccent: t("workspace.welcomeAccent"),
            introduction: t("workspace.introduction"),
            helpHint: t("workspace.helpHint"),
            commandsLabel: t("workspace.commandsLabel"),
            commandLabel: t("workspace.commandLabel"),
            commandHint: t("workspace.commandHint"),
            previewOnly: t("workspace.previewOnly"),
            commands: [
              "help",
              "whoami",
              "projects",
              "skills",
              "journey",
              "research",
              "contact",
              "clear",
            ].map((command) => ({
              command,
              description: t(`workspace.commands.${command}`),
            })),
          }}
        />
      </Container>
    </section>
  );
}
