import { presetForGenre } from "~/components/cover/presets";
import type { OutlineResult } from "~/lib/schemas/ai";
import {
  NovelJSONSchema,
  type NovelJSON,
  type NovelMeta,
} from "~/lib/schemas/novel";
import { cleanChapterTitle } from "~/lib/utils";

const DEFAULT_PREFS = {
  pageSize: "A5" as const,
  font: "serif" as const,
  includeSynopsis: true,
  includeToc: true,
};

// Placeholder valid agar semua parser (library, status) tetap bisa membaca novel
// selama status OUTLINING, sebelum hasil AI masuk.
export function placeholderNovel(meta: NovelMeta): NovelJSON {
  const preset = presetForGenre(meta.genre);

  return NovelJSONSchema.parse({
    meta,
    title: "Kerangka sedang disusun",
    synopsis: "AI sedang menyusun judul, sinopsis, dan outline bab.",
    storyBible: {
      characters: [
        {
          name: "Menyusun…",
          role: "Menyusun…",
          description: "Menyusun…",
        },
      ],
      worldbuilding: "Menyusun…",
      notes: "Menyusun…",
    },
    outline: [],
    chapters: [],
    cover: { preset: preset.id, palette: preset.palettes[0].id },
    pdfPrefs: { ...DEFAULT_PREFS },
  });
}

export function buildNovelJSON(
  meta: NovelMeta,
  result: OutlineResult,
): NovelJSON {
  const preset = presetForGenre(meta.genre);

  return NovelJSONSchema.parse({
    meta,
    title: result.title,
    synopsis: result.synopsis,
    storyBible: result.storyBible,
    outline: result.outline.map((item) => ({
      ...item,
      title: cleanChapterTitle(item.title),
    })),
    chapters: [],
    cover: { preset: preset.id, palette: preset.palettes[0].id },
    pdfPrefs: { ...DEFAULT_PREFS },
  });
}
