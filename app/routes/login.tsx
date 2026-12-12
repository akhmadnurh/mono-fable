import { Link, redirect, useActionData, useNavigation } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { LoginSchema } from "~/lib/schemas/auth";
import {
  createUserSession,
  getUser,
  verifyCredentials,
} from "~/services/auth.server";

export async function loader({ request }: { request: Request }) {
  const user = await getUser(request);
  if (user) throw redirect("/library");
  return null;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const parsed = LoginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const user = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!user) return { error: "Email atau password salah." };

  const redirectTo = new URL(request.url).searchParams.get("redirectTo");
  const target =
    redirectTo && redirectTo.startsWith("/") ? redirectTo : "/library";

  return createUserSession(user.id, target);
}

export default function LoginPage() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const busy = navigation.state === "submitting";

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col px-4 py-16 sm:py-24">
      <p className="font-display text-2xl font-semibold">
        MonoFable<span className="text-brand">.</span>
      </p>
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
        Masuk ke studio
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Lanjutkan menulis, mengedit, dan mengunduh novel Anda.
      </p>

      <form method="post" className="mt-8 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="nama@email.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>

        {actionData?.error ? (
          <p className="rounded-md bg-brand-soft px-3 py-2 text-sm text-brand">
            {actionData.error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Memeriksa…" : "Masuk"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link to="/register" className="font-medium text-brand hover:underline">
          Daftar gratis
        </Link>
      </p>
    </div>
  );
}
