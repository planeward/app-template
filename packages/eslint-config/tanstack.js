import { createReactInternalConfig } from "./react-internal.js";

/** Config for TanStack Start (Vite) apps: React rules plus build-output ignores. */
export default createReactInternalConfig({
  ignores: [
    "node_modules/**",
    "dist/**",
    ".output/**",
    ".nitro/**",
    ".tanstack/**",
    ".vercel/**",
    ".wrangler/**",
    "src/routeTree.gen.ts",
    "*.js",
    "*.mjs",
  ],
});
