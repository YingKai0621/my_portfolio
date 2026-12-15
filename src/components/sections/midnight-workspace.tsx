"use client";

import Image from "next/image";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

const PUBLIC_COMMANDS = [
  "help",
  "whoami",
  "projects",
  "skills",
  "journey",
  "research",
  "contact",
  "clear",
] as const;

const HIDDEN_COMMANDS = ["sudo", "coffee", "ping"] as const;
const ALL_COMMANDS = [...PUBLIC_COMMANDS, ...HIDDEN_COMMANDS] as const;
const MAX_OUTPUT_ENTRIES = 24;
const MAX_COMMAND_HISTORY = 40;

export type TerminalCommand = (typeof ALL_COMMANDS)[number];

type CommandCopy = {
  command: (typeof PUBLIC_COMMANDS)[number];
  description: string;
};

export type TerminalResponseLine =
  | { kind: "text"; text: string; tone?: "accent" | "muted" | "success" }
  | { kind: "label"; label: string; text: string }
  | {
      kind: "link";
      label: string;
      href: string;
      description?: string;
      external?: boolean;
    }
  | { kind: "ascii"; text: string };

export type TerminalResponse = {
  title: string;
  lines: TerminalResponseLine[];
};

type MidnightWorkspaceCopy = {
  artworkAlt: string;
  terminalTitle: string;
  version: string;
  ready: string;
  welcomeLead: string;
  welcomeAccent: string;
  introduction: string;
  helpHint: string;
  commandsLabel: string;
  commandLabel: string;
  commandHint: string;
  executeLabel: string;
  emptyCommand: string;
  unknownCommandPrefix: string;
  unknownCommandSuffix: string;
  clearAnnouncement: string;
  commands: CommandCopy[];
  responses: Record<Exclude<TerminalCommand, "clear">, TerminalResponse>;
};

type MidnightWorkspaceProps = {
  copy: MidnightWorkspaceCopy;
};

type TerminalRun = {
  id: number;
  raw: string;
  command?: Exclude<TerminalCommand, "clear">;
  error?: "empty" | "unknown";
};

type TerminalSurfaceProps = {
  copy: MidnightWorkspaceCopy;
  interactiveReady: boolean;
  commandDraft: string;
  entries: TerminalRun[];
  showWelcome: boolean;
  outputRevision: number;
  onCommandDraftChange: (value: string) => void;
  onCommandSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCommandKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSuggestionExecute: (command: (typeof PUBLIC_COMMANDS)[number]) => void;
  mobile?: boolean;
};

function TerminalTitlebar({ copy, mobile = false }: Pick<TerminalSurfaceProps, "copy" | "mobile">) {
  return (
    <div className={mobile ? "midnight-mobile-titlebar" : "midnight-titlebar"}>
      <p>
        {copy.terminalTitle} <span>{copy.version}</span>
      </p>
      <span className="midnight-ready">
        <span aria-hidden="true" />
        {copy.ready}
      </span>
    </div>
  );
}

function TerminalResponseView({ response }: { response: TerminalResponse }) {
  return (
    <div className="midnight-response">
      <p className="midnight-response-title">{response.title}</p>
      <div className="midnight-response-lines">
        {response.lines.map((line, index) => {
          const key = `${line.kind}-${index}`;

          if (line.kind === "ascii") {
            return <pre key={key}>{line.text}</pre>;
          }

          if (line.kind === "label") {
            return (
              <p className="midnight-response-label" key={key}>
                <strong>{line.label}</strong>
                <span>{line.text}</span>
              </p>
            );
          }

          if (line.kind === "link") {
            return (
              <p className="midnight-response-link" key={key}>
                <a
                  href={line.href}
                  target={line.external ? "_blank" : undefined}
                  rel={line.external ? "noopener noreferrer" : undefined}
                >
                  {line.label} <span aria-hidden="true">↗</span>
                </a>
                {line.description ? <span>{line.description}</span> : null}
              </p>
            );
          }

          return (
            <p className={line.tone ? `is-${line.tone}` : undefined} key={key}>
              {line.text}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function TerminalSurface({
  copy,
  interactiveReady,
  commandDraft,
  entries,
  showWelcome,
  outputRevision,
  onCommandDraftChange,
  onCommandSubmit,
  onCommandKeyDown,
  onSuggestionExecute,
  mobile = false,
}: TerminalSurfaceProps) {
  const inputId = useId();
  const hintId = useId();
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const output = outputRef.current;
    if (!output) return;
    output.scrollTo({ top: output.scrollHeight, behavior: "auto" });
  }, [outputRevision]);

  return (
    <div className={mobile ? "midnight-mobile-terminal" : "midnight-terminal"}>
      {mobile ? <TerminalTitlebar copy={copy} mobile /> : null}

      <div className="midnight-terminal-body">
        <div
          ref={outputRef}
          className="midnight-terminal-output"
          aria-label={copy.commandsLabel}
          role="log"
          aria-live="off"
          tabIndex={0}
        >
          {showWelcome ? (
            <div className="midnight-welcome-screen">
              <p className="midnight-welcome">
                <span aria-hidden="true">&gt;</span> {copy.welcomeLead}{" "}
                <strong>{copy.welcomeAccent}</strong>
              </p>
              <p className="midnight-introduction">{copy.introduction}</p>
              <p className="midnight-help-hint">{copy.helpHint}</p>

              <p className="midnight-prompt-line">
                <span>visitor@lkd:~$</span> help
              </p>

              <dl className="midnight-command-list">
                {copy.commands.map((item) => (
                  <div key={item.command}>
                    <dt>
                      <button
                        type="button"
                        disabled={!interactiveReady}
                        onClick={() => onSuggestionExecute(item.command)}
                      >
                        {item.command}
                      </button>
                    </dt>
                    <dd>{item.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {entries.map((entry) => (
            <div className="midnight-exchange" key={entry.id}>
              <p className="midnight-prompt-line">
                <span>visitor@lkd:~$</span>{" "}
                {entry.raw || <span className="midnight-empty-command">∅</span>}
              </p>
              {entry.error === "empty" ? (
                <p className="midnight-response-error">{copy.emptyCommand}</p>
              ) : null}
              {entry.error === "unknown" ? (
                <p className="midnight-response-error">
                  {copy.unknownCommandPrefix}&quot;{entry.raw}&quot;{copy.unknownCommandSuffix}
                </p>
              ) : null}
              {entry.command ? (
                <TerminalResponseView response={copy.responses[entry.command]} />
              ) : null}
            </div>
          ))}
        </div>

        <form
          className="midnight-command-entry"
          aria-busy={!interactiveReady}
          onSubmit={onCommandSubmit}
        >
          <label className="midnight-command-label" htmlFor={inputId}>
            {copy.commandLabel}
          </label>
          <div className="midnight-command-input">
            <span aria-hidden="true">visitor@lkd:~$</span>
            <input
              id={inputId}
              name="command"
              disabled={!interactiveReady}
              value={commandDraft}
              onChange={(event) => onCommandDraftChange(event.target.value)}
              onKeyDown={onCommandKeyDown}
              aria-describedby={hintId}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              maxLength={80}
            />
            <button
              type="submit"
              aria-label={copy.executeLabel}
              disabled={!interactiveReady}
            >
              ↵
            </button>
          </div>
          <p id={hintId} className="midnight-command-hint">
            {copy.commandHint}
          </p>
        </form>
      </div>
    </div>
  );
}

function longestCommonPrefix(values: readonly string[]) {
  if (values.length === 0) return "";

  return values.slice(1).reduce((prefix, value) => {
    let index = 0;
    while (index < prefix.length && prefix[index] === value[index]) index += 1;
    return prefix.slice(0, index);
  }, values[0]);
}

export function MidnightWorkspace({ copy }: MidnightWorkspaceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nextEntryId = useRef(0);
  const historyDraft = useRef("");
  const [commandDraft, setCommandDraft] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [entries, setEntries] = useState<TerminalRun[]>([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [outputRevision, setOutputRevision] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [ambientActive, setAmbientActive] = useState(false);
  const [interactiveReady, setInteractiveReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setInteractiveReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;

    const updateAmbientState = () => {
      setAmbientActive(
        inView && document.visibilityState === "visible" && !motionQuery.matches,
      );
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        updateAmbientState();
      },
      { rootMargin: "160px 0px" },
    );

    observer.observe(root);
    document.addEventListener("visibilitychange", updateAmbientState);
    motionQuery.addEventListener("change", updateAmbientState);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateAmbientState);
      motionQuery.removeEventListener("change", updateAmbientState);
    };
  }, []);

  const updateDraft = (value: string) => {
    setCommandDraft(value);
    setHistoryIndex(null);
  };

  const executeCommand = (rawValue: string) => {
    const raw = rawValue.trim();
    const normalized = raw.toLowerCase();
    const command = ALL_COMMANDS.find((candidate) => candidate === normalized);

    setCommandDraft("");
    setHistoryIndex(null);
    historyDraft.current = "";

    if (!raw) {
      const emptyEntry: TerminalRun = {
        id: nextEntryId.current++,
        raw: "",
        error: "empty",
      };
      setEntries((current) => [
        ...current,
        emptyEntry,
      ].slice(-MAX_OUTPUT_ENTRIES));
      setAnnouncement(copy.emptyCommand);
      setOutputRevision((revision) => revision + 1);
      return;
    }

    setCommandHistory((current) => [...current, raw].slice(-MAX_COMMAND_HISTORY));

    if (command === "clear") {
      setEntries([]);
      setShowWelcome(false);
      setAnnouncement(copy.clearAnnouncement);
      setOutputRevision((revision) => revision + 1);
      return;
    }

    if (!command) {
      const unknownEntry: TerminalRun = {
        id: nextEntryId.current++,
        raw,
        error: "unknown",
      };
      setEntries((current) => [
        ...current,
        unknownEntry,
      ].slice(-MAX_OUTPUT_ENTRIES));
      setAnnouncement(
        `${copy.unknownCommandPrefix}\"${raw}\"${copy.unknownCommandSuffix}`,
      );
      setOutputRevision((revision) => revision + 1);
      return;
    }

    setEntries((current) => [
      ...current,
      { id: nextEntryId.current++, raw, command },
    ].slice(-MAX_OUTPUT_ENTRIES));
    setAnnouncement(copy.responses[command].title);
    setOutputRevision((revision) => revision + 1);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    executeCommand(commandDraft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();

      if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;

      executeCommand(commandDraft);
      return;
    }

    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;

    if (event.key === "ArrowUp" && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (commandHistory.length === 0) return;
      event.preventDefault();

      if (historyIndex === null) {
        historyDraft.current = commandDraft;
        const nextIndex = commandHistory.length - 1;
        setHistoryIndex(nextIndex);
        setCommandDraft(commandHistory[nextIndex]);
        return;
      }

      const nextIndex = Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setCommandDraft(commandHistory[nextIndex]);
      return;
    }

    if (event.key === "ArrowDown" && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (historyIndex === null) return;
      event.preventDefault();

      if (historyIndex >= commandHistory.length - 1) {
        setHistoryIndex(null);
        setCommandDraft(historyDraft.current);
        return;
      }

      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setCommandDraft(commandHistory[nextIndex]);
      return;
    }

    if (event.key === "Tab" && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const prefix = commandDraft.trim().toLowerCase();
      if (!prefix) return;

      const matches = ALL_COMMANDS.filter((command) => command.startsWith(prefix));
      const completion = longestCommonPrefix(matches);
      if (!completion || completion === prefix) return;

      event.preventDefault();
      setCommandDraft(completion);
      setHistoryIndex(null);
    }
  };

  const sharedSurfaceProps = {
    copy,
    interactiveReady,
    commandDraft,
    entries,
    showWelcome,
    outputRevision,
    onCommandDraftChange: updateDraft,
    onCommandSubmit: handleSubmit,
    onCommandKeyDown: handleKeyDown,
    onSuggestionExecute: executeCommand,
  };

  return (
    <div
      ref={rootRef}
      className="midnight-workspace"
      data-ambient={ambientActive ? "running" : "paused"}
    >
      <div className="midnight-scene">
        <Image
          className="midnight-artwork"
          src="/assets/playground/midnight-workspace.webp"
          alt={copy.artworkAlt}
          width={1671}
          height={941}
          sizes="(max-width: 1100px) 100vw, min(100vw, 1671px)"
          unoptimized
        />

        <div className="midnight-desktop-overlay">
          <TerminalTitlebar copy={copy} />
          <TerminalSurface {...sharedSurfaceProps} />
        </div>
      </div>

      <TerminalSurface {...sharedSurfaceProps} mobile />

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        <span key={outputRevision}>{announcement}</span>
      </p>
    </div>
  );
}
