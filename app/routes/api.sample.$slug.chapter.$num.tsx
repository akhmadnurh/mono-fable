import { jsonError } from "~/lib/api.server";
import { NovelJSONSchema } from "~/lib/schemas/novel";
import { getPublicNovelBySlug } from "~/services/novel.server";

export async function loader({
  params,
}: {
  params: { slug: string; num: string };
}) {
  const novel = await getPublicNovelBySlug(params.slug);
  if (!novel) return jsonError("Sample tidak ditemukan.", 404);

  const data = NovelJSONSchema.parse(novel.data);
  const number = Number(params.num);
  const chapter = data.chapters.find(
    (item) => item.number === number && item.status === "done",
  );

  if (!chapter) return jsonError("Bab tidak ditemukan.", 404);

  return Response.json(chapter);
}
