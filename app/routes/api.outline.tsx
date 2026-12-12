import { jsonError, requireUserJson } from "~/lib/api.server";
import { placeholderNovel } from "~/lib/novel-build";
import { StepConfigSchema } from "~/lib/schemas/wizard";
import { enqueueOutline } from "~/services/generation/runner.server";
import { createDraftNovel } from "~/services/novel.server";

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") return jsonError("Method not allowed", 405);
  const user = await requireUserJson(request);

  const body = await request.json().catch(() => null);
  const parsed = StepConfigSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message ?? "Konfigurasi tidak valid.",
    );
  }

  // Kerangka disusun di background; request ini kembali seketika agar tidak timeout.
  const created = await createDraftNovel(
    user.id,
    placeholderNovel(parsed.data),
    "OUTLINING",
  );
  enqueueOutline(created.id);

  return Response.json(
    { novelId: created.id, status: "OUTLINING" },
    { status: 202 },
  );
}
