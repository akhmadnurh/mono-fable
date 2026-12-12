import { useEffect, useState } from "react";
import { Link, redirect, useActionData, useNavigation } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { RegisterSchema } from "~/lib/schemas/auth";
import {
  createUserSession,
  getUser,
  registerUser,
} from "~/services/auth.server";

export async function loader({ request }: { request: Request }) {
  const user = await getUser(request);
  if (user) throw redirect("/library");
  return null;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const parsed = RegisterSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    deviceId: String(formData.get("deviceId") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const result = await registerUser(parsed.data);
  if ("error" in result) return { error: result.error };

  return createUserSession(
    result.user.id,
    result.user.novelQuota === 0 ? "/library" : "/create",
  );
}

export default function RegisterPage() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const busy = navigation.state === "submitting";
  const [deviceId, setDeviceId] = useState("");
  const [deviceReady, setDeviceReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void import("@thumbmarkjs/thumbmarkjs")
      .then(({ getFingerprint }) => getFingerprint())
      .then((hash) => {
        if (!cancelled) setDeviceId(hash);
      })
      .catch(() => {
        // Fingerprint gagal: registrasi tetap jalan, server menganggap device baru.
      })
      .finally(() => {
        if (!cancelled) setDeviceReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col px-4 py-16 sm:py-24">
      <p className="font-display text-2xl font-semibold">
        MonoFable<span className="text-brand">.</span>
      </p>
      <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight">
        Buat akun
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Dua slot novel baru gratis. Simpan sebagai JSON, cetak jadi PDF kapan
        saja.
      </p>

      <form method="post" className="mt-8 space-y-4">
        <input type="hidden" name="deviceId" value={deviceId} />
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
            autoComplete="new-password"
            required
            minLength={8}
          />
          <p className="text-xs text-muted-foreground">Minimal 8 karakter.</p>
        </div>

        {actionData?.error ? (
          <p className="rounded-md bg-brand-soft px-3 py-2 text-sm text-brand">
            {actionData.error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Membuat akun…" : "Daftar"}
        </Button>

        {!deviceReady ? (
          <p className="text-xs text-muted-foreground">
            Menyiapkan verifikasi perangkat…
          </p>
        ) : null}
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link to="/login" className="font-medium text-brand hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
}
