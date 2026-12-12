import { useEffect, useRef, useState } from "react";
import { useLoaderData, useNavigate, useRevalidator } from "react-router";
import { CopyPlus, Loader2, PanelRightOpen, Pencil } from "lucide-react";
import { BookCover } from "~/components/cover/BookCover";
import { CoverCustomizer } from "~/components/studio/cover-customizer";
import { PdfExportPanel } from "~/components/studio/pdf-export-panel";
import { ReaderView } from "~/components/studio/reader";
import { RegenerateDialog } from "~/components/studio/regenerate-dialog";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Progress } from "~/components/ui/progress";
import { Textarea } from "~/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { env } from "~/lib/env.server";
import {
  NovelJSONSchema,
  type CoverConfig,
  type NovelJSON,
  type PdfPrefs,
} from "~/lib/schemas/novel";
import { requireUser } from "~/services/auth.server";
import { getNovelForUser } from "~/services/novel.server";

const STATUS_LABEL: Record<string, string> = {
  OUTLINING: "Menyusun kerangka…",
  DRAFT: "Draf",
  GENERATING: "Menulis…",
  PAUSED: "Terjeda",
  COMPLETED: "Selesai",
};

export async function loader({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  const user = await requireUser(request);
  const novel = await getNovelForUser(params.id, user);
  if (!novel) throw new Response("Novel tidak ditemukan.", { status: 404 });

  const data = NovelJSONSchema.parse(novel.data);

  return {
    novelId: novel.id,
    status: novel.status,
    regenUsed: novel.regenUsed,
    maxRegen: env.MAX_CHAPTER_REGEN,
    isAdmin: user.role === "ADMIN",
    data,
  };
}

export default function NovelStudioPage() {
  const initial = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const revalidator = useRevalidator();

  const [data, setData] = useState<NovelJSON>(initial.data);
  const [status, setStatus] = useState(initial.status);
  const [regenUsed, setRegenUsed] = useState(initial.regenUsed);
  const [chapterNumber, setChapterNumber] = useState(() => {
    const firstDone = initial.data.chapters
      .filter((chapter) => chapter.status === "done")
      .sort((a, b) => a.number - b.number)[0];
    return firstDone?.number ?? 1;
  });

  const coverRef = useRef<HTMLDivElement>(null);

  const [regenOpen, setRegenOpen] = useState(false);
  const [regenBusy, setRegenBusy] = useState(false);
  const [regenError, setRegenError] = useState("");

  const [genBusy, setGenBusy] = useState(false);
  const [genError, setGenError] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(initial.data.title);
  const [editSynopsis, setEditSynopsis] = useState(initial.data.synopsis);
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    setData(initial.data);
    setStatus(initial.status);
    setRegenUsed(initial.regenUsed);
  }, [initial]);

  useEffect(() => {
    if (status !== "GENERATING" && status !== "OUTLINING") return;
    let active = true;
    let timer: number | undefined;

    async function poll() {
      try {
        const response = await fetch(`/api/novels/${initial.novelId}/status`);
        const payload = await response.json();
        if (!active) return;

        if (response.ok) {
          if (payload.status === "COMPLETED") {
            setStatus("COMPLETED");
            revalidator.revalidate();
            return;
          }
          if (payload.status === "PAUSED") {
            setStatus("PAUSED");
            revalidator.revalidate();
            return;
          }
          if (payload.status === "DRAFT") {
            setStatus("DRAFT");
            revalidator.revalidate();
            return;
          }
          revalidator.revalidate();
        }
      } catch {
        // coba lagi pada tick berikutnya
      }

      if (active) timer = window.setTimeout(poll, 2500);
    }

    void poll();

    return () => {
      active = false;
      if (timer) window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, initial.novelId]);

  const doneCount = data.chapters.filter(
    (chapter) => chapter.status === "done",
  ).length;
  const totalCount = data.outline.length;
  const pending = totalCount - doneCount;

  const regenRemaining = initial.isAdmin
    ? "unlimited"
    : `${Math.max(0, initial.maxRegen - regenUsed)}/${initial.maxRegen}`;

  async function patchNovel(body: Record<string, unknown>) {
    const response = await fetch(`/api/novels/${initial.novelId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "Gagal menyimpan.");
    }
    setData(payload.novel);
  }

  async function saveMetadata() {
    const title = editTitle.trim();
    const synopsis = editSynopsis.trim();
    if (!title) {
      setEditError("Judul tidak boleh kosong.");
      return;
    }

    setEditBusy(true);
    setEditError("");
    try {
      await patchNovel({ title, synopsis });
      setEditOpen(false);
    } catch (cause) {
      setEditError(
        cause instanceof Error ? cause.message : "Gagal menyimpan perubahan.",
      );
    } finally {
      setEditBusy(false);
    }
  }

  async function saveParagraph(
    targetChapter: number,
    paragraphIndex: number,
    text: string,
  ) {
    const response = await fetch(`/api/novels/${initial.novelId}/paragraph`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chapterNumber: targetChapter,
        paragraphIndex,
        text,
      }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error ?? "Gagal menyimpan paragraf.");
    }

    setData((current) => ({
      ...current,
      chapters: current.chapters.map((chapter) =>
        chapter.number === targetChapter
          ? {
              ...chapter,
              paragraphs: chapter.paragraphs.map((paragraph, index) =>
                index === paragraphIndex ? text : paragraph,
              ),
            }
          : chapter,
      ),
    }));
  }

  async function saveCover(cover: CoverConfig) {
    await patchNovel({ cover });
  }

  function changePrefs(prefs: PdfPrefs) {
    setData((current) => ({ ...current, pdfPrefs: prefs }));
    void patchNovel({ pdfPrefs: prefs }).catch(() => {});
  }

  async function regenerate(instruction: string) {
    setRegenBusy(true);
    setRegenError("");
    try {
      const response = await fetch(
        `/api/novels/${initial.novelId}/regenerate/${chapterNumber}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ instruction }),
        },
      );
      const payload = await response.json();
      if (!response.ok) {
        setRegenError(payload.error ?? "Regenerate gagal.");
        return;
      }
      setData((current) => ({
        ...current,
        chapters: current.chapters.map((chapter) =>
          chapter.number === chapterNumber ? payload.chapter : chapter,
        ),
      }));
      setRegenUsed(payload.regenUsed);
      setRegenOpen(false);
    } catch {
      setRegenError("Koneksi gagal.");
    } finally {
      setRegenBusy(false);
    }
  }

  async function startGeneration() {
    setGenBusy(true);
    setGenError("");
    try {
      const response = await fetch(`/api/novels/${initial.novelId}/start`, {
        method: "POST",
      });
      const payload = await response.json();
      if (!response.ok) {
        setGenError(payload.error ?? "Gagal memulai generasi.");
        return;
      }
      setStatus("GENERATING");
    } catch {
      setGenError("Koneksi gagal.");
    } finally {
      setGenBusy(false);
    }
  }

  async function remix() {
    const response = await fetch(`/api/novels/${initial.novelId}/remix`, {
      method: "POST",
    });
    const payload = await response.json();
    if (!response.ok) return;
    navigate(`/novel/${payload.novelId}`);
  }

  const panel = (
    <Tabs defaultValue="cover">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="cover">Cover</TabsTrigger>
        <TabsTrigger value="pdf">PDF</TabsTrigger>
        <TabsTrigger value="novel">Novel</TabsTrigger>
      </TabsList>

      <TabsContent value="cover" className="pt-2">
        <CoverCustomizer novel={data} onSave={saveCover} />
      </TabsContent>

      <TabsContent value="pdf" className="pt-2">
        <PdfExportPanel
          novel={data}
          prefs={data.pdfPrefs}
          coverElementRef={coverRef}
          onChangePrefs={changePrefs}
        />
      </TabsContent>

      <TabsContent value="novel" className="space-y-4 pt-2">
        <div className="space-y-1.5">
          <h3 className="text-sm font-medium">Sinopsis</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {data.synopsis}
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-medium">Story bible</h3>
          <ul className="space-y-2">
            {data.storyBible.characters.map((character) => (
              <li
                key={`${character.name}-${character.role}`}
                className="rounded-md border p-3 text-sm"
              >
                <p className="font-medium">
                  {character.name}{" "}
                  <span className="text-muted-foreground">
                    — {character.role}
                  </span>
                </p>
                <p className="mt-1 text-muted-foreground">
                  {character.description}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {data.storyBible.worldbuilding}
          </p>
        </div>

        <div className="space-y-2 border-t pt-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => void remix()}
          >
            <CopyPlus className="size-4" />
            Buat remix / sekuel
          </Button>
          <p className="text-xs text-muted-foreground">
            Menduplikasi story bible & outline ke draf baru. Generasi bab
            berikutnya memakai kuota seperti biasa.
          </p>
        </div>
      </TabsContent>
    </Tabs>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 py-6 lg:py-8">
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {data.meta.genre} · {data.meta.style}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {data.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={status === "OUTLINING"}
              onClick={() => {
                setEditTitle(data.title);
                setEditSynopsis(data.synopsis);
                setEditError("");
                setEditOpen(true);
              }}
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
            <Badge variant="outline">
              {doneCount}/{totalCount} bab
            </Badge>
            <Badge variant={status === "COMPLETED" ? "secondary" : "brand"}>
              {STATUS_LABEL[status] ?? status}
            </Badge>
          </div>
        </header>

        {status === "OUTLINING" ? (
          <Card className="mt-5">
            <CardContent className="flex items-center gap-3 pt-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              Kerangka sedang disusun di server. Halaman ini akan diperbarui
              saat siap.
            </CardContent>
          </Card>
        ) : null}

        {status !== "COMPLETED" && pending > 0 ? (
          <Card className="mt-5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                {status === "GENERATING"
                  ? "Menulis bab demi bab…"
                  : status === "PAUSED"
                    ? "Generasi terjeda"
                    : "Draf belum digenerate"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Progress
                value={totalCount > 0 ? (doneCount / totalCount) * 100 : 0}
              />
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  {status === "GENERATING"
                    ? "Berjalan di server — aman ditinggal."
                    : "Lanjutkan tanpa memotong kuota lagi."}
                </p>
                {status !== "GENERATING" ? (
                  <Button
                    size="sm"
                    onClick={() => void startGeneration()}
                    disabled={genBusy}
                  >
                    {genBusy
                      ? "Menyiapkan…"
                      : status === "PAUSED"
                        ? "Lanjutkan menulis"
                        : "Mulai menulis"}
                  </Button>
                ) : null}
              </div>
              {genError ? (
                <p className="text-sm text-brand">{genError}</p>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        <div className="mt-6">
          <ReaderView
            novel={data}
            chapterNumber={chapterNumber}
            regenLabel={regenRemaining}
            regenerateDisabled={
              doneCount === 0 ||
              (!initial.isAdmin && regenUsed >= initial.maxRegen)
            }
            onSelectChapter={setChapterNumber}
            onRegenerate={() => {
              setRegenError("");
              setRegenOpen(true);
            }}
            onSaveParagraph={saveParagraph}
          />
        </div>
      </div>

      <aside className="hidden w-[360px] shrink-0 lg:block">
        <div className="sticky top-20 rounded-lg border bg-card p-4">
          {panel}
        </div>
      </aside>

      <div className="fixed bottom-4 right-4 z-40 lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button size="lg" className="shadow-lg">
              <PanelRightOpen className="size-4" />
              Panel
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom">
            <SheetTitle>Studio</SheetTitle>
            {panel}
          </SheetContent>
        </Sheet>
      </div>

      <Dialog
        open={editOpen}
        onOpenChange={(open) => {
          setEditOpen(open);
          if (!open) setEditError("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit info novel</DialogTitle>
            <DialogDescription>
              Ubah judul dan sinopsis. Perubahan tersimpan langsung.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Judul</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(event) => setEditTitle(event.target.value)}
                disabled={editBusy}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-synopsis">Sinopsis</Label>
              <Textarea
                id="edit-synopsis"
                rows={5}
                value={editSynopsis}
                onChange={(event) => setEditSynopsis(event.target.value)}
                disabled={editBusy}
              />
            </div>
            {editError ? (
              <p className="text-sm text-brand">{editError}</p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditOpen(false)}
              disabled={editBusy}
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={() => void saveMetadata()}
              disabled={editBusy}
            >
              {editBusy ? "Menyimpan…" : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RegenerateDialog
        open={regenOpen}
        chapterNumber={chapterNumber}
        remaining={regenRemaining}
        busy={regenBusy}
        error={regenError}
        onOpenChange={(open) => {
          setRegenOpen(open);
          if (!open) setRegenError("");
        }}
        onSubmit={regenerate}
      />

      <div
        aria-hidden
        className="pointer-events-none fixed left-[-10000px] top-0 w-[440px]"
      >
        <div ref={coverRef}>
          <BookCover
            cover={data.cover}
            title={data.title}
            genre={data.meta.genre}
            size="lg"
          />
        </div>
      </div>
    </div>
  );
}
