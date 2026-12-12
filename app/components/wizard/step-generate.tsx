import { useEffect, useState } from "react";
import { Check, CircleDashed, Loader2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Progress } from "~/components/ui/progress";

type StatusPayload = {
  status: "DRAFT" | "GENERATING" | "PAUSED" | "COMPLETED";
  regenUsed: number;
  maxRegen: number;
  chapters: { number: number; title: string; status: "done" | "pending" }[];
};

type StepGenerateProps = {
  novelId: string;
  title: string;
  onComplete: () => void;
};

export function StepGenerate({
  novelId,
  title,
  onComplete,
}: StepGenerateProps) {
  const [data, setData] = useState<StatusPayload | null>(null);
  const [error, setError] = useState("");
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;

    async function poll() {
      try {
        const response = await fetch(`/api/novels/${novelId}/status`);
        const payload = await response.json();
        if (!active) return;

        if (!response.ok) {
          setError(payload.error ?? "Gagal memuat status.");
          return;
        }

        setData(payload);
        setError("");

        if (payload.status === "COMPLETED") {
          onComplete();
          return;
        }
        if (payload.status === "PAUSED") return;

        timer = window.setTimeout(poll, 2500);
      } catch {
        if (active) timer = window.setTimeout(poll, 4000);
      }
    }

    void poll();

    return () => {
      active = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [novelId, runId, onComplete]);

  async function resume() {
    setError("");
    const response = await fetch(`/api/novels/${novelId}/start`, {
      method: "POST",
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(payload.error ?? "Gagal melanjutkan.");
      return;
    }
    setData((current) =>
      current ? { ...current, status: "GENERATING" } : current,
    );
    setRunId((value) => value + 1);
  }

  const done =
    data?.chapters.filter((chapter) => chapter.status === "done").length ?? 0;
  const total = data?.chapters.length ?? 0;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const paused = data?.status === "PAUSED";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          {paused ? "Generasi terhenti" : "Menulis bab demi bab"} — tetap
          berjalan di server walau tab ditutup.
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold">{title}</h2>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span>
            {done}/{total} bab selesai
          </span>
          <span className="text-muted-foreground">{percent}%</span>
        </div>
        <Progress value={percent} />
      </div>

      {error ? (
        <p className="rounded-md bg-brand-soft px-3 py-2 text-sm text-brand">
          {error}
        </p>
      ) : null}

      <ol className="divide-y rounded-md border">
        {(data?.chapters ?? []).map((chapter) => (
          <li
            key={chapter.number}
            className="flex items-center gap-3 px-4 py-3 text-sm"
          >
            {chapter.status === "done" ? (
              <Check className="size-4 shrink-0 text-brand" />
            ) : paused ? (
              <CircleDashed className="size-4 shrink-0 text-muted-foreground" />
            ) : (
              <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />
            )}
            <span className="text-muted-foreground">Bab {chapter.number}</span>
            <span className="truncate">{chapter.title}</span>
          </li>
        ))}
      </ol>

      {paused ? (
        <div className="flex flex-col gap-2 rounded-md border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Generasi terhenti (mis. timeout AI). Lanjutkan tanpa memotong kuota
            lagi.
          </p>
          <Button type="button" onClick={() => void resume()}>
            Lanjutkan
          </Button>
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Anda boleh menutup halaman ini — progres tetap tersimpan dan bisa
        dilanjutkan dari Perpustakaan.
      </p>
    </div>
  );
}
