import { useCallback, useEffect, useState } from "react";
import { useLoaderData, useNavigate } from "react-router";
import { Loader2 } from "lucide-react";
import { QuotaBanner } from "~/components/common/quota-banner";
import { Button } from "~/components/ui/button";
import { StepConfig } from "~/components/wizard/step-config";
import { StepGenerate } from "~/components/wizard/step-generate";
import { StepOutline } from "~/components/wizard/step-outline";
import { env } from "~/lib/env.server";
import type { NovelJSON } from "~/lib/schemas/novel";
import type { StepConfig as StepConfigType } from "~/lib/schemas/wizard";
import { cn } from "~/lib/utils";
import { requireUser } from "~/services/auth.server";

export async function loader({ request }: { request: Request }) {
  const user = await requireUser(request);
  return {
    user,
    contact: { whatsapp: env.ADMIN_WA_URL, telegram: env.ADMIN_TELEGRAM_URL },
  };
}

type Stage = "config" | "outline" | "generate";

const STEPS = [
  { id: "config", label: "Konfigurasi" },
  { id: "outline", label: "Kerangka" },
  { id: "generate", label: "Menulis" },
] as const;

export default function CreatePage() {
  const { user, contact } = useLoaderData<typeof loader>();
  const navigate = useNavigate();
  const quotaEmpty = user.role !== "ADMIN" && user.novelQuota <= 0;

  const [stage, setStage] = useState<Stage>("config");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [novelId, setNovelId] = useState<string | null>(null);
  const [novel, setNovel] = useState<NovelJSON | null>(null);
  const [premise, setPremise] = useState("");
  const [outlineError, setOutlineError] = useState("");
  const [outlineRunId, setOutlineRunId] = useState(0);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("monofable:premise");
      if (stored) {
        setPremise(stored);
        sessionStorage.removeItem("monofable:premise");
      }
    } catch {
      // sessionStorage tidak tersedia
    }
  }, []);

  // Kerangka disusun di background: poll sampai DRAFT (siap disunting) atau PAUSED (gagal).
  useEffect(() => {
    if (stage !== "outline" || !novelId || novel) return;

    let active = true;
    let timer: number | undefined;

    async function poll() {
      try {
        const response = await fetch(`/api/novels/${novelId}/status`);
        const payload = await response.json();
        if (!active) return;

        if (!response.ok) {
          setOutlineError(payload.error ?? "Gagal memuat status kerangka.");
          return;
        }

        if (payload.status === "DRAFT") {
          const detail = await fetch(`/api/novels/${novelId}`);
          const body = await detail.json();
          if (!active) return;
          if (!detail.ok) {
            setOutlineError(body.error ?? "Gagal memuat kerangka.");
            return;
          }
          setNovel(body.novel);
          return;
        }

        if (payload.status === "PAUSED") {
          setOutlineError(
            payload.error ?? "Penyusunan kerangka terhenti. Coba lagi.",
          );
          return;
        }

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
  }, [stage, novelId, novel, outlineRunId]);

  async function handleConfig(config: StepConfigType) {
    setBusy(true);
    setError("");
    setOutlineError("");
    try {
      const response = await fetch("/api/outline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Gagal menyusun kerangka.");
        return;
      }
      setNovelId(payload.novelId);
      setNovel(null);
      setStage("outline");
    } catch {
      setError("Koneksi gagal. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function retryOutline() {
    if (!novelId) return;
    setOutlineError("");
    try {
      // Kalau ternyata kerangka sudah selesai, langsung tampilkan hasilnya.
      const detail = await fetch(`/api/novels/${novelId}`);
      if (detail.ok) {
        const body = (await detail.json()) as {
          status: string;
          novel: NovelJSON;
        };
        if (body.status === "DRAFT") {
          setNovel(body.novel);
          return;
        }
      }

      const response = await fetch(`/api/novels/${novelId}`, {
        method: "POST",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setOutlineError(
          payload.error ?? "Gagal mengulang penyusunan kerangka.",
        );
        return;
      }
      setOutlineRunId((value) => value + 1);
    } catch {
      setOutlineError("Koneksi gagal. Coba lagi.");
    }
  }

  async function saveNovel(updated: NovelJSON) {
    if (!novelId) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/novels/${novelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: updated.title,
          synopsis: updated.synopsis,
          storyBible: updated.storyBible,
          outline: updated.outline,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Gagal menyimpan.");
        return;
      }
      setNovel(payload.novel);
    } catch {
      setError("Koneksi gagal.");
    } finally {
      setBusy(false);
    }
  }

  async function startGeneration() {
    if (!novelId) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/novels/${novelId}/start`, {
        method: "POST",
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Gagal memulai generasi.");
        return;
      }
      setStage("generate");
    } catch {
      setError("Koneksi gagal.");
    } finally {
      setBusy(false);
    }
  }

  const complete = useCallback(() => {
    if (novelId) navigate(`/novel/${novelId}`);
  }, [novelId, navigate]);

  const activeIndex = STEPS.findIndex((step) => step.id === stage);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <ol className="flex flex-wrap items-center gap-3 text-sm">
        {STEPS.map((step, index) => (
          <li key={step.id} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full border text-xs",
                index === activeIndex && "border-brand bg-brand text-white",
                index < activeIndex && "border-brand text-brand",
              )}
            >
              {index + 1}
            </span>
            <span
              className={cn(
                index === activeIndex ? "font-medium" : "text-muted-foreground",
              )}
            >
              {step.label}
            </span>
            {index < STEPS.length - 1 ? (
              <span className="h-px w-6 bg-border" />
            ) : null}
          </li>
        ))}
      </ol>

      <div className="mt-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {stage === "config"
            ? "Novel baru"
            : stage === "outline"
              ? "Periksa kerangka"
              : "Generasi bab"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {stage === "config"
            ? "Satu premis, lalu AI menyusun judul, sinopsis, story bible, dan outline."
            : stage === "outline"
              ? "Semua masih bisa disunting sebelum bab ditulis."
              : "Diperbarui otomatis; aman ditinggal."}
        </p>
      </div>

      {quotaEmpty && stage === "config" ? (
        <div className="mt-6">
          <QuotaBanner email={user.email} contact={contact} />
        </div>
      ) : null}

      <div className="mt-8">
        {stage === "config" ? (
          <StepConfig
            initialPremise={premise}
            disabled={quotaEmpty}
            busy={busy}
            error={error}
            onSubmit={(config) => void handleConfig(config)}
          />
        ) : null}

        {stage === "outline" && !novel ? (
          <OutlinePending
            error={outlineError}
            onRetry={() => void retryOutline()}
          />
        ) : null}

        {stage === "outline" && novel ? (
          <StepOutline
            novel={novel}
            busy={busy}
            error={error}
            onSave={saveNovel}
            onStart={startGeneration}
          />
        ) : null}

        {stage === "generate" && novelId && novel ? (
          <StepGenerate
            novelId={novelId}
            title={novel.title}
            onComplete={complete}
          />
        ) : null}
      </div>
    </div>
  );
}

function OutlinePending({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  if (error) {
    return (
      <div className="flex flex-col gap-3 rounded-md border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-brand">{error}</p>
        <Button type="button" onClick={onRetry} className="shrink-0">
          Coba lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed px-6 py-14 text-center">
      <Loader2 className="size-7 animate-spin text-brand" />
      <div>
        <p className="font-medium">Menyusun kerangka…</p>
        <p className="mt-1 text-sm text-muted-foreground">
          AI sedang menyusun judul, sinopsis, karakter, dan outline bab. Tetap
          berjalan di server walau kamu menutup halaman ini.
        </p>
      </div>
    </div>
  );
}
