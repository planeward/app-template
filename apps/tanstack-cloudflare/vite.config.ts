import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // The dev server answers only `localhost` by default. If you reach it through
  // a tunnel (docs/going-live.md), for the app UI or only for webhooks, list the
  // tunnel hostname(s), comma-separated.
  const allowedHosts = (
    loadEnv(mode, process.cwd(), "").ALLOWED_DEV_ORIGINS ?? ""
  )
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean);

  return {
    resolve: { tsconfigPaths: true },
    server: { allowedHosts },
    // No `X-Frame-Options` or restrictive CSP `frame-ancestors` anywhere: this
    // app runs in an iframe on any Planeward community host.
    plugins: [
      // Runs the server build (and `vite dev`) in workerd, the Workers runtime.
      cloudflare({ viteEnvironment: { name: "ssr" } }),
      tailwindcss(),
      tanstackStart({
        // Secrets and server-only helpers must never reach the browser bundle.
        importProtection: {
          client: {
            specifiers: ["@repo/planeward/server", "@repo/planeward/env"],
          },
        },
      }),
      viteReact(),
    ],
  };
});
