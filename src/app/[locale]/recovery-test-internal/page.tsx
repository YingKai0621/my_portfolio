import { notFound } from "next/navigation";

import { RecoveryTestFault } from "./recovery-test-fault";

type RecoveryTestPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";

export default async function RecoveryTestPage({ searchParams }: RecoveryTestPageProps) {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const query = await searchParams;
  const mode = typeof query.mode === "string" ? query.mode : "ready";
  const token = typeof query.token === "string" ? query.token : "default";

  return <RecoveryTestFault shouldThrow={mode === "error"} token={token} />;
}
