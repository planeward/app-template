import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
  // Lets `vite build` and CI run without a database.
  skipValidation: process.env.SKIP_ENV_VALIDATION === "1",
});
