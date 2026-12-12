import { destroyUserSession } from "~/services/auth.server";

export async function action({ request }: { request: Request }) {
  return destroyUserSession(request);
}

export function loader() {
  throw new Response("Not Found", { status: 404 });
}
