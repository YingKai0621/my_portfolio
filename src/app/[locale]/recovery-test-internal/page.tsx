import { notFound } from "next/navigation";

import { RecoveryTestFault } from "./recovery-test-fault";

type RecoveryTestPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";

export default async function RecoveryTestPage({ searchParams }: RecoveryTestPageProps) {
  const productionValidationEnabled = process.env.P11_VALIDATION_MODE === "1";
  if (process.env.NODE_ENV !== "development" && !productionValidationEnabled) {
    notFound();
  }

  const query = await searchParams;
  const mode = typeof query.mode === "string" ? query.mode : "ready";
  const token = typeof query.token === "string" ? query.token : "default";

  if (mode === "server-error") {
    throw new Error("Controlled P11 production route recovery fault");
  }

  return <RecoveryTestFault shouldThrow={mode === "error"} token={token} />;
}
