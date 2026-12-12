import { z } from "zod";
import { ChapterOutlineSchema, StoryBibleSchema } from "~/lib/schemas/novel";

export const OutlineResultSchema = z.object({
  title: z.string().min(1),
  synopsis: z.string().min(1),
  storyBible: StoryBibleSchema,
  outline: z.array(ChapterOutlineSchema).min(1),
});

export const ChapterResultSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(3),
});

export type OutlineResult = z.infer<typeof OutlineResultSchema>;
export type ChapterResult = z.infer<typeof ChapterResultSchema>;
