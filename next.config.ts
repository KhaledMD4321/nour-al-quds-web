import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: https:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const CATEGORY_REDIRECTS: Array<[string, string]> = [
  ["6-alboly-broblyn", "nassar-ppr"],
  ["7-ppr-almaazol", "nassar-ppr-insulated"],
  ["3-alsrf-alabyd-110", "nassar-drainage-white"],
  ["5-alsrf-alabyd-114", "nassar-drainage-white"],
  ["8-srf-bgoan", "nassar-drainage-gasket"],
  ["9-srf-bgoan-pph", "nassar-drainage-gasket"],
  ["4-almoasyr", "nassar-pressure-pipes"],
  ["15-br", "egic-banninger-ppr"],
  ["24-sm", "egic-smarthome-pvc"],
  ["21-ks", "egic-kessel-drainage"],
  ["18-mp", "egic-pumps-connectors"],
  ["22-nc", "egic-pumps-connectors"],
  ["19-sg", "egic-adhesives-waterproofing"],
  ["20-sl", "egic-adhesives-waterproofing"],
  ["16-bu", "egic-adhesives-waterproofing"],
  ["11-alakhdr", "dimatherm-ppr-green"],
  ["12-abyd-110", "dimatherm-drainage-pvc"],
  ["13-moasyr-pvc", "dimatherm-drainage-pvc"],
  ["23-mx", "egic-concealed-mixers"],
  ["17-ft", "egic-flush-plates"],
];

const nextConfig: NextConfig = {
  // Standalone output (server.js + minimal node_modules) for VPS deployment.
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    return [
      ...CATEGORY_REDIRECTS.map(([oldSlug, sysSlug]) => ({
        source: `/categories/${oldSlug}`,
        destination: `/systems/${sysSlug}`,
        statusCode: 301 as const,
      })),
      { source: "/categories/:slug*", destination: "/systems", statusCode: 301 },
      { source: "/best-sellers", destination: "/systems", statusCode: 301 },
      { source: "/search", destination: "/systems", statusCode: 301 },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
