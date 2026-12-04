import type { CSSProperties } from "react";

const activityLevels = [74, 42, 88, 56, 96, 68] as const;
const diagnosticLevels = [81, 63, 92, 48] as const;

function HudBars({ levels }: { levels: readonly number[] }) {
  return (
    <div className="s01-hud-bars">
      {levels.map((level, index) => (
        <span key={`${level}-${index}`} style={{ "--hud-level": `${level}%` } as CSSProperties} />
      ))}
    </div>
  );
}

/**
 * Development-only, deterministic graphics for the isolated S01 review.
 * The entire layer is decorative and intentionally absent from the accessibility tree.
 */
export function S01Hud() {
  return (
    <div className="s01-hud" aria-hidden="true">
      <svg className="s01-hud-field" viewBox="0 0 100 100" preserveAspectRatio="none">
        <g className="s01-hud-marker s01-hud-marker-a">
          <path d="M13 27h3m-1.5-1.5v3" />
          <rect x="13.9" y="26.4" width="1.2" height="1.2" transform="rotate(45 14.5 27)" />
        </g>
        <g className="s01-hud-marker s01-hud-marker-b">
          <path d="M79 22h4m-2-2v4" />
          <path d="M80 21l2 2m0-2-2 2" />
        </g>
        <g className="s01-hud-marker s01-hud-marker-c">
          <path d="M20 61h3m-1.5-1.5v3" />
          <rect x="20.9" y="60.4" width="1.2" height="1.2" transform="rotate(45 21.5 61)" />
        </g>
        <g className="s01-hud-marker s01-hud-marker-d s01-hud-rich-detail">
          <path d="M73 64h4m-2-2v4" />
          <circle cx="75" cy="64" r="1.3" />
        </g>
        <path className="s01-hud-bracket s01-hud-bracket-left" d="M2.4 18v-6h5M2.4 82v6h5" />
        <path className="s01-hud-bracket s01-hud-bracket-right s01-hud-rich-detail" d="M97.6 18v-6h-5M97.6 82v6h-5" />
        <g className="s01-hud-pixels">
          <path d="M0 35h.8v1.2H0zm1.4 2.1h.5v.8h-.5zm.9-5h.4v.6h-.4z" />
          <path d="M99.2 29h.8v1.2h-.8zm-1.1 2.2h.5v.8h-.5zm-.8-4.8h.4v.6h-.4z" />
          <path className="s01-hud-rich-detail" d="M0 69h1.5v.5H0zm2.1 1.4h.7v.45h-.7zm96.7-6h1.2v.5h-1.2zm-1.4 1.3h.6v.45h-.6z" />
        </g>
        <path className="s01-hud-guide s01-hud-rich-detail" d="M6 48h7m74 0h7M50 5v4m0 82v4" />
      </svg>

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
        <p>SYS STATUS</p>
        <strong>NOMINAL</strong>
        <div><span>CORE</span><b>ONLINE</b></div>
        <div><span>LINK</span><b>READY</b></div>
        <div><span>INPUT</span><b>ACTIVE</b></div>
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
        <HudBars levels={activityLevels} />
        <small>STATUS / NOMINAL</small>
      </div>

      <div className="s01-hud-group s01-hud-diagnostic" data-hud-group="diagnostics">
        <div className="s01-hud-heading-row"><p>DIAGNOSTICS</p><span>NOMINAL</span></div>
        <HudBars levels={diagnosticLevels} />
        <div className="s01-hud-diagnostic-meta"><span>SYNC · CORE</span><span>RENDER · INPUT</span></div>
      </div>
    </div>
  );
}
