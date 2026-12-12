import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import type { NovelJSON } from "~/lib/schemas/novel";

const selectClass =
  "h-9 min-w-0 flex-1 rounded-md border border-input bg-card px-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-w-48";

type ReaderViewProps = {
  novel: NovelJSON;
  chapterNumber: number;
  regenLabel: string;
  regenerateDisabled: boolean;
  onSelectChapter: (number: number) => void;
  onRegenerate: () => void;
  onSaveParagraph: (
    chapterNumber: number,
    paragraphIndex: number,
    text: string,
  ) => Promise<void>;
};

export function ReaderView({
  novel,
  chapterNumber,
  regenLabel,
  regenerateDisabled,
  onSelectChapter,
  onRegenerate,
  onSaveParagraph,
}: ReaderViewProps) {
  const chapters = [...novel.chapters]
    .filter((chapter) => chapter.status === "done")
    .sort((a, b) => a.number - b.number);
  const current = chapters.find((chapter) => chapter.number === chapterNumber);
  const previous = chapters.find(
    (chapter) => chapter.number < (current?.number ?? 0),
  );
  const next = chapters.find(
    (chapter) => chapter.number > (current?.number ?? 0),
  );

  const [editing, setEditing] = useState<{
    index: number;
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!current) {
    return (
      <div className="rounded-lg border border-dashed px-6 py-16 text-center text-sm text-muted-foreground">
        Belum ada bab yang selesai. Mulai generasi untuk membaca di sini.
      </div>
    );
  }

  async function save() {
    if (!editing || !current) return;
    setSaving(true);
    setError("");
    try {
      await onSaveParagraph(current.number, editing.index, editing.text.trim());
      setEditing(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Gagal menyimpan paragraf.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Bab sebelumnya"
            disabled={!previous}
            onClick={() => previous && onSelectChapter(previous.number)}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <select
            className={selectClass}
            value={current.number}
            onChange={(event) => onSelectChapter(Number(event.target.value))}
            aria-label="Pilih bab"
          >
            {chapters.map((chapter) => (
              <option key={chapter.number} value={chapter.number}>
                Bab {chapter.number} — {chapter.title}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="icon"
            aria-label="Bab berikutnya"
            disabled={!next}
            onClick={() => next && onSelectChapter(next.number)}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={regenerateDisabled}
          onClick={onRegenerate}
        >
          <RotateCcw className="size-3.5" />
          Tulis ulang
          <span className="text-muted-foreground">({regenLabel})</span>
        </Button>
      </div>

      <article className="mx-auto mt-8 max-w-[68ch]">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Bab {current.number}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
          {current.title}
        </h1>

        <div className="novel-prose mt-6">
          {current.paragraphs.map((paragraph, index) =>
            editing?.index === index ? (
              <div key={index} className="not-prose my-4">
                <Textarea
                  value={editing.text}
                  onChange={(event) =>
                    setEditing({ index, text: event.target.value })
                  }
                  rows={6}
                  autoFocus
                  className="font-serif text-base leading-relaxed"
                />
                <div className="mt-2 flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => void save()}
                    disabled={saving}
                  >
                    {saving ? "Menyimpan…" : "Simpan"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditing(null)}
                    disabled={saving}
                  >
                    Batal
                  </Button>
                </div>
              </div>
            ) : (
              <p
                key={index}
                title="Klik untuk mengedit"
                onClick={() => setEditing({ index, text: paragraph })}
                className="-mx-1 cursor-text rounded-sm px-1 transition-colors hover:bg-secondary/70"
              >
                {paragraph}
              </p>
            ),
          )}
        </div>

        {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}

        <p className="mt-8 border-t pt-3 text-xs text-muted-foreground">
          Klik paragraf mana pun untuk mengedit langsung. Simpan tanpa biaya.
        </p>
      </article>
    </div>
  );
}
