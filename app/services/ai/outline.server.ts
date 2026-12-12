import { generateText, Output } from "ai";
import { OutlineResultSchema, type OutlineResult } from "~/lib/schemas/ai";
import type { NovelMeta } from "~/lib/schemas/novel";
import { outlinePrompts } from "./prompts";
import { assertAiConfigured, model, taskSettings } from "./provider.server";

export async function generateOutline(meta: NovelMeta): Promise<OutlineResult> {
  assertAiConfigured();
  const { system, prompt } = outlinePrompts(meta);

  const { output } = await generateText({
    model,
    system,
    prompt,
    output: Output.object({ schema: OutlineResultSchema }),
    ...taskSettings("outline"),
  });

  return OutlineResultSchema.parse(output);
}
