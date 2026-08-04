import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { FacebookIcon, WhatsAppIcon } from "@/components/social-icons";
import { getPageContent } from "@/lib/page-content";
import {
  contattiContentSchema,
  defaultContattiContent,
} from "@/lib/validation/page-content";

export async function SiteFooter() {
  const content = await getPageContent(
    "CONTATTI",
    contattiContentSchema,
    defaultContattiContent,
  );
  const socialLinks = [
    content.facebookUrl && {
      label: "Facebook",
      href: content.facebookUrl,
      icon: FacebookIcon,
    },
    content.whatsappUrl && {
      label: "Canale WhatsApp",
      href: content.whatsappUrl,
      icon: WhatsAppIcon,
    },
  ].filter(Boolean) as { label: string; href: string; icon: typeof FacebookIcon }[];

  return (
    <footer className="dark border-t border-brand-navy-deep/60 bg-brand-navy text-brand-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <BrandMark size={32} />
            <div>
              <p className="font-[family-name:var(--font-display)] text-sm font-semibold">
                PlayTravel
              </p>
              <p className="text-xs text-brand-cream/70">
                Gioca in vacanza con noi.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-full border border-brand-cream/25 text-brand-cream transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <nav className="flex flex-col gap-2 text-sm text-brand-cream/70">
          <span className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-cream/50">
            Esplora
          </span>
          <Link href="/tornei" className="w-fit hover:text-brand-gold">
            Tornei
          </Link>
          <Link href="/vacanze" className="w-fit hover:text-brand-gold">
            Vacanze e viaggi
          </Link>
          <Link href="/galleria" className="w-fit hover:text-brand-gold">
            Galleria
          </Link>
          <Link href="/chi-siamo" className="w-fit hover:text-brand-gold">
            Chi siamo
          </Link>
          <Link href="/unisciti-a-noi" className="w-fit hover:text-brand-gold">
            Unisciti a noi
          </Link>
        </nav>

        <nav className="flex flex-col gap-2 text-sm text-brand-cream/70">
          <span className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-cream/50">
            Informazioni
          </span>
          <Link href="/contatti" className="w-fit hover:text-brand-gold">
            Contatti
          </Link>
          <Link href="/privacy" className="w-fit hover:text-brand-gold">
            Privacy
          </Link>
        </nav>
      </div>
      <div className="border-t border-brand-navy-deep/60 px-4 py-4 text-center text-xs text-brand-cream/50">
        © {new Date().getFullYear()} PlayTravel — Associazione di burraco
      </div>
    </footer>
  );
}
