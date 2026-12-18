import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

import { RecoveryState } from "@/components/system/recovery-state";

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations("ErrorRecovery.notFound");

  return (
    <RecoveryState
      actions={(
        <Link className="route-recovery-action route-recovery-action--primary" href={`/${locale}`}>
          {t("home")}
        </Link>
      )}
      description={t("description")}
      kicker={t("kicker")}
      title={t("title")}
    />
  );
}
