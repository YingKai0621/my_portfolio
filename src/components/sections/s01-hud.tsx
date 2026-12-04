import type { CSSProperties } from "react";

const activityLevels = [34, 58, 46, 76, 52, 88, 63, 42, 71, 96, 56, 82, 48, 68, 91, 61, 39, 74, 53, 86, 66, 44, 79, 57, 92, 64, 49, 72] as const;
const diagnosticTracks = [
  ["SYNC", 82],
  ["CORE", 94],
  ["RENDER", 71],
  ["INPUT", 88],
  ["LINK", 76],
] as const;
const fragmentClasses = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"] as const;

function ActivityBars() {
  return (
    <div className="s01-hud-activity-bars">
      {activityLevels.map((level, index) => (
        <span key={`${level}-${index}`} style={{ "--hud-level": `${level}%` } as CSSProperties} />
      ))}
    </div>
  );
}

function HudMarker({ className, kind }: { className: string; kind: "crosshair" | "diamond" | "reticle" }) {
  return (
    <svg className={`s01-hud-marker ${className}`} viewBox="0 0 32 32">
      {kind === "diamond" && (
        <>
          <path className="s01-hud-marker-fill" d="M16 7 25 16 16 25 7 16Z" />
          <path d="M16 1v6M16 25v6M1 16h6M25 16h6" />
        </>
      )}
      {kind === "crosshair" && (
        <>
          <path d="M16 1v30M1 16h30M7 7l18 18M25 7 7 25" />
          <circle cx="16" cy="16" r="3" />
        </>
      )}
      {kind === "reticle" && (
        <>
          <circle cx="16" cy="16" r="9" />
          <path d="M16 1v8M16 23v8M1 16h8M23 16h8" />
        </>
      )}
    </svg>
  );
}

/**
 * Development-only, deterministic graphics for the isolated S01 review.
 * The entire layer is decorative and intentionally absent from the accessibility tree.
 */
export function S01Hud() {
  return (
    <div className="s01-hud" aria-hidden="true">
      <div className="s01-hud-fragments">
        {fragmentClasses.map((fragment) => <span className={`s01-hud-fragment s01-hud-fragment-${fragment}`} key={fragment} />)}
      </div>
      <div className="s01-hud-registration">
        <HudMarker className="s01-hud-marker-a" kind="diamond" />
        <HudMarker className="s01-hud-marker-b" kind="crosshair" />
        <HudMarker className="s01-hud-marker-c" kind="diamond" />
        <HudMarker className="s01-hud-marker-d s01-hud-rich-detail" kind="reticle" />
        <span className="s01-hud-bracket s01-hud-bracket-left" />
        <span className="s01-hud-bracket s01-hud-bracket-right s01-hud-rich-detail" />
        <span className="s01-hud-guide s01-hud-guide-left s01-hud-rich-detail" />
        <span className="s01-hud-guide s01-hud-guide-right s01-hud-rich-detail" />
      </div>

      <div className="s01-hud-group s01-hud-init" data-hud-group="system-initialization">
        <p className="s01-hud-kicker"><span>01</span> SYSTEM INITIALIZATION</p>
        <div className="s01-hud-rule" />
        <dl>
          <div><dt>CORE SYSTEM</dt><dd>ONLINE</dd></div>
          <div><dt>INTERFACE</dt><dd>READY</dd></div>
          <div className="s01-hud-expanded"><dt>SENSORS</dt><dd>ACTIVE</dd></div>
          <div className="s01-hud-expanded"><dt>RENDER SYSTEM</dt><dd>STANDBY</dd></div>
        </dl>
      </div>

      <div className="s01-hud-group s01-hud-signal" data-hud-group="signal-status">
        <div className="s01-hud-heading-row"><p>SIGNAL STATUS</p><strong>ONLINE</strong></div>
        <svg viewBox="0 0 220 44" preserveAspectRatio="none">
          <path className="s01-hud-wave-baseline" d="M0 24H220" />
          <path className="s01-hud-wave" d="M0 24h18l6-3 7 6 8-4 7 1 8-10 8 20 8-12 8 2 7-5 8 8 8-4 8 1 7-8 8 14 8-7 7 1 8-4 8 6 8-2h36" />
        </svg>
        <div className="s01-hud-signal-meta"><span>INTERFACE / READY</span><span>LINK / STABLE</span></div>
      </div>

      <div className="s01-hud-group s01-hud-unit" data-hud-group="unit-identifier">
        <span>UNIT ID</span>
        <strong>LKD-01</strong>
        <small>CLASS / ENGINEER</small>
        <small>STATUS / ACTIVE</small>
      </div>

      <div className="s01-hud-group s01-hud-system" data-hud-group="system-status">
        <div className="s01-hud-heading-row"><p>SYS_STATUS</p><strong>NOMINAL</strong></div>
        <svg viewBox="0 0 180 28" preserveAspectRatio="none">
          <path className="s01-hud-wave-baseline" d="M0 15H180" />
          <path className="s01-hud-system-wave" d="M0 15h57l7-1 5 2 6-1 5-7 5 14 6-9 6 2 6-3 6 4 7-1h64" />
        </svg>
        <small>SIGNAL / STABLE</small>
      </div>

      <div className="s01-hud-group s01-hud-core" data-hud-group="core-indicator">
        <svg viewBox="0 0 100 100">
          <circle className="s01-hud-core-track" cx="50" cy="50" r="40" />
          <circle className="s01-hud-core-value" cx="50" cy="50" r="40" pathLength="100" />
          <path d="M50 4v10M50 86v10M4 50h10M86 50h10" />
        </svg>
        <div><span>CORE</span><strong>LIVE</strong><small>ACTIVE</small></div>
      </div>

      <div className="s01-hud-group s01-hud-activity" data-hud-group="activity-bars">
        <div className="s01-hud-heading-row"><p>SYSTEM ACTIVITY</p><span>NOMINAL</span></div>
        <ActivityBars />
        <small>STATUS / NOMINAL</small>
      </div>

      <div className="s01-hud-group s01-hud-diagnostic" data-hud-group="diagnostics">
        <div className="s01-hud-heading-row"><p>DIAGNOSTICS</p><span>NOMINAL</span></div>
        <div className="s01-hud-diagnostic-tracks">
          {diagnosticTracks.map(([label, level]) => (
            <div className="s01-hud-diagnostic-track" key={label}>
              <span>{label}</span>
              <i><b style={{ "--hud-level": `${level}%` } as CSSProperties} /></i>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
