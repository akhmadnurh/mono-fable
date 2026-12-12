import { useLoaderData } from "react-router";
import { QuotaBanner } from "~/components/common/quota-banner";
import { Button } from "~/components/ui/button";
import { env } from "~/lib/env.server";
import { withText } from "~/lib/utils";
import { requireUser } from "~/services/auth.server";

export async function loader({ request }: { request: Request }) {
  const user = await requireUser(request);
  return {
    user,
    contact: { whatsapp: env.ADMIN_WA_URL, telegram: env.ADMIN_TELEGRAM_URL },
  };
}

export default function AccountPage() {
  const { user, contact } = useLoaderData<typeof loader>();
  const quotaEmpty = user.role !== "ADMIN" && user.novelQuota <= 0;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Akun
      </h1>

      <dl className="mt-6 divide-y rounded-lg border">
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <dt className="text-muted-foreground">Email</dt>
          <dd className="font-medium">{user.email}</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <dt className="text-muted-foreground">Peran</dt>
          <dd className="font-medium">
            {user.role === "ADMIN" ? "Admin" : "User"}
          </dd>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <dt className="text-muted-foreground">Kuota novel</dt>
          <dd className="font-medium">
            {user.role === "ADMIN" ? "Unlimited" : `${user.novelQuota} tersisa`}
          </dd>
        </div>
      </dl>

      {quotaEmpty ? (
        <div className="mt-6">
          <QuotaBanner email={user.email} contact={contact} />
        </div>
      ) : null}

      <div className="mt-8 space-y-3">
        <h2 className="font-display text-lg font-semibold">Kontak admin</h2>
        <p className="text-sm text-muted-foreground">
          Butuh tambahan kuota atau bantuan lain? Hubungi admin lewat kanal di
          bawah — pesan akan otomatis menyertakan email akun Anda.
        </p>
        <div className="flex flex-wrap gap-2">
          {contact.whatsapp ? (
            <Button asChild>
              <a
                href={withText(
                  contact.whatsapp,
                  `Halo Admin MonoFable, saya ${user.email}.`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp Admin
              </a>
            </Button>
          ) : null}
          {contact.telegram ? (
            <Button asChild variant="outline">
              <a
                href={withText(
                  contact.telegram,
                  `Halo Admin MonoFable, saya ${user.email}.`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                Telegram Admin
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
