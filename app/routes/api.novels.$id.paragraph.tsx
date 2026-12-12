import { jsonError, requireUserJson } from "~/lib/api.server";
import { NovelJSONSchema } from "~/lib/schemas/novel";
import { getNovelForUser, saveNovelJSON } from "~/services/novel.server";

export async function action({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  if (request.method !== "PATCH") return jsonError("Method not allowed", 405);
  const user = await requireUserJson(request);
  const novel = await getNovelForUser(params.id, user);
  if (!novel) return jsonError("Novel tidak ditemukan.", 404);

  const body = (await request.json().catch(() => null)) as {
    chapterNumber?: unknown;
    paragraphIndex?: unknown;
    text?: unknown;
  } | null;

  const chapterNumber = Number(body?.chapterNumber);
  const paragraphIndex = Number(body?.paragraphIndex);
  const text = String(body?.text ?? "").trim();

  if (
    !Number.isInteger(chapterNumber) ||
    !Number.isInteger(paragraphIndex) ||
    paragraphIndex < 0 ||
    !text
  ) {
    return jsonError("Data paragraf tidak valid.");
  }

  const data = NovelJSONSchema.parse(novel.data);
  const chapter = data.chapters.find(
    (item) => item.number === chapterNumber && item.status === "done",
  );
  if (!chapter || paragraphIndex >= chapter.paragraphs.length) {
    return jsonError("Paragraf tidak ditemukan.", 404);
  }

  chapter.paragraphs[paragraphIndex] = text;
  chapter.updatedAt = new Date().toISOString();

  await saveNovelJSON(novel.id, NovelJSONSchema.parse(data));
  return Response.json({ ok: true });
}
