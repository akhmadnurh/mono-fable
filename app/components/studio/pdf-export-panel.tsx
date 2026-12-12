import { useState } from "react";
import type { RefObject } from "react";
import { Download } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import type { NovelJSON, PdfPrefs } from "~/lib/schemas/novel";
import { downloadNovelPdf } from "~/lib/pdf/export";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type PdfExportPanelProps = {
  novel: NovelJSON;
  prefs: PdfPrefs;
  coverElementRef: RefObject<HTMLDivElement | null>;
  onChangePrefs: (prefs: PdfPrefs) => void;
  /** Muat seluruh bab yang belum tersedia sebelum mencetak (mis. sample dimuat per bab). */
  prepareNovel?: () => Promise<NovelJSON>;
  /** Jumlah bab total untuk teks info saat bab dimuat bertahap. */
  chapterTotal?: number;
};

export function PdfExportPanel({
  novel,
  prefs,
  coverElementRef,
  onChangePrefs,
  prepareNovel,
  chapterTotal,
}: PdfExportPanelProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadedChapters = novel.chapters.filter(
    (chapter) => chapter.status === "done",
  ).length;
  const chapterCount = chapterTotal ?? loadedChapters;
  const ready = loadedChapters > 0;

  async function download() {
    const element = coverElementRef.current;
    if (!element) {
      setError("Cover belum siap. Coba lagi sesaat.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    try {
      const target = prepareNovel ? await prepareNovel() : novel;
      await downloadNovelPdf({ novel: target, prefs, coverElement: element });
      setMessage("PDF berhasil dibuat dan diunduh.");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Gagal membuat PDF. Coba lagi.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label>Ukuran halaman</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["A5", "A4"] as const).map((size) => (
            <Button
              key={size}
              type="button"
              variant={prefs.pageSize === size ? "default" : "outline"}
              onClick={() => onChangePrefs({ ...prefs, pageSize: size })}
            >
              {size}
              <span className="text-xs opacity-70">
                {size === "A5" ? "novel" : "dokumen"}
              </span>
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pdf-font">Jenis font</Label>
        <select
          id="pdf-font"
          className={selectClass}
          value={prefs.font}
          onChange={(event) =>
            onChangePrefs({
              ...prefs,
              font: event.target.value as PdfPrefs["font"],
            })
          }
        >
          <option value="serif">Serif klasik</option>
          <option value="sans">Sans-serif modern</option>
        </select>
      </div>

      <div className="space-y-2 rounded-md border p-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-[#b23a2a]"
            checked={prefs.includeSynopsis}
            onChange={(event) =>
              onChangePrefs({ ...prefs, includeSynopsis: event.target.checked })
            }
          />
          Sertakan halaman sinopsis
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-[#b23a2a]"
            checked={prefs.includeToc}
            onChange={(event) =>
              onChangePrefs({ ...prefs, includeToc: event.target.checked })
            }
          />
          Sertakan daftar isi
        </label>
      </div>

      <p className="text-xs text-muted-foreground">
        {chapterCount} bab akan dicetak. Tiap bab mulai di halaman baru. PDF
        dikompilasi di perangkat Anda.
      </p>

      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {message ? (
        <p className="text-sm text-muted-foreground">{message}</p>
      ) : null}

      <Button
        className="w-full"
        onClick={() => void download()}
        disabled={busy || !ready}
      >
        <Download className="size-4" />
        {busy ? "Menyiapkan PDF…" : "Unduh PDF"}
      </Button>
    </div>
  );
}
