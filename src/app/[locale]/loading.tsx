"use client";

import { useTranslations } from "next-intl";

import { RecoveryState } from "@/components/system/recovery-state";

export default function Loading() {
  const t = useTranslations("ErrorRecovery.loading");

  return (
    <RecoveryState
      description={t("description")}
      kicker={t("kicker")}
      progressLabel={t("progressLabel")}
      title={t("title")}
    />
  );
}
