const { withGTConfig } = require("gt-next/config");

const dev = process.env.NODE_ENV !== 'production';
// The game never needs to reach outside its own server
const contentPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  `connect-src 'self' data: blob:${dev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** @type {import('next').NextConfig} */
const desktop = process.env.NEXT_PUBLIC_DESKTOP === '1';

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The desktop app ships plain files with no server, so its security policy
  // lives in src-tauri/tauri.conf.json instead of these headers
  ...(desktop
    ? { output: 'export', trailingSlash: true }
    : { headers: async () => [{ source: '/:path*', headers: securityHeaders }] }),
  reactCompiler: true,
  devIndicators: false, // the floating "N" badge covered the sidebar buttons
};

module.exports = withGTConfig(nextConfig);