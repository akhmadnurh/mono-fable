import { jsonError, requireUserJson } from "~/lib/api.server";
import { NovelJSONSchema } from "~/lib/schemas/novel";
import { enqueueGeneration } from "~/services/generation/runner.server";
import { getNovelForUser, updateNovelStatus } from "~/services/novel.server";

export async function action({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  if (request.method !== "POST") return jsonError("Method not allowed", 405);
  const user = await requireUserJson(request);
  const novel = await getNovelForUser(params.id, user);
  if (!novel) return jsonError("Novel tidak ditemukan.", 404);

  if (novel.status === "COMPLETED") {
    return jsonError("Novel sudah selesai.", 409);
  }

  if (novel.status === "OUTLINING") {
    return jsonError("Kerangka masih disusun. Tunggu sebentar.", 409);
  }

  if (novel.status === "GENERATING") {
    enqueueGeneration(novel.id);
    return Response.json({ ok: true, status: "GENERATING" });
  }

  const data = NovelJSONSchema.parse(novel.data);
  const hasDoneChapter = data.chapters.some(
    (chapter) => chapter.status === "done",
  );
  const quotaEmpty =
    user.role !== "ADMIN" && user.novelQuota === 0 && !hasDoneChapter;

  if (quotaEmpty) {
    return jsonError(
      "Kuota habis. Hubungi admin untuk menambah slot generate.",
      402,
    );
  }

  await updateNovelStatus(novel.id, "GENERATING");
  enqueueGeneration(novel.id);

  return Response.json({ ok: true, status: "GENERATING" });
}
