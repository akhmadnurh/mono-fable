import { useState } from "react";
import { BookCover } from "~/components/cover/BookCover";
import { findPreset, PRESETS } from "~/components/cover/presets";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import type { CoverConfig, NovelJSON } from "~/lib/schemas/novel";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type CoverCustomizerProps = {
  novel: NovelJSON;
  onSave: (cover: CoverConfig) => Promise<void>;
};

export function CoverCustomizer({ novel, onSave }: CoverCustomizerProps) {
  const [cover, setCover] = useState<CoverConfig>(novel.cover);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const preset = findPreset(cover.preset);
  const palette =
    preset.palettes.find((item) => item.id === cover.palette) ??
    preset.palettes[0];
  const colors = cover.customColors ?? palette.colors;

  function selectPreset(id: string) {
    const nextPreset = findPreset(id);
    setCover((current) => ({
      ...current,
      preset: nextPreset.id,
      palette: nextPreset.palettes[0].id,
      customColors: current.customColors
        ? nextPreset.palettes[0].colors
        : undefined,
    }));
    setSaved(false);
  }

  function toggleCustom(enabled: boolean) {
    setCover((current) => ({
      ...current,
      customColors: enabled ? colors : undefined,
    }));
    setSaved(false);
  }

  function updateColor(key: "primary" | "secondary" | "accent", value: string) {
    setCover((current) => ({
      ...current,
      customColors: { ...colors, [key]: value },
    }));
    setSaved(false);
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      await onSave(cover);
      setSaved(true);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Gagal menyimpan cover.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="mx-auto w-40">
        <BookCover
          cover={cover}
          title={novel.title}
          genre={novel.meta.genre}
          size="md"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cover-preset">Preset desain</Label>
        <select
          id="cover-preset"
          className={selectClass}
          value={cover.preset}
          onChange={(event) => selectPreset(event.target.value)}
        >
          {PRESETS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {!cover.customColors ? (
        <div className="space-y-1.5">
          <Label htmlFor="cover-palette">Palet warna</Label>
          <select
            id="cover-palette"
            className={selectClass}
            value={palette.id}
            onChange={(event) => {
              setCover((current) => ({
                ...current,
                palette: event.target.value,
              }));
              setSaved(false);
            }}
          >
            {preset.palettes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-[#b23a2a]"
          checked={Boolean(cover.customColors)}
          onChange={(event) => toggleCustom(event.target.checked)}
        />
        Gunakan warna kustom
      </label>

      {cover.customColors ? (
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["primary", "Dasar"],
              ["secondary", "Pola"],
              ["accent", "Aksen"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-1">
              <Label htmlFor={`color-${key}`} className="text-xs">
                {label}
              </Label>
              <input
                id={`color-${key}`}
                type="color"
                value={colors[key]}
                onChange={(event) => updateColor(key, event.target.value)}
                className="h-9 w-full cursor-pointer rounded-md border border-input bg-card p-0.5"
              />
            </div>
          ))}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="cover-bg">URL gambar latar (opsional)</Label>
        <Input
          id="cover-bg"
          type="url"
          placeholder="https://…"
          value={cover.backgroundImageUrl ?? ""}
          onChange={(event) => {
            setCover((current) => ({
              ...current,
              backgroundImageUrl: event.target.value,
            }));
            setSaved(false);
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5">
          <Label htmlFor="cover-author">Nama penulis</Label>
          <Input
            id="cover-author"
            value={cover.authorName ?? ""}
            onChange={(event) => {
              setCover((current) => ({
                ...current,
                authorName: event.target.value,
              }));
              setSaved(false);
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cover-title">Judul di cover</Label>
          <Input
            id="cover-title"
            placeholder={novel.title}
            value={cover.titleOverride ?? ""}
            onChange={(event) => {
              setCover((current) => ({
                ...current,
                titleOverride: event.target.value,
              }));
              setSaved(false);
            }}
          />
        </div>
      </div>

      {error ? <p className="text-sm text-brand">{error}</p> : null}
      {saved && !error ? (
        <p className="text-sm text-muted-foreground">Cover tersimpan.</p>
      ) : null}

      <Button className="w-full" onClick={() => void save()} disabled={busy}>
        {busy ? "Menyimpan…" : "Simpan cover"}
      </Button>
    </div>
  );
}
