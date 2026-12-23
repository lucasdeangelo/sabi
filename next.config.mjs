// O navegador só fala com o próprio app; a única página de fora é o player do YouTube.
// 'unsafe-inline' em script: o Next grava os dados da página em scripts sem arquivo.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${process.env.NODE_ENV === "development" ? " ws:" : ""}`,
  "frame-src https://www.youtube-nocookie.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Self-contained server for the Docker image (deploy/compose.yaml).
  output: "standalone",
  poweredByHeader: false,
  headers: async () => [{
    source: "/:path*",
    headers: [
      { key: "Content-Security-Policy", value: csp },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      // Só vale quando a página chega por HTTPS (túnel); na rede local o navegador ignora.
      { key: "Strict-Transport-Security", value: "max-age=31536000" },
    ],
  }],
  // Edital ou trilha em arquivo: até 8 MB (ver MAX_ARQUIVO).
  // staleTimes: por quanto tempo, em segundos, uma tela já aberta reabre na hora, sem perguntar ao servidor.
  // Toda ação que grava algo joga essas cópias fora (ver lib/server/mudou.ts e components/envios.tsx).
  experimental: { serverActions: { bodySizeLimit: "9mb" }, staleTimes: { dynamic: 60, static: 180 } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
