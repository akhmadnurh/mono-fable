import { getUser } from "~/services/auth.server";

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function requireUserJson(request: Request) {
  const user = await getUser(request);
  if (!user) throw jsonError("Silakan login terlebih dahulu.", 401);
  return user;
}
