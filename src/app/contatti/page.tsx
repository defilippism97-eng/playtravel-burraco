import { Mail } from "lucide-react";
import { getPageContent } from "@/lib/page-content";
import {
  contattiContentSchema,
  defaultContattiContent,
} from "@/lib/validation/page-content";
import { FacebookIcon, WhatsAppIcon } from "@/components/social-icons";

export const metadata = {
  title: "Contatti",
};

export default async function ContattiPage() {
  const content = await getPageContent(
    "CONTATTI",
    contattiContentSchema,
    defaultContattiContent,
  );

  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
        {content.title}
      </h1>
      {content.body && (
        <p className="max-w-md text-muted-foreground">{content.body}</p>
      )}
      <div className="flex gap-4">
        {content.facebookUrl && (
          <a
            href={content.facebookUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:border-brand-gold hover:text-brand-gold"
          >
            <FacebookIcon className="size-4" /> Facebook
          </a>
        )}
        {content.whatsappUrl && (
          <a
            href={content.whatsappUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:border-brand-gold hover:text-brand-gold"
          >
            <WhatsAppIcon className="size-4" /> Canale WhatsApp
          </a>
        )}
      </div>

      {(content.contactEmail || content.contactPhone) && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">Per ulteriori informazioni:</p>
          <div className="flex flex-wrap justify-center gap-4">
            {content.contactEmail && (
              <a
                href={`mailto:${content.contactEmail}`}
                className="flex items-center gap-2 rounded-full bg-brand-red px-4 py-2 text-sm text-brand-cream hover:bg-brand-red/90"
              >
                <Mail className="size-4" /> Scrivici una email
              </a>
            )}
            {content.contactPhone && (
              <a
                href={`https://wa.me/${content.contactPhone}`}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm text-white hover:bg-[#25D366]/90"
              >
                <WhatsAppIcon className="size-4" /> Scrivici su WhatsApp
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
