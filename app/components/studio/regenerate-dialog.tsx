import { useEffect, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";

type RegenerateDialogProps = {
  open: boolean;
  chapterNumber: number;
  remaining: string;
  busy: boolean;
  error: string;
  onOpenChange: (open: boolean) => void;
  onSubmit: (instruction: string) => Promise<void>;
};

export function RegenerateDialog({
  open,
  chapterNumber,
  remaining,
  busy,
  error,
  onOpenChange,
  onSubmit,
}: RegenerateDialogProps) {
  const [instruction, setInstruction] = useState("");

  useEffect(() => {
    if (!open) setInstruction("");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tulis ulang Bab {chapterNumber}</DialogTitle>
          <DialogDescription>
            AI menulis ulang bab ini dengan instruksi Anda. Sisa jatah:{" "}
            {remaining}.
          </DialogDescription>
        </DialogHeader>

        <Textarea
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          placeholder="Contoh: buat konfliknya lebih tegang dan akhiri dengan cliffhanger."
          rows={4}
          disabled={busy}
          autoFocus
        />

        {error ? <p className="text-sm text-brand">{error}</p> : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={busy}>
              Batal
            </Button>
          </DialogClose>
          <Button
            disabled={busy || instruction.trim().length < 3}
            onClick={() => void onSubmit(instruction.trim())}
          >
            {busy ? "Menulis ulang…" : "Tulis ulang bab"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
