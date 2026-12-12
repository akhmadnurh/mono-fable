import type { LinksFunction } from "react-router";
import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useRouteError,
} from "react-router";
import { Footer } from "~/components/layout/footer";
import { Navbar } from "~/components/layout/navbar";
import { env } from "~/lib/env.server";
import { getUser } from "~/services/auth.server";
import stylesheet from "~/styles/tailwind.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
];

export async function loader({ request }: { request: Request }) {
  const user = await getUser(request);
  return {
    user,
    contact: {
      whatsapp: env.ADMIN_WA_URL,
      telegram: env.ADMIN_TELEGRAM_URL,
    },
  };
}

export type RootData = Awaited<ReturnType<typeof loader>>;

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: { loaderData: RootData }) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar user={loaderData.user} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();

  const title = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText}`
    : "Terjadi kesalahan";
  const detail = isRouteErrorResponse(error)
    ? "Halaman yang Anda cari tidak tersedia."
    : "Ada yang tidak berjalan sesuai rencana. Coba muat ulang halaman.";

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-display text-2xl font-semibold">{title}</p>
      <p className="max-w-md text-sm text-muted-foreground">{detail}</p>
      <a
        href="/"
        className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        Kembali ke beranda
      </a>
    </div>
  );
}
