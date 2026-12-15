"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

type CommandCopy = {
  command: string;
  description: string;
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
  previewOnly: string;
  commands: CommandCopy[];
};

type MidnightWorkspaceProps = {
  copy: MidnightWorkspaceCopy;
};

type TerminalSurfaceProps = {
  copy: MidnightWorkspaceCopy;
  commandDraft: string;
  onCommandDraftChange: (value: string) => void;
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

function TerminalSurface({
  copy,
  commandDraft,
  onCommandDraftChange,
  mobile = false,
}: TerminalSurfaceProps) {
  const inputId = useId();
  const hintId = useId();

  return (
    <div className={mobile ? "midnight-mobile-terminal" : "midnight-terminal"}>
      {mobile ? <TerminalTitlebar copy={copy} mobile /> : null}

      <div className="midnight-terminal-body">
        <div className="midnight-terminal-output" aria-label={copy.commandsLabel} tabIndex={0}>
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
                    onClick={() => onCommandDraftChange(item.command)}
                  >
                    {item.command}
                  </button>
                </dt>
                <dd>{item.description}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="midnight-command-entry">
          <div className="midnight-command-meta">
            <label htmlFor={inputId}>{copy.commandLabel}</label>
            <span>{copy.previewOnly}</span>
          </div>
          <div className="midnight-command-input">
            <span aria-hidden="true">visitor@lkd:~$</span>
            <input
              id={inputId}
              value={commandDraft}
              onChange={(event) => onCommandDraftChange(event.target.value)}
              aria-describedby={hintId}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
            />
            <span className="midnight-cursor" aria-hidden="true" />
          </div>
          <p id={hintId} className="midnight-command-hint">
            {copy.commandHint}
          </p>
        </div>
      </div>
    </div>
  );
}

export function MidnightWorkspace({ copy }: MidnightWorkspaceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [commandDraft, setCommandDraft] = useState("");
  const [ambientActive, setAmbientActive] = useState(false);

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
          sizes="(max-width: 700px) 100vw, min(100vw, 1671px)"
          unoptimized
        />

        <div className="midnight-desktop-overlay">
          <TerminalTitlebar copy={copy} />
          <TerminalSurface
            copy={copy}
            commandDraft={commandDraft}
            onCommandDraftChange={setCommandDraft}
          />
        </div>
      </div>

      <TerminalSurface
        copy={copy}
        commandDraft={commandDraft}
        onCommandDraftChange={setCommandDraft}
        mobile
      />
    </div>
  );
}
