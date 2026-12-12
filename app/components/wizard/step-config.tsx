import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import {
  CHAPTER_LENGTHS,
  GENRES,
  StepConfigSchema,
  WRITING_STYLES,
  type StepConfig,
} from "~/lib/schemas/wizard";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type StepConfigProps = {
  initialPremise: string;
  disabled: boolean;
  busy: boolean;
  error: string;
  onSubmit: (config: StepConfig) => void;
};

export function StepConfig({
  initialPremise,
  disabled,
  busy,
  error,
  onSubmit,
}: StepConfigProps) {
  const [premise, setPremise] = useState(initialPremise);
  const [genre, setGenre] = useState<string>(GENRES[0]);
  const [style, setStyle] = useState<string>(WRITING_STYLES[0].value);
  const [chapterCount, setChapterCount] = useState(8);
  const [chapterLength, setChapterLength] = useState<
    "short" | "medium" | "long"
  >("medium");
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [localError, setLocalError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = StepConfigSchema.safeParse({
      premise,
      genre,
      style,
      chapterCount,
      chapterLength,
      language,
    });

    if (!parsed.success) {
      setLocalError(parsed.error.issues[0]?.message ?? "Input tidak valid.");
      return;
    }
    setLocalError("");
    onSubmit(parsed.data);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="premise">Premis cerita</Label>
        <Textarea
          id="premise"
          value={premise}
          onChange={(event) => setPremise(event.target.value)}
          placeholder="Tulis ide inti, konflik, dan suasana yang Anda inginkan…"
          rows={4}
          required
          disabled={disabled || busy}
        />
        <p className="text-xs text-muted-foreground">
          Contoh: “Di kota hujan abadi, seorang juru arsip menemukan surat yang
          datang dari masa depan.”
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="genre">Genre</Label>
          <select
            id="genre"
            className={selectClass}
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
            disabled={disabled || busy}
          >
            {GENRES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="style">Gaya penulisan</Label>
          <select
            id="style"
            className={selectClass}
            value={style}
            onChange={(event) => setStyle(event.target.value)}
            disabled={disabled || busy}
          >
            {WRITING_STYLES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="chapterCount">Jumlah bab</Label>
          <Input
            id="chapterCount"
            type="number"
            min={3}
            max={20}
            value={chapterCount}
            onChange={(event) => setChapterCount(Number(event.target.value))}
            disabled={disabled || busy}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="chapterLength">Panjang tiap bab</Label>
          <select
            id="chapterLength"
            className={selectClass}
            value={chapterLength}
            onChange={(event) =>
              setChapterLength(
                event.target.value as "short" | "medium" | "long",
              )
            }
            disabled={disabled || busy}
          >
            {CHAPTER_LENGTHS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="language">Bahasa novel</Label>
          <select
            id="language"
            className={selectClass}
            value={language}
            onChange={(event) => setLanguage(event.target.value as "id" | "en")}
            disabled={disabled || busy}
          >
            <option value="id">Indonesia</option>
            <option value="en">Inggris</option>
          </select>
        </div>
      </div>

      {localError || error ? (
        <p className="rounded-md bg-brand-soft px-3 py-2 text-sm text-brand">
          {localError || error}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={disabled || busy}
        className="w-full sm:w-auto"
      >
        {busy ? "Menyusun kerangka…" : "Susun kerangka dengan AI"}
      </Button>
    </form>
  );
}
