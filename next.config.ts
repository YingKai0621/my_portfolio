import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Preserve the starter kit's AGENTS.md; Next.js dev would append managed rules.
  agentRules: false,
  // IDE previews may open the local dev server through its loopback IP.
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [
      {
        source: "/assets/hero/mecha-aa69672c.glb",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
