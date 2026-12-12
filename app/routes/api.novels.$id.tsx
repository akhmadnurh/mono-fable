import { jsonError, requireUserJson } from "~/lib/api.server";
import { NovelJSONSchema } from "~/lib/schemas/novel";
import { enqueueOutline } from "~/services/generation/runner.server";
import {
  deleteNovel,
  getNovelForUser,
  saveNovelJSON,
  updateNovelStatus,
} from "~/services/novel.server";

const PatchSchema = NovelJSONSchema.pick({
  title: true,
  synopsis: true,
  storyBible: true,
  outline: true,
  cover: true,
  pdfPrefs: true,
}).partial();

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

  return Response.json({
    status: novel.status,
    novel: NovelJSONSchema.parse(novel.data),
  });
}

export async function action({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  const user = await requireUserJson(request);
  const novel = await getNovelForUser(params.id, user);
  if (!novel) return jsonError("Novel tidak ditemukan.", 404);

  if (request.method === "DELETE") {
    await deleteNovel(novel.id);
    return Response.json({ ok: true });
  }

  if (request.method === "POST") {
    // Minta ulang penyusunan kerangka (dipakai setelah kegagalan/timeout AI).
    if (novel.status === "OUTLINING") {
      enqueueOutline(novel.id);
      return Response.json({ ok: true, status: "OUTLINING" }, { status: 202 });
    }

    const data = NovelJSONSchema.parse(novel.data);
    if (data.outline.length > 0) {
      return jsonError("Kerangka novel sudah tersedia.", 409);
    }

    await updateNovelStatus(novel.id, "OUTLINING");
    enqueueOutline(novel.id);
    return Response.json({ ok: true, status: "OUTLINING" }, { status: 202 });
  }

  if (request.method !== "PATCH") return jsonError("Method not allowed", 405);

  const body = await request.json().catch(() => null);
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Data tidak valid.");
  }

  const current = NovelJSONSchema.parse(novel.data);
  const merged = NovelJSONSchema.parse({ ...current, ...parsed.data });
  await saveNovelJSON(novel.id, merged);

  return Response.json({ ok: true, novel: merged });
}
