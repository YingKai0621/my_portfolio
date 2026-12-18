"use client";

import { useTranslations } from "next-intl";

type RecoveryTestFaultProps = {
  shouldThrow: boolean;
  token: string;
};

export function RecoveryTestFault({ shouldThrow, token }: RecoveryTestFaultProps) {
  const t = useTranslations("ErrorRecovery.test");

  if (
    shouldThrow &&
    typeof window !== "undefined" &&
    window.sessionStorage.getItem(`p10-recovery:${token}`) !== "recovered"
  ) {
    throw new Error("Controlled P10.3 route recovery fault");
  }

  return (
    <main className="route-recovery" id="main-content">
      <section aria-labelledby="recovery-test-title" className="route-recovery-content">
        <p className="route-recovery-kicker">{t("kicker")}</p>
        <h1 id="recovery-test-title">{t("title")}</h1>
        <p className="route-recovery-description">{t("description")}</p>
      </section>
    </main>
  );
}
