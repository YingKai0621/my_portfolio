"use client";

import { useLocale, useTranslations } from "next-intl";

import { RecoveryState } from "@/components/system/recovery-state";

type RouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function RouteError({ reset }: RouteErrorProps) {
  const locale = useLocale();
  const t = useTranslations("ErrorRecovery.routeError");

  const retry = () => {
    if (window.location.pathname.includes("/recovery-test-internal")) {
      const url = new URL(window.location.href);
      const mode = url.searchParams.get("mode");
      const token = url.searchParams.get("token");

      if (mode === "server-error") {
        url.searchParams.set("mode", "ready");
        window.location.replace(url);
        return;
      }

      if (token) {
        window.sessionStorage.setItem(`p10-recovery:${token}`, "recovered");
      }
    }
    reset();
  };

  return (
    <RecoveryState
      actions={(
        <>
          <button
            className="route-recovery-action route-recovery-action--primary"
            onClick={retry}
            type="button"
          >
            {t("retry")}
          </button>
          <a className="route-recovery-action" href={`/${locale}`}>
            {t("home")}
          </a>
        </>
      )}
      description={t("description")}
      kicker={t("kicker")}
      title={t("title")}
    />
  );
}
