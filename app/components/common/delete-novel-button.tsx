import { useState } from "react";
import { useRevalidator } from "react-router";
import { Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";

type DeleteNovelButtonProps = {
  novelId: string;
  novelTitle: string;
  label?: string;
};

export function DeleteNovelButton({
  novelId,
  novelTitle,
  label = "Hapus",
}: DeleteNovelButtonProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const revalidator = useRevalidator();

  async function remove() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/novels/${novelId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        setError(payload.error ?? "Gagal menghapus novel.");
        return;
      }
      setOpen(false);
      revalidator.revalidate();
    } catch {
      setError("Koneksi gagal. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError("");
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-muted-foreground hover:text-brand"
        >
          <Trash2 className="size-3.5" />
          <span className="sr-only sm:not-sr-only">{label}</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus novel?</DialogTitle>
          <DialogDescription>
            Novel “{novelTitle}” akan dihapus permanen beserta seluruh babnya.
            Tindakan ini tidak bisa dibatalkan.
          </DialogDescription>
        </DialogHeader>
        {error ? <p className="text-sm text-brand">{error}</p> : null}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={busy}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="default"
            onClick={() => void remove()}
            disabled={busy}
          >
            {busy ? "Menghapus…" : "Hapus permanen"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
