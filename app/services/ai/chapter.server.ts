import { generateText, Output } from "ai";
import { ChapterResultSchema, type ChapterResult } from "~/lib/schemas/ai";
import type { NovelJSON } from "~/lib/schemas/novel";
import { chapterPrompts, regeneratePrompts } from "./prompts";
import { assertAiConfigured, model, taskSettings } from "./provider.server";

export async function generateChapter(input: {
  novel: NovelJSON;
  chapterNumber: number;
}): Promise<ChapterResult> {
  assertAiConfigured();
  const { system, prompt } = chapterPrompts(input.novel, input.chapterNumber);

  const { output } = await generateText({
    model,
    system,
    prompt,
    output: Output.object({ schema: ChapterResultSchema }),
    ...taskSettings("chapter"),
  });

  return ChapterResultSchema.parse(output);
}

export async function regenerateChapter(input: {
  novel: NovelJSON;
  chapterNumber: number;
  instruction: string;
}): Promise<ChapterResult> {
  assertAiConfigured();
  const { system, prompt } = regeneratePrompts(
    input.novel,
    input.chapterNumber,
    input.instruction,
  );

  const { output } = await generateText({
    model,
    system,
    prompt,
    output: Output.object({ schema: ChapterResultSchema }),
    ...taskSettings("regenerate"),
  });

  return ChapterResultSchema.parse(output);
}
