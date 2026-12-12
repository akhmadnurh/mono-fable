import { createOpenAI } from "@ai-sdk/openai";
import { env } from "~/lib/env.server";

// opencode Go mewajibkan header sesi untuk routing & prompt cache.
const isOpencode = env.AI_BASE_URL.includes("opencode.ai");
const sessionId =
  env.AI_SESSION_ID ?? (isOpencode ? crypto.randomUUID() : undefined);

const provider = createOpenAI({
  baseURL: env.AI_BASE_URL,
  apiKey: env.AI_API_KEY || "not-configured",
  headers: {
    "User-Agent": env.AI_USER_AGENT,
    ...(sessionId ? { "x-opencode-session": sessionId } : {}),
  },
});

export const model = provider(env.AI_MODEL);

type Task = "outline" | "chapter" | "regenerate";

// Preset temperature per tugas: outline lebih deterministik, regenerate lebih variatif.
export function taskSettings(task: Task) {
  const base = env.AI_TEMPERATURE;
  const temperature =
    task === "outline"
      ? Math.max(0, base - 0.1)
      : task === "regenerate"
        ? Math.min(2, base + 0.1)
        : base;

  return {
    temperature,
    topP: env.AI_TOP_P,
    maxRetries: env.AI_MAX_RETRIES,
    abortSignal: AbortSignal.timeout(env.AI_TIMEOUT_MS),
  };
}

export function assertAiConfigured() {
  if (!env.AI_API_KEY) {
    throw new Error(
      "AI_API_KEY belum dikonfigurasi. Isi AI_API_KEY di .env untuk mengaktifkan generasi.",
    );
  }
}
