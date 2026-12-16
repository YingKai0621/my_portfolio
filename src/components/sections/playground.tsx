import { getLocale, getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import {
  MidnightWorkspace,
  type TerminalCommand,
  type TerminalResponse,
} from "@/components/sections/midnight-workspace";

export async function Playground() {
  const [locale, t, about, hero, projects, expertise, journey, contact] = await Promise.all([
    getLocale(),
    getTranslations("Playground"),
    getTranslations("About"),
    getTranslations("Hero"),
    getTranslations("Projects"),
    getTranslations("ExpertiseResearch"),
    getTranslations("Journey"),
    getTranslations("Contact"),
  ]);

  const commands = [
    "help",
    "whoami",
    "projects",
    "skills",
    "journey",
    "research",
    "contact",
    "clear",
  ] as const;

  const responses = {
    help: {
      title: t("workspace.responses.helpTitle"),
      lines: [
        ...commands.map((command) => ({
          kind: "label" as const,
          label: command,
          text: t(`workspace.commands.${command}`),
        })),
        {
          kind: "text" as const,
          text: t("workspace.responses.hiddenHint"),
          tone: "muted" as const,
        },
      ],
    },
    whoami: {
      title: t("workspace.responses.whoamiTitle"),
      lines: [
        { kind: "text", text: hero("name"), tone: "accent" },
        { kind: "text", text: hero("roles") },
        { kind: "text", text: journey("chapters.education.description") },
        { kind: "text", text: about("introductionFirst") },
      ],
    },
    projects: {
      title: t("workspace.responses.projectsTitle"),
      lines: [
        {
          kind: "link",
          label: projects("items.bookStreet.displayName"),
          href: `/${locale}/projects/book-street-event-management-system`,
          description: projects("items.bookStreet.summary"),
        },
        {
          kind: "link",
          label: projects("items.moonCake.displayName"),
          href: `/${locale}/projects/mooncake-e-commerce-system`,
          description: projects("items.moonCake.summary"),
        },
        {
          kind: "link",
          label: projects("relatedResearchTitle"),
          href: "#research",
          description: expertise("research.status"),
        },
      ],
    },
    skills: {
      title: t("workspace.responses.skillsTitle"),
      lines: [
        {
          kind: "label",
          label: expertise("capabilities.languages.name"),
          text: "Java · SQL · Python · TypeScript · JavaScript",
        },
        {
          kind: "label",
          label: expertise("capabilities.web.name"),
          text: "Spring Boot · Spring MVC · Spring Security · Spring Data JPA · React · Thymeleaf · HTML · CSS",
        },
        {
          kind: "label",
          label: expertise("capabilities.data.name"),
          text: "PostgreSQL · SQL Server · Redis · Flyway",
        },
        {
          kind: "label",
          label: expertise("capabilities.tools.name"),
          text: "Git · Docker · Postman · Playwright · Swagger / OpenAPI · Visual Paradigm",
        },
      ],
    },
    journey: {
      title: t("workspace.responses.journeyTitle"),
      lines: [
        {
          kind: "label",
          label: journey("chapters.education.period"),
          text: journey("chapters.education.title"),
        },
        {
          kind: "label",
          label: journey("achievements.seal.rank"),
          text: `${journey("achievements.seal.title")} — ${journey("achievements.seal.context")}`,
        },
        {
          kind: "label",
          label: journey("achievements.nasa.rank"),
          text: `${journey("achievements.nasa.title")} — ${journey("achievements.nasa.context")}`,
        },
        {
          kind: "label",
          label: journey("chapters.research.period"),
          text: journey("chapters.research.description"),
        },
      ],
    },
    research: {
      title: expertise("research.heading"),
      lines: [
        { kind: "text", text: expertise("research.description") },
        { kind: "text", text: expertise("research.status"), tone: "accent" },
        {
          kind: "label",
          label: t("workspace.responses.researchTools"),
          text: "Python · PyTorch · Hugging Face Transformers · Kaggle · DeBERTa-v3 · BART-MNLI",
        },
      ],
    },
    contact: {
      title: t("workspace.responses.contactTitle"),
      lines: [
        { kind: "text", text: contact("description") },
        { kind: "link", label: contact("label"), href: "#contact" },
        {
          kind: "link",
          label: "LinkedIn",
          href: "https://linkedin.com/in/duy-luong-909281356/",
          external: true,
        },
        {
          kind: "link",
          label: "GitHub",
          href: "https://github.com/YingKai0621",
          external: true,
        },
      ],
    },
    sudo: {
      title: t("workspace.responses.sudoTitle"),
      lines: [{ kind: "text", text: t("workspace.responses.sudoDenied") }],
    },
    coffee: {
      title: t("workspace.responses.coffeeTitle"),
      lines: [
        { kind: "ascii", text: "    ( (\n     ) )\n+---+\n|   |]\n+---+" },
        { kind: "text", text: t("workspace.responses.coffeeReady"), tone: "success" },
        { kind: "text", text: t("workspace.responses.coffeeEnergy") },
      ],
    },
    ping: {
      title: t("workspace.responses.pingTitle"),
      lines: [{ kind: "text", text: t("workspace.responses.pingReply"), tone: "success" }],
    },
    boot: {
      title: t("workspace.responses.bootTitle"),
      lines: [
        {
          kind: "ascii",
          text: "██╗     ██╗  ██╗██████╗\n██║     ██║ ██╔╝██╔══██╗\n██║     █████╔╝ ██║  ██║\n██║     ██╔═██╗ ██║  ██║\n███████╗██║  ██╗██████╔╝\n╚══════╝╚═╝  ╚═╝╚═════╝",
        },
        { kind: "text", text: t("workspace.responses.bootTagline"), tone: "accent" },
        { kind: "text", text: t("workspace.responses.bootSystem") },
        { kind: "text", text: t("workspace.responses.bootTerminal") },
        { kind: "text", text: t("workspace.responses.bootAmbient"), tone: "success" },
      ],
    },
    cat: {
      title: t("workspace.responses.catTitle"),
      lines: [
        { kind: "ascii", text: " /\_/\\\n( o.o )\n > ^ <" },
        { kind: "text", text: t("workspace.responses.catReply") },
      ],
    },
    robot: {
      title: t("workspace.responses.robotTitle"),
      lines: [
        { kind: "ascii", text: "  [::]\n /|__|\\\n  /  \\" },
        { kind: "text", text: t("workspace.responses.robotReply") },
      ],
    },
    moon: {
      title: t("workspace.responses.moonTitle"),
      lines: [
        { kind: "ascii", text: "    _..._\n  .:::::::.\n :::::::::::\n `:::::::::'\n   `':::''" },
        { kind: "text", text: t("workspace.responses.moonReply") },
      ],
    },
    sunrise: {
      title: t("workspace.responses.sunriseTitle"),
      lines: [{ kind: "text", text: t("workspace.responses.sunriseReply"), tone: "success" }],
    },
    midnight: {
      title: t("workspace.responses.midnightTitle"),
      lines: [{ kind: "text", text: t("workspace.responses.midnightReply"), tone: "accent" }],
    },
    time: {
      title: t("workspace.responses.timeTitle"),
      lines: [
        {
          kind: "environment",
          timeLabel: t("workspace.responses.timeLabel"),
          sceneLabel: t("workspace.responses.sceneLabel"),
          note: t("workspace.responses.timeNote"),
        },
      ],
    },
  } satisfies Record<Exclude<TerminalCommand, "clear">, TerminalResponse>;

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
            <h2 id="playground-title">{t("heading")}</h2>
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
            executeLabel: t("workspace.executeLabel"),
            emptyCommand: t("workspace.emptyCommand"),
            unknownCommandPrefix: t("workspace.unknownCommandPrefix"),
            unknownCommandSuffix: t("workspace.unknownCommandSuffix"),
            clearAnnouncement: t("workspace.clearAnnouncement"),
            pauseAmbient: t("workspace.pauseAmbient"),
            resumeAmbient: t("workspace.resumeAmbient"),
            sceneLabels: {
              midnight: t("workspace.sceneLabels.midnight"),
              transition: t("workspace.sceneLabels.transition"),
              morning: t("workspace.sceneLabels.morning"),
            },
            commands: commands.map((command) => ({
              command,
              description: t(`workspace.commands.${command}`),
            })),
            responses,
          }}
        />
      </Container>
    </section>
  );
}
