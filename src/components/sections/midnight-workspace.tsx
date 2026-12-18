"use client";

import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";
import Image from "next/image";
import {
  type CSSProperties,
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

const HIDDEN_COMMANDS = [
  "sudo",
  "coffee",
  "ping",
  "boot",
  "cat",
  "robot",
  "moon",
  "sunrise",
  "midnight",
  "time",
] as const;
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
  | { kind: "ascii"; text: string }
  | {
      kind: "environment";
      timeLabel: string;
      sceneLabel: string;
      note: string;
    };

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
  pauseAmbient: string;
  resumeAmbient: string;
  sceneLabels: Record<ScenePhase, string>;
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

type ScenePhase = "midnight" | "transition" | "morning";

type SceneSnapshot = {
  phase: ScenePhase;
  phaseLabel: string;
  time: string;
};

type TerminalSurfaceProps = {
  copy: MidnightWorkspaceCopy;
  commandDraft: string;
  entries: TerminalRun[];
  showWelcome: boolean;
  outputRevision: number;
  onCommandDraftChange: (value: string) => void;
  onCommandExecute: (value: string) => void;
  onCommandKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSuggestionExecute: (command: (typeof PUBLIC_COMMANDS)[number]) => void;
  sceneSnapshot: SceneSnapshot;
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

function TerminalResponseView({
  response,
  sceneSnapshot,
}: {
  response: TerminalResponse;
  sceneSnapshot: SceneSnapshot;
}) {
  return (
    <div className="midnight-response">
      <p className="midnight-response-title">{response.title}</p>
      <div className="midnight-response-lines">
        {response.lines.map((line, index) => {
          const key = `${line.kind}-${index}`;

          if (line.kind === "ascii") {
            return <pre key={key}>{line.text}</pre>;
          }

          if (line.kind === "environment") {
            return (
              <div className="midnight-environment-status" key={key}>
                <p className="midnight-response-label">
                  <strong>{line.timeLabel}</strong>
                  <span>{sceneSnapshot.time}</span>
                </p>
                <p className="midnight-response-label">
                  <strong>{line.sceneLabel}</strong>
                  <span>{sceneSnapshot.phaseLabel}</span>
                </p>
                <p className="is-muted">{line.note}</p>
              </div>
            );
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
  commandDraft,
  entries,
  showWelcome,
  outputRevision,
  onCommandDraftChange,
  onCommandExecute,
  onCommandKeyDown,
  onSuggestionExecute,
  sceneSnapshot,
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
                <TerminalResponseView
                  response={copy.responses[entry.command]}
                  sceneSnapshot={sceneSnapshot}
                />
              ) : null}
            </div>
          ))}
        </div>

        <div className="midnight-command-entry">
          <label className="midnight-command-label" htmlFor={inputId}>
            {copy.commandLabel}
          </label>
          <div className="midnight-command-input">
            <span aria-hidden="true">visitor@lkd:~$</span>
            <input
              id={inputId}
              name="command"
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
              type="button"
              aria-label={copy.executeLabel}
              onClick={() => onCommandExecute(commandDraft)}
            >
              ↵
            </button>
          </div>
          <p id={hintId} className="midnight-command-hint">
            {copy.commandHint}
          </p>
        </div>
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
  const [ambientEligible, setAmbientEligible] = useState(false);
  const [ambientPausedByUser, setAmbientPausedByUser] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ambientAssetsRequested, setAmbientAssetsRequested] = useState(false);
  const [ambientAssetsReady, setAmbientAssetsReady] = useState(false);
  const [automaticElapsed, setAutomaticElapsed] = useState(0);
  const [manualScene, setManualScene] = useState<"midnight" | "morning" | null>(null);
  const [coffeeReaction, setCoffeeReaction] = useState(false);
  const [catReaction, setCatReaction] = useState(false);
  const coffeeTimer = useRef<number | null>(null);
  const catTimer = useRef<number | null>(null);
  const ambientActive = ambientEligible && !ambientPausedByUser;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;

    const updateAmbientState = () => {
      setReducedMotion(motionQuery.matches);
      setAmbientEligible(
        inView && document.visibilityState === "visible" && !motionQuery.matches,
      );
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.08;
        updateAmbientState();
      },
      { threshold: [0, 0.08] },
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

  useEffect(() => {
    const root = rootRef.current;
    if (!root || ambientAssetsRequested) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setAmbientAssetsRequested(true);
      observer.disconnect();
    }, { rootMargin: "800px 0px", threshold: 0 });
    observer.observe(root);
    return () => observer.disconnect();
  }, [ambientAssetsRequested]);

  useEffect(() => {
    if (
      !ambientAssetsRequested
      || reducedMotion
      || ambientAssetsReady
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let cancelled = false;
    const sources = [
      "/assets/playground/living/midnight-ambient.webp",
      "/assets/playground/living/morning-ambient.webp",
      "/assets/playground/living/midnight-cat-rest.webp",
      "/assets/playground/living/midnight-cat-inhale.webp",
      "/assets/playground/living/morning-cat-rest.webp",
      "/assets/playground/living/morning-cat-inhale.webp",
      ...(["midnight", "morning"] as const).flatMap((scene) =>
        [0, 1, 2, 3].map((frame) =>
          `/assets/playground/living/${scene}-steam-${frame}.png`
        )
      ),
      "/assets/playground/living/keyboard-rgb-mask.png",
      "/assets/playground/living/mouse-rgb-mask.png",
    ];

    Promise.all(
      sources.map(async (source) => {
        const image = new window.Image();
        image.src = source;
        await image.decode();
      }),
    )
      .then(() => {
        if (!cancelled) setAmbientAssetsReady(true);
      })
      .catch(() => {
        // The approved static Midnight artwork remains the no-JavaScript/error fallback.
      });

    return () => {
      cancelled = true;
    };
  }, [ambientAssetsReady, ambientAssetsRequested, reducedMotion]);

  useEffect(() => {
    if (!ambientActive || manualScene) return;

    let lastTick = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick;
      lastTick = now;
      setAutomaticElapsed((elapsed) => {
        if (elapsed >= 45_000) {
          window.clearInterval(interval);
          return elapsed;
        }
        return Math.min(45_000, elapsed + delta);
      });
    }, 500);

    return () => window.clearInterval(interval);
  }, [ambientActive, manualScene]);

  useEffect(
    () => () => {
      if (coffeeTimer.current) window.clearTimeout(coffeeTimer.current);
      if (catTimer.current) window.clearTimeout(catTimer.current);
    },
    [],
  );

  const automaticProgress = Math.max(0, Math.min(1, (automaticElapsed - 25_000) / 20_000));
  const sceneProgress = manualScene === "morning"
    ? 1
    : manualScene === "midnight"
      ? 0
      : automaticProgress;
  const scenePhase: ScenePhase = sceneProgress <= 0
    ? "midnight"
    : sceneProgress >= 1
      ? "morning"
      : "transition";
  const transitionMinutes = Math.round(330 + sceneProgress * 45);
  const sceneTime = scenePhase === "midnight"
    ? "00:42"
    : scenePhase === "morning"
      ? "07:10"
      : `${String(Math.floor(transitionMinutes / 60)).padStart(2, "0")}:${String(transitionMinutes % 60).padStart(2, "0")}`;
  const sceneSnapshot: SceneSnapshot = {
    phase: scenePhase,
    phaseLabel: copy.sceneLabels[scenePhase],
    time: sceneTime,
  };

  const triggerCoffeeReaction = () => {
    if (coffeeTimer.current) window.clearTimeout(coffeeTimer.current);
    setCoffeeReaction(true);
    coffeeTimer.current = window.setTimeout(() => {
      setCoffeeReaction(false);
      coffeeTimer.current = null;
    }, 5_000);
  };

  const triggerCatReaction = () => {
    if (catTimer.current) window.clearTimeout(catTimer.current);
    setCatReaction(true);
    catTimer.current = window.setTimeout(() => {
      setCatReaction(false);
      catTimer.current = null;
    }, 2_800);
  };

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

    if (command === "coffee") triggerCoffeeReaction();
    if (command === "cat") triggerCatReaction();
    if (command === "sunrise") setManualScene("morning");
    if (command === "midnight" || command === "moon") setManualScene("midnight");

    setEntries((current) => [
      ...current,
      { id: nextEntryId.current++, raw, command },
    ].slice(-MAX_OUTPUT_ENTRIES));
    setAnnouncement(copy.responses[command].title);
    setOutputRevision((revision) => revision + 1);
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
    commandDraft,
    entries,
    showWelcome,
    outputRevision,
    onCommandDraftChange: updateDraft,
    onCommandExecute: executeCommand,
    onCommandKeyDown: handleKeyDown,
    onSuggestionExecute: executeCommand,
    sceneSnapshot,
  };

  const sceneStyle = {
    "--morning-progress": sceneProgress,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className="midnight-workspace"
      data-ambient={ambientActive ? "running" : "paused"}
      data-assets-ready={ambientAssetsReady ? "true" : "false"}
      data-coffee-reaction={coffeeReaction ? "active" : "idle"}
      data-cat-reaction={catReaction ? "active" : "idle"}
      data-scene={scenePhase}
      data-visible-seconds={Math.floor(automaticElapsed / 1_000)}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-manual-scene={manualScene ?? "automatic"}
      data-user-paused={ambientPausedByUser ? "true" : "false"}
      style={sceneStyle}
    >
      <div className="midnight-scene">
        <Image
          className="midnight-artwork midnight-static-artwork"
          src={manualScene === "morning" && reducedMotion
            ? "/assets/playground/living/morning-approved.webp"
            : "/assets/playground/living/midnight-approved.webp"}
          alt={copy.artworkAlt}
          width={1671}
          height={941}
          sizes="(max-width: 1100px) 100vw, min(100vw, 1671px)"
          unoptimized
        />

        {ambientAssetsReady ? (
          <div className="midnight-ambient-stage" aria-hidden="true">
            <Image
              className="midnight-artwork midnight-environment-image is-midnight"
              src="/assets/playground/living/midnight-ambient.webp"
              alt=""
              fill
              fetchPriority="high"
              loading="eager"
              sizes="(max-width: 1100px) 100vw, min(100vw, 1671px)"
              unoptimized
            />
            <Image
              className="midnight-artwork midnight-environment-image is-morning"
              src="/assets/playground/living/morning-ambient.webp"
              alt=""
              fill
              fetchPriority="low"
              loading="lazy"
              sizes="(max-width: 1100px) 100vw, min(100vw, 1671px)"
              unoptimized
            />

            {(["midnight", "morning"] as const).map((scene) => (
              <div className={`midnight-steam is-${scene}`} key={scene}>
                {[0, 1, 2, 3].map((frame) => (
                  <Image
                    key={frame}
                    className="midnight-steam-frame"
                    src={`/assets/playground/living/${scene}-steam-${frame}.png`}
                    alt=""
                    width={66}
                    height={128}
                    style={{ "--steam-frame": frame } as CSSProperties}
                    unoptimized
                  />
                ))}
              </div>
            ))}

            {(["midnight", "morning"] as const).map((scene) => (
              <div className={`midnight-cat is-${scene}`} key={scene}>
                <Image
                  className="midnight-cat-rest"
                  src={`/assets/playground/living/${scene}-cat-rest.webp`}
                  alt=""
                  width={127}
                  height={86}
                  unoptimized
                />
                <Image
                  className="midnight-cat-inhale"
                  src={`/assets/playground/living/${scene}-cat-inhale.webp`}
                  alt=""
                  width={127}
                  height={86}
                  unoptimized
                />
              </div>
            ))}

            <div className="midnight-keyboard-rgb" />
            <div className="midnight-mouse-rgb" />
            <div className="midnight-character-idle">
              <span className="midnight-character-eyelid" />
            </div>
            <div className="midnight-plant-motion">
              <span className="is-canopy-left" />
              <span className="is-vine-left" />
              <span className="is-canopy-center" />
              <span className="is-plant-desk" />
              <span className="is-canopy-right" />
            </div>
            <div className="midnight-window-accents is-midnight">
              <span className="midnight-cloud-drift" />
              <span className="is-star-one" />
              <span className="is-star-two" />
              <span className="is-star-three" />
              <span className="is-star-four" />
              <span className="is-star-five" />
              <span className="is-city-one" />
              <span className="is-city-two" />
              <span className="is-city-three" />
            </div>
            <div className="midnight-window-accents is-morning">
              <span className="morning-cloud-drift" />
              <span className="morning-bird-cover is-bird-one" />
              <span className="morning-bird-cover is-bird-two" />
              <span className="morning-bird is-bird-one" />
              <span className="morning-bird is-bird-two" />
            </div>
          </div>
        ) : null}

        <div className="midnight-desktop-overlay">
          <TerminalTitlebar copy={copy} />
          <TerminalSurface {...sharedSurfaceProps} />
        </div>
      </div>

        {ambientAssetsReady && !reducedMotion ? (
          <div className="midnight-ambient-toolbar">
            <button
              type="button"
              className="midnight-ambient-control"
              aria-label={ambientPausedByUser ? copy.resumeAmbient : copy.pauseAmbient}
              title={ambientPausedByUser ? copy.resumeAmbient : copy.pauseAmbient}
              onClick={() => setAmbientPausedByUser((paused) => !paused)}
            >
              {ambientPausedByUser
                ? <IconPlayerPlay aria-hidden="true" size={17} stroke={1.8} />
                : <IconPlayerPause aria-hidden="true" size={17} stroke={1.8} />}
            </button>
          </div>
        ) : null}

      <TerminalSurface {...sharedSurfaceProps} mobile />

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        <span key={outputRevision}>{announcement}</span>
      </p>
    </div>
  );
}
