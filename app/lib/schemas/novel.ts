import { z } from "zod";

export const CharacterSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  description: z.string().min(1),
});

export const StoryBibleSchema = z.object({
  characters: z.array(CharacterSchema).min(1),
  worldbuilding: z.string().min(1),
  notes: z.string().min(1),
});

export const ChapterOutlineSchema = z.object({
  number: z.number().int().positive(),
  title: z.string().min(1),
  summary: z.string().min(1),
});

export const ChapterSchema = z.object({
  number: z.number().int().positive(),
  title: z.string().min(1),
  summary: z.string(),
  paragraphs: z.array(z.string()).min(1),
  status: z.enum(["pending", "done"]),
  updatedAt: z.string().optional(),
});

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.url("URL gambar tidak valid.").optional(),
);

export const CoverConfigSchema = z.object({
  preset: z.string().min(1),
  palette: z.string().min(1),
  customColors: z
    .object({
      primary: z.string(),
      secondary: z.string(),
      accent: z.string(),
    })
    .optional(),
  backgroundImageUrl: optionalUrl,
  titleOverride: z.string().max(160).optional(),
  authorName: z.string().max(80).optional(),
});

export const PdfPrefsSchema = z.object({
  pageSize: z.enum(["A5", "A4"]),
  font: z.enum(["serif", "sans"]),
  includeSynopsis: z.boolean(),
  includeToc: z.boolean(),
});

export const NovelMetaSchema = z.object({
  premise: z.string(),
  genre: z.string(),
  style: z.string(),
  chapterCount: z.number().int(),
  chapterLength: z.enum(["short", "medium", "long"]),
  language: z.enum(["id", "en"]).default("id"),
});

export const NovelJSONSchema = z.object({
  meta: NovelMetaSchema,
  title: z.string(),
  synopsis: z.string(),
  storyBible: StoryBibleSchema,
  outline: z.array(ChapterOutlineSchema),
  chapters: z.array(ChapterSchema),
  cover: CoverConfigSchema,
  pdfPrefs: PdfPrefsSchema,
});

export type NovelJSON = z.infer<typeof NovelJSONSchema>;
export type NovelMeta = z.infer<typeof NovelMetaSchema>;
export type Chapter = z.infer<typeof ChapterSchema>;
export type ChapterOutline = z.infer<typeof ChapterOutlineSchema>;
export type StoryBible = z.infer<typeof StoryBibleSchema>;
export type CoverConfig = z.infer<typeof CoverConfigSchema>;
export type PdfPrefs = z.infer<typeof PdfPrefsSchema>;
export type Character = z.infer<typeof CharacterSchema>;
