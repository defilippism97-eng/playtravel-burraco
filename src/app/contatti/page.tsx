import { FacebookIcon, WhatsAppIcon } from "@/components/social-icons";

export const metadata = {
  title: "Contatti",
};

export default function ContattiPage() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
        Contatti e social
      </h1>
      <p className="max-w-md text-muted-foreground">
        Seguici sui nostri canali per non perdere tornei e viaggi.
      </p>
      <div className="flex gap-4">
        <a
          href="https://www.facebook.com/61572984722278/"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:border-brand-gold hover:text-brand-gold"
        >
          <FacebookIcon className="size-4" /> Facebook
        </a>
        <a
          href="https://whatsapp.com/channel/0029Vb2sFeLKLaHsx0wM5k1z"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm hover:border-brand-gold hover:text-brand-gold"
        >
          <WhatsAppIcon className="size-4" /> Canale WhatsApp
        </a>
      </div>
    </div>
  );
}
