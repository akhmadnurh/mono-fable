import { z } from "zod";

try {
  process.loadEnvFile();
} catch {
  // production: env disediakan platform
}

const optionalNumber = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.coerce.number().optional(),
);

const optionalString = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.string().optional(),
);

const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(16),
  AI_BASE_URL: z.string().min(1).default("https://api.openai.com/v1"),
  AI_API_KEY: z.string().default(""),
  AI_MODEL: z.string().default("gpt-4o-mini"),
  AI_SESSION_ID: optionalString,
  AI_USER_AGENT: z.string().min(1).default("mono-fable/0.1"),
  AI_TEMPERATURE: z.coerce.number().min(0).max(2).default(0.8),
  AI_TOP_P: optionalNumber,
  AI_MAX_RETRIES: z.coerce.number().int().min(0).default(2),
  AI_TIMEOUT_MS: z.coerce.number().int().min(1000).default(120_000),
  MAX_CHAPTER_REGEN: z.coerce.number().int().min(0).default(5),
  MAX_CONCURRENT_JOBS: z.coerce.number().int().min(1).default(2),
  ADMIN_WA_URL: z.string().default(""),
  ADMIN_TELEGRAM_URL: z.string().default(""),
  ADMIN_EMAIL: z.string().default(""),
  ADMIN_PASSWORD: z.string().default(""),
});

export const env = EnvSchema.parse(process.env);
