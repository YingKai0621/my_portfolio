"use client";

import { useId, useMemo, useState } from "react";

type PreviewState = "ready" | "processing" | "completed";
type ScenarioKey = "success" | "unauthorized" | "forbidden" | "cache" | "error";
type NodeKey =
  | "client"
  | "security"
  | "dispatcher"
  | "service"
  | "repository"
  | "postgres"
  | "redis"
  | "response";

type LabCopy = {
  productName: string;
  version: string;
  identity: string;
  simulation: string;
  status: string;
  previewLabel: string;
  states: Record<PreviewState, string>;
  terminal: {
    title: string;
    welcome: string;
    introduction: string;
    outputLabel: string;
    commandLabel: string;
    commandHint: string;
    suggestions: string;
    readyOutput: [string, string];
    processingOutput: [string, string];
    completedOutput: [string, string];
  };
  visualizer: {
    title: string;
    illustrative: string;
    diagramLabel: string;
    selectedNode: string;
    responsibilities: {
      request: string;
      session: string;
      persistence: string;
      response: string;
    };
  };
  nodes: Record<NodeKey, { label: string; detail: string }>;
  scenarioLabel: string;
  scenarios: Record<ScenarioKey, string>;
  run: string;
  reset: string;
  statusBar: {
    scenario: string;
    httpStatus: string;
    environment: string;
    environmentValue: string;
  };
};

type EngineeringLabWorkspaceProps = { copy: LabCopy };

const NODE_KEYS: NodeKey[] = [
  "client",
  "security",
  "dispatcher",
  "service",
  "repository",
  "postgres",
  "redis",
  "response",
];

const SCENARIO_KEYS: ScenarioKey[] = [
  "success",
  "unauthorized",
  "forbidden",
  "cache",
  "error",
];

const COMMAND_SUGGESTIONS = ["help", "whoami", "run backend"];

const SCENARIO_STATUS: Record<ScenarioKey, string> = {
  success: "200 OK",
  unauthorized: "401 UNAUTHORIZED",
  forbidden: "403 FORBIDDEN",
  cache: "200 OK · CACHE",
  error: "500 INTERNAL SERVER ERROR",
};

const NODE_ZONE: Record<NodeKey, keyof LabCopy["visualizer"]["responsibilities"]> = {
  client: "request",
  security: "session",
  dispatcher: "request",
  service: "request",
  repository: "persistence",
  postgres: "persistence",
  redis: "session",
  response: "response",
};

function activeNodes(state: PreviewState, scenario: ScenarioKey): NodeKey[] {
  if (state === "ready") return [];
  if (state === "processing") return ["client", "security", "dispatcher"];
  if (scenario === "unauthorized" || scenario === "forbidden") {
    return ["client", "security", "response"];
  }
  if (scenario === "cache") {
    return ["client", "security", "dispatcher", "service", "redis", "response"];
  }
  if (scenario === "error") {
    return ["client", "security", "dispatcher", "service", "response"];
  }
  return ["client", "security", "dispatcher", "service", "repository", "postgres", "response"];
}

function ArchitectureConnections({ active }: { active: Set<NodeKey> }) {
  const isActive = (...keys: NodeKey[]) => keys.every((key) => active.has(key));

  return (
    <svg className="lab-architecture-connections" viewBox="0 0 1000 620" aria-hidden="true">
      <defs>
        <marker id="lab-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 8 4 0 8Z" />
        </marker>
      </defs>
      <path className={isActive("client", "security") ? "is-active" : ""} d="M160 312H260" />
      <path className={isActive("security", "dispatcher") ? "is-active" : ""} d="M370 312H445" />
      <path className={isActive("dispatcher", "service") ? "is-active" : ""} d="M555 312H625" />
      <path className={isActive("service", "response") ? "is-active" : ""} d="M735 312H840" />
      <path className={`lab-persistence-path ${isActive("service", "repository") ? "is-active" : ""}`} d="M682 354V452" />
      <path className={`lab-persistence-path ${isActive("repository", "postgres") ? "is-active" : ""}`} d="M735 492H842" />
      <path className={`lab-cache-path ${isActive("security", "redis") ? "is-active" : ""}`} d="M315 270V132H530" />
      <path className={`lab-cache-path ${isActive("service", "redis") ? "is-active" : ""}`} d="M682 270V132H640" />
      <path className="lab-response-path" d="M895 270C900 70 130 48 105 270" />
      <circle cx="105" cy="312" r="26" />
      <circle cx="895" cy="312" r="26" />
    </svg>
  );
}

export function EngineeringLabWorkspace({ copy }: EngineeringLabWorkspaceProps) {
  const inputId = useId();
  const inputHintId = useId();
  const [previewState, setPreviewState] = useState<PreviewState>("ready");
  const [scenario, setScenario] = useState<ScenarioKey>("success");
  const [selectedNode, setSelectedNode] = useState<NodeKey>("security");
  const [commandDraft, setCommandDraft] = useState("run backend");

  const currentActiveNodes = useMemo(
    () => new Set(activeNodes(previewState, scenario)),
    [previewState, scenario],
  );
  const selectedNodeCopy = copy.nodes[selectedNode];
  const outputLines =
    previewState === "ready"
      ? copy.terminal.readyOutput
      : previewState === "processing"
        ? copy.terminal.processingOutput
        : copy.terminal.completedOutput;
  const visibleStatus = previewState === "ready" ? "—" : SCENARIO_STATUS[scenario];

  const selectScenario = (nextScenario: ScenarioKey) => {
    setScenario(nextScenario);
    setPreviewState("ready");
  };

  const reset = () => {
    setScenario("success");
    setPreviewState("ready");
    setSelectedNode("security");
    setCommandDraft("run backend");
  };

  return (
    <div className="engineering-lab" data-preview-state={previewState}>
      <header className="lab-topbar">
        <div className="lab-brand">
          <span className="lab-brand-mark" aria-hidden="true">LKD</span>
          <div>
            <p>{copy.productName}</p>
            <span>{copy.version} / {copy.identity}</span>
          </div>
        </div>
        <div className="lab-topbar-meta">
          <span className="lab-simulation-label">{copy.simulation}</span>
          <span className={`lab-state lab-state-${previewState}`}>
            <span aria-hidden="true" />
            {copy.states[previewState]}
          </span>
        </div>
      </header>

      <div className="lab-preview-strip" aria-label={copy.previewLabel}>
        <span>{copy.previewLabel}</span>
        <div className="lab-preview-options">
          {(Object.keys(copy.states) as PreviewState[]).map((state) => (
            <button
              type="button"
              key={state}
              className={previewState === state ? "is-active" : ""}
              aria-pressed={previewState === state}
              onClick={() => setPreviewState(state)}
            >
              {copy.states[state]}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-workspace">
        <section className="lab-terminal" aria-labelledby="lab-terminal-title">
          <header className="lab-panel-heading">
            <span>01</span>
            <h3 id="lab-terminal-title">{copy.terminal.title}</h3>
          </header>

          <div className="lab-terminal-intro">
            <p className="lab-terminal-welcome">{copy.terminal.welcome}</p>
            <p>{copy.terminal.introduction}</p>
          </div>

          <div className="lab-output" aria-label={copy.terminal.outputLabel}>
            <p><span aria-hidden="true">›</span> {outputLines[0]}</p>
            <p><span aria-hidden="true">›</span> {outputLines[1]}</p>
            {previewState === "completed" ? (
              <pre>{`{\n  "status": "${SCENARIO_STATUS[scenario]}",\n  "environment": "simulation"\n}`}</pre>
            ) : null}
          </div>

          <div className="lab-command">
            <label htmlFor={inputId}>{copy.terminal.commandLabel}</label>
            <div className="lab-command-input">
              <span aria-hidden="true">$</span>
              <input
                id={inputId}
                value={commandDraft}
                onChange={(event) => setCommandDraft(event.target.value)}
                aria-describedby={inputHintId}
                spellCheck="false"
                autoCapitalize="none"
                autoComplete="off"
              />
              <span aria-hidden="true">↵</span>
            </div>
            <p id={inputHintId}>{copy.terminal.commandHint}</p>
          </div>

          <div className="lab-command-suggestions">
            <p>{copy.terminal.suggestions}</p>
            <div>
              {COMMAND_SUGGESTIONS.map((command) => (
                <button type="button" key={command} onClick={() => setCommandDraft(command)}>
                  {command}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="lab-visualizer" aria-labelledby="lab-visualizer-title">
          <header className="lab-panel-heading lab-visualizer-heading">
            <span>02</span>
            <div>
              <h3 id="lab-visualizer-title">{copy.visualizer.title}</h3>
              <p>{copy.visualizer.illustrative}</p>
            </div>
          </header>

          <figure className="lab-architecture">
            <figcaption>{copy.visualizer.diagramLabel}</figcaption>
            <div className="lab-architecture-map">
              <ArchitectureConnections active={currentActiveNodes} />
              {NODE_KEYS.map((nodeKey) => {
                const node = copy.nodes[nodeKey];
                const isSelected = selectedNode === nodeKey;
                const isActive = currentActiveNodes.has(nodeKey);
                return (
                  <button
                    className={`lab-node lab-node-${nodeKey}${isSelected ? " is-selected" : ""}${isActive ? " is-active" : ""}`}
                    type="button"
                    key={nodeKey}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedNode(nodeKey)}
                  >
                    <span className="lab-node-index">{String(NODE_KEYS.indexOf(nodeKey) + 1).padStart(2, "0")}</span>
                    <span>{node.label}</span>
                  </button>
                );
              })}
            </div>
          </figure>

          <div className="lab-node-context" aria-live="polite">
            <span>{copy.visualizer.selectedNode}</span>
            <div>
              <h4>{selectedNodeCopy.label}</h4>
              <p>{selectedNodeCopy.detail}</p>
            </div>
            <strong>{copy.visualizer.responsibilities[NODE_ZONE[selectedNode]]}</strong>
          </div>
        </section>
      </div>

      <div className="lab-controls">
        <fieldset>
          <legend>{copy.scenarioLabel}</legend>
          <div className="lab-scenarios">
            {SCENARIO_KEYS.map((scenarioKey) => (
              <button
                type="button"
                key={scenarioKey}
                className={`lab-scenario lab-scenario-${scenarioKey}${scenario === scenarioKey ? " is-active" : ""}`}
                aria-pressed={scenario === scenarioKey}
                onClick={() => selectScenario(scenarioKey)}
              >
                <span aria-hidden="true" />
                {copy.scenarios[scenarioKey]}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="lab-actions">
          <button type="button" className="lab-reset" onClick={reset}>{copy.reset}</button>
          <button type="button" className="lab-run" onClick={() => setPreviewState("processing")}>
            {copy.run}<span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>

      <footer className="lab-statusbar" aria-live="polite">
        <p><span>{copy.statusBar.scenario}</span><strong>{copy.scenarios[scenario]}</strong></p>
        <p><span>{copy.statusBar.httpStatus}</span><strong>{visibleStatus}</strong></p>
        <p><span>{copy.statusBar.environment}</span><strong>{copy.statusBar.environmentValue}</strong></p>
      </footer>
    </div>
  );
}
