import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Without this, `next dev` appends upgrade instructions for coding agents to AGENTS.md and
  // leaves every contributor with an uncommitted change.
  experimental: { agentUpgrade: false },
};

export default nextConfig;
