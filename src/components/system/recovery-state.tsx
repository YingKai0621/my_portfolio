import type { ReactNode } from "react";

type RecoveryStateProps = {
  actions?: ReactNode;
  description: string;
  kicker: string;
  progressLabel?: string;
  title: string;
};

export function RecoveryState({
  actions,
  description,
  kicker,
  progressLabel,
  title,
}: RecoveryStateProps) {
  return (
    <main
      aria-busy={progressLabel ? "true" : undefined}
      className="route-recovery"
      id="main-content"
    >
      <div aria-hidden="true" className="route-recovery-grid" />
      <section aria-labelledby="route-recovery-title" className="route-recovery-content">
        {progressLabel ? (
          <progress
            aria-label={progressLabel}
            className="route-recovery-progress"
          />
        ) : (
          <span aria-hidden="true" className="route-recovery-mark" />
        )}
        <p className="route-recovery-kicker">{kicker}</p>
        <h1 id="route-recovery-title">{title}</h1>
        <p className="route-recovery-description">{description}</p>
        {actions ? <div className="route-recovery-actions">{actions}</div> : null}
      </section>
    </main>
  );
}
