import { prisma } from "~/lib/db.server";
import { env } from "~/lib/env.server";
import { buildNovelJSON } from "~/lib/novel-build";
import {
  NovelJSONSchema,
  type Chapter,
  type NovelJSON,
} from "~/lib/schemas/novel";
import { generateChapter } from "~/services/ai/chapter.server";
import { generateOutline } from "~/services/ai/outline.server";
import { saveNovelJSON, updateNovelStatus } from "~/services/novel.server";
import { consumeNovelQuota } from "~/services/quota.server";
import { cleanChapterTitle } from "~/lib/utils";

const queue: string[] = [];
const active = new Set<string>();
let activeCount = 0;

const outlineQueue: string[] = [];
const outlineActive = new Set<string>();
let outlineActiveCount = 0;

// Server restart membuang job yang sedang berjalan; tandai PAUSED agar bisa dilanjutkan user.
void prisma.novel
  .updateMany({
    where: { status: { in: ["OUTLINING", "GENERATING"] } },
    data: { status: "PAUSED" },
  })
  .catch(() => {});

export function enqueueGeneration(novelId: string) {
  if (active.has(novelId) || queue.includes(novelId)) return false;
  queue.push(novelId);
  pump();
  return true;
}

export function isGenerating(novelId: string) {
  return active.has(novelId) || queue.includes(novelId);
}

export function enqueueOutline(novelId: string) {
  if (outlineActive.has(novelId) || outlineQueue.includes(novelId))
    return false;
  outlineQueue.push(novelId);
  pumpOutline();
  return true;
}

export function isOutlining(novelId: string) {
  return outlineActive.has(novelId) || outlineQueue.includes(novelId);
}

function pumpOutline() {
  while (
    outlineActiveCount < env.MAX_CONCURRENT_JOBS &&
    outlineQueue.length > 0
  ) {
    const novelId = outlineQueue.shift()!;
    outlineActive.add(novelId);
    outlineActiveCount += 1;

    void runOutline(novelId)
      .catch(() => markOutlineFailed(novelId, "Penyusunan kerangka gagal."))
      .finally(() => {
        outlineActive.delete(novelId);
        outlineActiveCount -= 1;
        pumpOutline();
      });
  }
}

async function markOutlineFailed(novelId: string, message: string) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel) return;
  await prisma.novel.update({
    where: { id: novelId },
    data: {
      status: "PAUSED",
      data: { ...(novel.data as Record<string, unknown>), error: message },
    },
  });
}

async function runOutline(novelId: string) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel || novel.status !== "OUTLINING") return;

  const current = NovelJSONSchema.parse(novel.data);

  let result;
  try {
    result = await generateOutline(current.meta);
  } catch (error) {
    await markOutlineFailed(
      novelId,
      error instanceof Error ? error.message : "Penyusunan kerangka gagal.",
    );
    return;
  }

  await saveNovelJSON(novelId, buildNovelJSON(current.meta, result));
  await updateNovelStatus(novelId, "DRAFT");
}

function pump() {
  while (activeCount < env.MAX_CONCURRENT_JOBS && queue.length > 0) {
    const novelId = queue.shift()!;
    active.add(novelId);
    activeCount += 1;

    void runNovel(novelId)
      .catch(() => updateNovelStatus(novelId, "PAUSED").catch(() => {}))
      .finally(() => {
        active.delete(novelId);
        activeCount -= 1;
        pump();
      });
  }
}

function upsertChapter(chapters: Chapter[], chapter: Chapter): Chapter[] {
  const next = chapters.filter((item) => item.number !== chapter.number);
  next.push(chapter);
  return next.sort((a, b) => a.number - b.number);
}

async function runNovel(novelId: string) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel || novel.status !== "GENERATING") return;

  let data = NovelJSONSchema.parse(novel.data);
  const outline = [...data.outline].sort((a, b) => a.number - b.number);

  for (const item of outline) {
    const done = data.chapters.some(
      (chapter) => chapter.number === item.number && chapter.status === "done",
    );
    if (done) continue;

    let result;
    try {
      result = await generateChapter({
        novel: data,
        chapterNumber: item.number,
      });
    } catch {
      await updateNovelStatus(novelId, "PAUSED");
      return;
    }

    // Kuota dipotong hanya saat bab pertama berhasil — gagal sebelum itu berarti belum terpotong.
    const hasAnyDone = data.chapters.some(
      (chapter) => chapter.status === "done",
    );
    if (!hasAnyDone) {
      const ok = await consumeNovelQuota(novel.userId);
      if (!ok) {
        await updateNovelStatus(novelId, "PAUSED");
        return;
      }
    }

    data = {
      ...data,
      chapters: upsertChapter(data.chapters, {
        number: item.number,
        title: cleanChapterTitle(result.title),
        summary: result.summary,
        paragraphs: result.paragraphs,
        status: "done",
        updatedAt: new Date().toISOString(),
      }),
    };
    await saveNovelJSON(novelId, data);
  }

  await updateNovelStatus(novelId, "COMPLETED");
}
