import { getTranslations } from "next-intl/server";

import { Container } from "@/components/layout/container";
import { EngineeringLabWorkspace } from "@/components/sections/engineering-lab-workspace";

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

        <EngineeringLabWorkspace
          copy={{
            productName: t("lab.productName"),
            version: t("lab.version"),
            identity: t("lab.identity"),
            simulation: t("lab.simulation"),
            status: t("lab.status"),
            previewLabel: t("lab.previewLabel"),
            states: {
              ready: t("lab.states.ready"),
              processing: t("lab.states.processing"),
              completed: t("lab.states.completed"),
            },
            terminal: {
              title: t("terminal.title"),
              welcome: t("terminal.welcome"),
              introduction: t("terminal.introduction"),
              outputLabel: t("terminal.outputLabel"),
              commandLabel: t("terminal.commandLabel"),
              commandHint: t("terminal.commandHint"),
              suggestions: t("terminal.suggestions"),
              readyOutput: [t("terminal.output.readyOne"), t("terminal.output.readyTwo")],
              processingOutput: [
                t("terminal.output.processingOne"),
                t("terminal.output.processingTwo"),
              ],
              completedOutput: [
                t("terminal.output.completedOne"),
                t("terminal.output.completedTwo"),
              ],
            },
            visualizer: {
              title: t("visualizer.title"),
              illustrative: t("visualizer.illustrative"),
              diagramLabel: t("visualizer.diagramLabel"),
              selectedNode: t("visualizer.selectedNode"),
              responsibilities: {
                request: t("visualizer.responsibilities.request"),
                session: t("visualizer.responsibilities.session"),
                persistence: t("visualizer.responsibilities.persistence"),
                response: t("visualizer.responsibilities.response"),
              },
            },
            nodes: {
              client: {
                label: t("nodes.client.label"),
                detail: t("nodes.client.detail"),
              },
              security: {
                label: t("nodes.security.label"),
                detail: t("nodes.security.detail"),
              },
              dispatcher: {
                label: t("nodes.dispatcher.label"),
                detail: t("nodes.dispatcher.detail"),
              },
              service: {
                label: t("nodes.service.label"),
                detail: t("nodes.service.detail"),
              },
              repository: {
                label: t("nodes.repository.label"),
                detail: t("nodes.repository.detail"),
              },
              postgres: {
                label: t("nodes.postgres.label"),
                detail: t("nodes.postgres.detail"),
              },
              redis: {
                label: t("nodes.redis.label"),
                detail: t("nodes.redis.detail"),
              },
              response: {
                label: t("nodes.response.label"),
                detail: t("nodes.response.detail"),
              },
            },
            scenarioLabel: t("scenarios.label"),
            scenarios: {
              success: t("scenarios.success"),
              unauthorized: t("scenarios.unauthorized"),
              forbidden: t("scenarios.forbidden"),
              cache: t("scenarios.cache"),
              error: t("scenarios.error"),
            },
            run: t("actions.run"),
            reset: t("actions.reset"),
            statusBar: {
              scenario: t("statusBar.scenario"),
              httpStatus: t("statusBar.httpStatus"),
              environment: t("statusBar.environment"),
              environmentValue: t("statusBar.environmentValue"),
            },
          }}
        />
      </Container>
    </section>
  );
}
