import { jsonError, requireUserJson } from "~/lib/api.server";
import { env } from "~/lib/env.server";
import { NovelJSONSchema } from "~/lib/schemas/novel";
import { getNovelForUser } from "~/services/novel.server";

export async function loader({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  const user = await requireUserJson(request);
  const novel = await getNovelForUser(params.id, user);
  if (!novel) return jsonError("Novel tidak ditemukan.", 404);

  const data = NovelJSONSchema.parse(novel.data);
  const raw = novel.data as Record<string, unknown>;
  const error = typeof raw.error === "string" ? raw.error : undefined;

  return Response.json({
    status: novel.status,
    regenUsed: novel.regenUsed,
    maxRegen: env.MAX_CHAPTER_REGEN,
    error,
    chapters: data.outline.map((outline) => {
      const chapter = data.chapters.find(
        (item) => item.number === outline.number,
      );
      return {
        number: outline.number,
        title: outline.title,
        status: chapter?.status === "done" ? "done" : "pending",
      };
    }),
  });
}
