import { useRef, useState } from "react";
import { useLoaderData } from "react-router";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { BookCover } from "~/components/cover/BookCover";
import { PdfExportPanel } from "~/components/studio/pdf-export-panel";
import { Button } from "~/components/ui/button";
import {
  NovelJSONSchema,
  type Chapter,
  type NovelJSON,
  type PdfPrefs,
} from "~/lib/schemas/novel";
import { getPublicNovelBySlug } from "~/services/novel.server";

export async function loader({ params }: { params: { slug: string } }) {
  const novel = await getPublicNovelBySlug(params.slug);
  if (!novel) throw new Response("Sample tidak ditemukan.", { status: 404 });

  const data = NovelJSONSchema.parse(novel.data);
  const done = data.chapters
    .filter((chapter) => chapter.status === "done")
    .sort((a, b) => a.number - b.number);

  // Hanya bab pertama yang dikirim; bab lain diambil per-bab agar payload ringan.
  const firstChapter = done[0] ?? null;

  return {
    slug: params.slug,
    title: novel.title,
    data: { ...data, chapters: firstChapter ? [firstChapter] : [] },
    chapterList: done.map((chapter) => ({
      number: chapter.number,
      title: chapter.title,
    })),
  };
}

export default function SampleReaderPage() {
  const { slug, title, data, chapterList } = useLoaderData<typeof loader>();
  const coverRef = useRef<HTMLDivElement>(null);
  const [prefs, setPrefs] = useState<PdfPrefs>(data.pdfPrefs);
  const [chapterNumber, setChapterNumber] = useState(
    chapterList[0]?.number ?? 1,
  );
  const [chapters, setChapters] = useState<Map<number, Chapter>>(
    () => new Map(data.chapters.map((chapter) => [chapter.number, chapter])),
  );
  const [loadingNumber, setLoadingNumber] = useState<number | null>(null);
  const [loadError, setLoadError] = useState("");

  async function fetchChapter(number: number): Promise<Chapter> {
    const response = await fetch(`/api/sample/${slug}/chapter/${number}`);
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "Gagal memuat bab.");
    }
    return payload as Chapter;
  }

  async function selectChapter(number: number) {
    setLoadError("");
    setChapterNumber(number);
    if (chapters.has(number)) return;

    setLoadingNumber(number);
    try {
      const chapter = await fetchChapter(number);
      setChapters((current) => new Map(current).set(number, chapter));
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Gagal memuat bab.",
      );
    } finally {
      setLoadingNumber(null);
    }
  }

  async function prepareNovel(): Promise<NovelJSON> {
    const collected = new Map(chapters);
    for (const item of chapterList) {
      if (collected.has(item.number)) continue;
      const chapter = await fetchChapter(item.number);
      collected.set(item.number, chapter);
    }
    setChapters(collected);
    return {
      ...data,
      chapters: [...collected.values()].sort((a, b) => a.number - b.number),
    };
  }

  const current = chapters.get(chapterNumber);
  const index = chapterList.findIndex(
    (chapter) => chapter.number === chapterNumber,
  );
  const previous = index > 0 ? chapterList[index - 1] : undefined;
  const next =
    index >= 0 && index < chapterList.length - 1
      ? chapterList[index + 1]
      : undefined;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 lg:flex-row">
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {data.meta.genre} · Sample publik
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          {title}
        </h1>
        <p className="novel-prose mt-4 max-w-[65ch] text-base">
          {data.synopsis}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-y py-3">
          <Button
            variant="outline"
            size="icon"
            aria-label="Bab sebelumnya"
            disabled={!previous || loadingNumber !== null}
            onClick={() => previous && void selectChapter(previous.number)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <select
            className="h-9 min-w-0 flex-1 rounded-md border border-input bg-card px-2 text-sm sm:min-w-56"
            value={
              chapterList.some((item) => item.number === chapterNumber)
                ? chapterNumber
                : ""
            }
            onChange={(event) => void selectChapter(Number(event.target.value))}
            aria-label="Pilih bab"
          >
            {chapterList.map((chapter) => (
              <option key={chapter.number} value={chapter.number}>
                Bab {chapter.number} — {chapter.title}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="icon"
            aria-label="Bab berikutnya"
            disabled={!next || loadingNumber !== null}
            onClick={() => next && void selectChapter(next.number)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        {loadError ? (
          <p className="mt-4 text-sm text-brand">{loadError}</p>
        ) : null}

        {loadingNumber !== null && !current ? (
          <div className="mt-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Memuat bab…
          </div>
        ) : current ? (
          <article className="mx-auto mt-6 max-w-[68ch]">
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
              Bab {current.number}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold">
              {current.title}
            </h2>
            <div className="novel-prose mt-5">
              {current.paragraphs.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex}>{paragraph}</p>
              ))}
            </div>
          </article>
        ) : (
          <p className="mt-8 text-sm text-muted-foreground">
            Belum ada bab yang selesai untuk sample ini.
          </p>
        )}
      </div>

      <aside className="w-full shrink-0 lg:w-[340px]">
        <div className="space-y-4 rounded-lg border bg-card p-4 lg:sticky lg:top-20">
          <div className="mx-auto w-36">
            <BookCover
              cover={data.cover}
              title={title}
              genre={data.meta.genre}
              size="md"
            />
          </div>
          <PdfExportPanel
            novel={data}
            prefs={prefs}
            coverElementRef={coverRef}
            onChangePrefs={setPrefs}
            prepareNovel={prepareNovel}
            chapterTotal={chapterList.length}
          />
        </div>
      </aside>

      <div
        aria-hidden
        className="pointer-events-none fixed left-[-10000px] top-0 w-[440px]"
      >
        <div ref={coverRef}>
          <BookCover
            cover={data.cover}
            title={title}
            genre={data.meta.genre}
            size="lg"
          />
        </div>
      </div>
    </div>
  );
}
