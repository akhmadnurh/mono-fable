import { MessageCircle } from "lucide-react";
import { Button } from "~/components/ui/button";
import { adminContactMessage, withText } from "~/lib/utils";

type QuotaBannerProps = {
  email: string;
  contact: { whatsapp: string; telegram: string };
};

export function QuotaBanner({ email, contact }: QuotaBannerProps) {
  const message = adminContactMessage(email);

  return (
    <div className="rounded-lg border border-brand/25 bg-brand-soft p-4 sm:p-5">
      <p className="flex items-center gap-2 font-medium text-brand">
        <MessageCircle className="size-4" />
        Kuota generasi habis
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
        Akun <span className="font-medium">{email}</span> tidak punya slot untuk
        novel baru. Novel yang sudah ada tetap bisa dibaca, diedit, dan diunduh
        PDF. Hubungi admin untuk menambah kuota.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {contact.whatsapp ? (
          <Button asChild size="sm">
            <a
              href={withText(contact.whatsapp, message)}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp Admin
            </a>
          </Button>
        ) : null}
        {contact.telegram ? (
          <Button asChild size="sm" variant="outline">
            <a
              href={withText(contact.telegram, message)}
              target="_blank"
              rel="noreferrer"
            >
              Telegram Admin
            </a>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
