import { useState } from "react";
import { Form, useLoaderData, useNavigation } from "react-router";
import { DeleteNovelButton } from "~/components/common/delete-novel-button";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Pagination } from "~/components/ui/pagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { ADMIN_PAGE_SIZE, pageInfo, parsePage } from "~/lib/pagination";
import { addUserQuota, setUnlimitedQuota } from "~/services/quota.server";
import { requireAdmin } from "~/services/auth.server";
import {
  deleteNovel,
  getUserById,
  listAllNovels,
  listUsers,
  setNovelPublic,
} from "~/services/novel.server";

export async function loader({ request }: { request: Request }) {
  await requireAdmin(request);
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const nq = url.searchParams.get("nq")?.trim() ?? "";
  const userRange = parsePage(url.searchParams, ADMIN_PAGE_SIZE, "upage");
  const novelRange = parsePage(url.searchParams, ADMIN_PAGE_SIZE, "npage");

  const [userData, novelData] = await Promise.all([
    listUsers(q, userRange),
    listAllNovels(nq, novelRange),
  ]);

  return {
    q,
    nq,
    users: userData.items,
    userPage: pageInfo(userData.total, userRange),
    novels: novelData.items,
    novelPage: pageInfo(novelData.total, novelRange),
  };
}

export async function action({ request }: { request: Request }) {
  const admin = await requireAdmin(request);
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "add-quota") {
    const userId = String(formData.get("userId") ?? "");
    const amount = Number(formData.get("amount") ?? 0);
    if (userId && Number.isFinite(amount) && amount > 0) {
      const target = await getUserById(userId);
      if (target && target.role !== "ADMIN") {
        await addUserQuota(userId, amount);
      }
    }
  }

  if (intent === "unlimited") {
    const userId = String(formData.get("userId") ?? "");
    if (userId && userId !== admin.id) await setUnlimitedQuota(userId);
  }

  if (intent === "publish") {
    const novelId = String(formData.get("novelId") ?? "");
    const next = String(formData.get("next") ?? "") === "true";
    if (novelId) await setNovelPublic(novelId, next);
  }

  if (intent === "delete-novel") {
    const novelId = String(formData.get("novelId") ?? "");
    if (novelId) await deleteNovel(novelId);
  }

  return null;
}

export default function AdminPage() {
  const { q, nq, users, userPage, novels, novelPage } =
    useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const busy = navigation.state === "submitting";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Admin dashboard
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Kelola kuota user dan publikasi Rak Buku Sample.
      </p>

      <Tabs defaultValue="users" className="mt-8">
        <TabsList>
          <TabsTrigger value="users">Pengguna</TabsTrigger>
          <TabsTrigger value="novels">Novel & publikasi</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="pt-4">
          <Form method="get" className="mb-4 flex max-w-sm gap-2">
            <Input
              name="q"
              defaultValue={q}
              placeholder="Cari email…"
              type="search"
            />
            <Button type="submit" variant="outline">
              Cari
            </Button>
          </Form>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/60 text-left">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Email</th>
                  <th className="px-4 py-2.5 font-medium">Role</th>
                  <th className="px-4 py-2.5 font-medium">Kuota</th>
                  <th className="px-4 py-2.5 font-medium">Novel</th>
                  <th className="px-4 py-2.5 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="max-w-56 truncate px-4 py-2.5">
                      {user.email}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge
                        variant={user.role === "ADMIN" ? "brand" : "outline"}
                      >
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      {user.novelQuota === -1 ? "Unlimited" : user.novelQuota}
                    </td>
                    <td className="px-4 py-2.5">{user._count.novels}</td>
                    <td className="px-4 py-2.5">
                      {user.role === "ADMIN" ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {[2, 5].map((amount) => (
                            <Form method="post" key={amount}>
                              <input
                                type="hidden"
                                name="intent"
                                value="add-quota"
                              />
                              <input
                                type="hidden"
                                name="userId"
                                value={user.id}
                              />
                              <input
                                type="hidden"
                                name="amount"
                                value={amount}
                              />
                              <Button
                                type="submit"
                                size="sm"
                                variant="outline"
                                disabled={busy}
                              >
                                +{amount}
                              </Button>
                            </Form>
                          ))}
                          <Form method="post">
                            <input
                              type="hidden"
                              name="intent"
                              value="unlimited"
                            />
                            <input
                              type="hidden"
                              name="userId"
                              value={user.id}
                            />
                            <Button
                              type="submit"
                              size="sm"
                              variant="secondary"
                              disabled={busy}
                            >
                              Unlimited
                            </Button>
                          </Form>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Tidak ada pengguna yang cocok.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <Pagination
            page={userPage.page}
            pageCount={userPage.pageCount}
            paramName="upage"
            className="mt-6"
          />
        </TabsContent>

        <TabsContent value="novels" className="pt-4">
          <Form method="get" className="mb-4 flex max-w-sm gap-2">
            <Input
              name="nq"
              defaultValue={nq}
              placeholder="Cari judul novel…"
              type="search"
            />
            <Button type="submit" variant="outline">
              Cari
            </Button>
          </Form>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-muted/60 text-left">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Judul</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Sample</th>
                  <th className="px-4 py-2.5 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {novels.map((novel) => (
                  <tr key={novel.id}>
                    <td className="max-w-72 truncate px-4 py-2.5">
                      {novel.title}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant="outline">{novel.status}</Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      {novel.isPublic ? (
                        <Badge variant="brand">Publik</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Privat
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Form method="post">
                          <input type="hidden" name="intent" value="publish" />
                          <input
                            type="hidden"
                            name="novelId"
                            value={novel.id}
                          />
                          <input
                            type="hidden"
                            name="next"
                            value={novel.isPublic ? "false" : "true"}
                          />
                          <Button
                            type="submit"
                            size="sm"
                            variant={novel.isPublic ? "outline" : "default"}
                            disabled={busy || novel.status !== "COMPLETED"}
                          >
                            {novel.isPublic ? "Sembunyikan" : "Publikasikan"}
                          </Button>
                        </Form>
                        <DeleteNovelButton
                          novelId={novel.id}
                          novelTitle={novel.title}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
                {novels.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      Belum ada novel.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <Pagination
            page={novelPage.page}
            pageCount={novelPage.pageCount}
            paramName="npage"
            className="mt-6"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
