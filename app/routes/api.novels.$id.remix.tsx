import { jsonError, requireUserJson } from "~/lib/api.server";
import { getNovelForUser, remixNovel } from "~/services/novel.server";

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

  const remixed = await remixNovel(user.id, novel.id);
  if (!remixed) return jsonError("Gagal membuat remix.", 500);

  return Response.json({ novelId: remixed.id }, { status: 201 });
}
