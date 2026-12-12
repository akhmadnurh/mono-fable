import { jsonError, requireUserJson } from "~/lib/api.server";
import { env } from "~/lib/env.server";
import { NovelJSONSchema } from "~/lib/schemas/novel";
import { cleanChapterTitle } from "~/lib/utils";
import { regenerateChapter } from "~/services/ai/chapter.server";
import {
  getNovelForUser,
  saveNovelJSON,
  tryConsumeRegen,
} from "~/services/novel.server";

export async function action({
  request,
  params,
}: {
  request: Request;
  params: { id: string; num: string };
}) {
  if (request.method !== "POST") return jsonError("Method not allowed", 405);
  const user = await requireUserJson(request);
  const novel = await getNovelForUser(params.id, user);
  if (!novel) return jsonError("Novel tidak ditemukan.", 404);

  const chapterNumber = Number(params.num);
  if (!Number.isInteger(chapterNumber) || chapterNumber < 1) {
    return jsonError("Nomor bab tidak valid.");
  }

  const body = await request.json().catch(() => null);
  const instruction = String(
    (body as { instruction?: unknown } | null)?.instruction ?? "",
  ).trim();
  if (instruction.length < 3) {
    return jsonError("Tulis instruksi tambahan minimal 3 karakter.");
  }

  const data = NovelJSONSchema.parse(novel.data);
  const target = data.chapters.find(
    (chapter) => chapter.number === chapterNumber && chapter.status === "done",
  );
  if (!target) return jsonError("Bab belum ada atau belum selesai.", 409);

  const isAdmin = user.role === "ADMIN";
  if (!isAdmin && novel.regenUsed >= env.MAX_CHAPTER_REGEN) {
    return jsonError(
      `Kuota regenerate habis (${novel.regenUsed}/${env.MAX_CHAPTER_REGEN}).`,
      429,
    );
  }

  let result;
  try {
    result = await regenerateChapter({
      novel: data,
      chapterNumber,
      instruction,
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Regenerate gagal.",
      502,
    );
  }

  if (!isAdmin) {
    const consumed = await tryConsumeRegen(novel.id, env.MAX_CHAPTER_REGEN);
    if (!consumed) {
      return jsonError("Kuota regenerate habis.", 429);
    }
  }

  const updated = {
    ...data,
    chapters: data.chapters.map((chapter) =>
      chapter.number === chapterNumber
        ? {
            ...chapter,
            title: cleanChapterTitle(result.title),
            summary: result.summary,
            paragraphs: result.paragraphs,
            updatedAt: new Date().toISOString(),
          }
        : chapter,
    ),
  };

  await saveNovelJSON(novel.id, NovelJSONSchema.parse(updated));

  return Response.json({
    chapter: updated.chapters.find(
      (chapter) => chapter.number === chapterNumber,
    ),
    regenUsed: novel.regenUsed + (isAdmin ? 0 : 1),
    maxRegen: env.MAX_CHAPTER_REGEN,
  });
}
