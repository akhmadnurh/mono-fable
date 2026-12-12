import { Menu } from "lucide-react";
import { Link, NavLink } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import { cn } from "~/lib/utils";

export type NavUser = {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
  novelQuota: number;
} | null;

const userLinks = [
  { to: "/library", label: "Perpustakaan" },
  { to: "/create", label: "Buat Novel" },
];

function NavLinkItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
          isActive
            ? "bg-secondary text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )
      }
    >
      {label}
    </NavLink>
  );
}

export function Navbar({ user }: { user: NavUser }) {
  const links = [
    ...userLinks,
    ...(user?.role === "ADMIN" ? [{ to: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-semibold tracking-tight">
            MonoFable<span className="text-brand">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLinkItem to="/" label="Beranda" />
          {links.map((link) => (
            <NavLinkItem key={link.to} {...link} />
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
                {user.novelQuota === -1
                  ? "Kuota unlimited"
                  : `${user.novelQuota} kuota`}
              </span>
              <span className="max-w-40 truncate text-sm text-muted-foreground">
                {user.email}
              </span>
              <form method="post" action="/logout">
                <Button type="submit" variant="outline" size="sm">
                  Keluar
                </Button>
              </form>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Masuk</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Daftar</Link>
              </Button>
            </>
          )}
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Buka menu"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetTitle className="font-display">MonoFable.</SheetTitle>
            <nav className="flex flex-col gap-1">
              {[{ to: "/", label: "Beranda" }, ...links].map((link) => (
                <SheetClose key={link.to} asChild>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        "rounded-md px-3 py-2 text-base font-medium",
                        isActive
                          ? "bg-secondary"
                          : "text-muted-foreground hover:text-foreground",
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                </SheetClose>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2 border-t pt-4">
              {user ? (
                <>
                  <p className="truncate text-sm text-muted-foreground">
                    {user.email}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user.novelQuota === -1
                      ? "Kuota unlimited"
                      : `${user.novelQuota} kuota tersisa`}
                  </p>
                  <form method="post" action="/logout">
                    <Button type="submit" variant="outline" className="w-full">
                      Keluar
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <Button asChild variant="outline">
                    <Link to="/login">Masuk</Link>
                  </Button>
                  <Button asChild>
                    <Link to="/register">Daftar</Link>
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
