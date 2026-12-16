import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Preserve the starter kit's AGENTS.md; Next.js dev would append managed rules.
  agentRules: false,
  // IDE previews may open the local dev server through its loopback IP.
  allowedDevOrigins: ["127.0.0.1"],
};

export default withNextIntl(nextConfig);
