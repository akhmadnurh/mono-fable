import { Link, useLoaderData } from "react-router";
import { Pencil } from "lucide-react";
import { BookCard } from "~/components/common/book-card";
import { DeleteNovelButton } from "~/components/common/delete-novel-button";
import { EmptyState } from "~/components/common/empty-state";
import { QuotaBanner } from "~/components/common/quota-banner";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { Pagination } from "~/components/ui/pagination";
import { LIST_PAGE_SIZE, pageInfo, parsePage } from "~/lib/pagination";
import { NovelJSONSchema } from "~/lib/schemas/novel";
import { requireUser } from "~/services/auth.server";
import { listNovelsByUser } from "~/services/novel.server";
import { env } from "~/lib/env.server";

const STATUS_LABEL: Record<string, string> = {
  OUTLINING: "Menyusun kerangka…",
  DRAFT: "Draf",
  GENERATING: "Menulis…",
  PAUSED: "Terjeda",
  COMPLETED: "Selesai",
};

export async function loader({ request }: { request: Request }) {
  const user = await requireUser(request);
  const url = new URL(request.url);
  const range = parsePage(url.searchParams, LIST_PAGE_SIZE);
  const { items: rows, total } = await listNovelsByUser(user.id, range);

  const novels = rows.map((row) => {
    const parsed = NovelJSONSchema.safeParse(row.data);
    const doneChapters = parsed.success
      ? parsed.data.chapters.filter((chapter) => chapter.status === "done")
          .length
      : 0;
    const totalChapters = parsed.success ? parsed.data.outline.length : 0;

    return {
      id: row.id,
      title: row.title,
      status: row.status,
      cover: parsed.success ? parsed.data.cover : null,
      genre: parsed.success ? parsed.data.meta.genre : "Novel",
      doneChapters,
      totalChapters,
      updatedAt: row.updatedAt.toISOString(),
    };
  });

  return {
    user,
    novels,
    page: pageInfo(total, range),
    contact: { whatsapp: env.ADMIN_WA_URL, telegram: env.ADMIN_TELEGRAM_URL },
  };
}

export default function LibraryPage() {
  const { user, novels, page, contact } = useLoaderData<typeof loader>();
  const quotaEmpty = user.role !== "ADMIN" && user.novelQuota <= 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Perpustakaan
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.role === "ADMIN"
              ? "Mode admin — kuota unlimited."
              : `${user.novelQuota} kuota generasi tersisa.`}
          </p>
        </div>
        <Button asChild disabled={quotaEmpty}>
          <Link to="/create">Novel baru</Link>
        </Button>
      </div>

      {quotaEmpty ? (
        <div className="mt-6">
          <QuotaBanner email={user.email} contact={contact} />
        </div>
      ) : null}

      <div className="mt-8">
        {novels.length === 0 ? (
          <EmptyState
            title="Belum ada novel"
            description="Mulai dari satu premis. AI akan menyusun kerangka, story bible, dan bab demi bab."
            action={
              <Button asChild>
                <Link to="/create">Buat novel pertama</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {novels.map((novel) => (
              <div key={novel.id} className="space-y-2">
                {novel.cover ? (
                  <BookCard
                    to={`/novel/${novel.id}`}
                    title={novel.title}
                    cover={novel.cover}
                    genre={novel.genre}
                  />
                ) : (
                  <Link
                    to={`/novel/${novel.id}`}
                    className="flex aspect-[2/3] items-center justify-center rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground"
                  >
                    {novel.title}
                  </Link>
                )}
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      novel.status === "COMPLETED" ? "secondary" : "outline"
                    }
                  >
                    {STATUS_LABEL[novel.status] ?? novel.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {novel.doneChapters}/{novel.totalChapters} bab
                  </span>
                </div>
                <div className="flex items-center justify-between border-t pt-1">
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-muted-foreground"
                  >
                    <Link to={`/novel/${novel.id}`}>
                      <Pencil className="size-3.5" />
                      <span className="sr-only sm:not-sr-only">Edit</span>
                    </Link>
                  </Button>
                  <DeleteNovelButton
                    novelId={novel.id}
                    novelTitle={novel.title}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          page={page.page}
          pageCount={page.pageCount}
          className="mt-10"
        />
      </div>
    </div>
  );
}
