import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { Badge } from "~/components/ui/badge";
import type { NovelJSON } from "~/lib/schemas/novel";

type StepOutlineProps = {
  novel: NovelJSON;
  busy: boolean;
  error: string;
  onSave: (novel: NovelJSON) => Promise<void>;
  onStart: () => Promise<void>;
};

export function StepOutline({
  novel: initial,
  busy,
  error,
  onSave,
  onStart,
}: StepOutlineProps) {
  const [novel, setNovel] = useState<NovelJSON>(initial);

  function updateCharacter(
    index: number,
    patch: Partial<NovelJSON["storyBible"]["characters"][number]>,
  ) {
    setNovel((current) => ({
      ...current,
      storyBible: {
        ...current.storyBible,
        characters: current.storyBible.characters.map((character, i) =>
          i === index ? { ...character, ...patch } : character,
        ),
      },
    }));
  }

  function addCharacter() {
    setNovel((current) => ({
      ...current,
      storyBible: {
        ...current.storyBible,
        characters: [
          ...current.storyBible.characters,
          { name: "", role: "Pendukung", description: "" },
        ],
      },
    }));
  }

  function removeCharacter(index: number) {
    setNovel((current) => ({
      ...current,
      storyBible: {
        ...current.storyBible,
        characters: current.storyBible.characters.filter((_, i) => i !== index),
      },
    }));
  }

  function updateOutline(
    index: number,
    patch: Partial<NovelJSON["outline"][number]>,
  ) {
    setNovel((current) => ({
      ...current,
      outline: current.outline.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="title">Judul novel</Label>
          <Input
            id="title"
            value={novel.title}
            onChange={(event) =>
              setNovel((current) => ({ ...current, title: event.target.value }))
            }
            disabled={busy}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="synopsis">Sinopsis</Label>
          <Textarea
            id="synopsis"
            rows={4}
            value={novel.synopsis}
            onChange={(event) =>
              setNovel((current) => ({
                ...current,
                synopsis: event.target.value,
              }))
            }
            disabled={busy}
          />
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Story bible</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCharacter}
          >
            <Plus className="size-3.5" /> Karakter
          </Button>
        </div>

        <div className="space-y-3">
          {novel.storyBible.characters.map((character, index) => (
            <div
              key={index}
              className="grid gap-2 rounded-md border p-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <Input
                value={character.name}
                placeholder="Nama"
                onChange={(event) =>
                  updateCharacter(index, { name: event.target.value })
                }
                disabled={busy}
              />
              <Input
                value={character.role}
                placeholder="Peran (protagonis, antagonis…)"
                onChange={(event) =>
                  updateCharacter(index, { role: event.target.value })
                }
                disabled={busy}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeCharacter(index)}
                aria-label="Hapus karakter"
                disabled={busy}
              >
                <Trash2 className="size-4" />
              </Button>
              <Textarea
                className="sm:col-span-3"
                rows={2}
                value={character.description}
                placeholder="Deskripsi & motivasi"
                onChange={(event) =>
                  updateCharacter(index, { description: event.target.value })
                }
                disabled={busy}
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="worldbuilding">Latar dunia</Label>
            <Textarea
              id="worldbuilding"
              rows={3}
              value={novel.storyBible.worldbuilding}
              onChange={(event) =>
                setNovel((current) => ({
                  ...current,
                  storyBible: {
                    ...current.storyBible,
                    worldbuilding: event.target.value,
                  },
                }))
              }
              disabled={busy}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Catatan konsistensi</Label>
            <Textarea
              id="notes"
              rows={3}
              value={novel.storyBible.notes}
              onChange={(event) =>
                setNovel((current) => ({
                  ...current,
                  storyBible: {
                    ...current.storyBible,
                    notes: event.target.value,
                  },
                }))
              }
              disabled={busy}
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold">
          Outline bab ({novel.outline.length})
        </h2>
        <div className="space-y-2">
          {novel.outline.map((item, index) => (
            <div key={item.number} className="rounded-md border p-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{item.number}</Badge>
                <Input
                  value={item.title}
                  onChange={(event) =>
                    updateOutline(index, { title: event.target.value })
                  }
                  disabled={busy}
                />
              </div>
              <Textarea
                className="mt-2"
                rows={2}
                value={item.summary}
                onChange={(event) =>
                  updateOutline(index, { summary: event.target.value })
                }
                disabled={busy}
              />
            </div>
          ))}
        </div>
      </section>

      {error ? (
        <p className="rounded-md bg-brand-soft px-3 py-2 text-sm text-brand">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => void onSave(novel)}
        >
          Simpan draf
        </Button>
        <Button
          type="button"
          disabled={busy}
          onClick={async () => {
            await onSave(novel);
            await onStart();
          }}
        >
          {busy ? "Menyiapkan…" : "Setujui & mulai menulis"}
        </Button>
      </div>
    </div>
  );
}
