import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="border-t border-brand-navy-deep/60 bg-brand-navy text-brand-cream">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-8 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-3">
          <BrandMark size={32} />
          <div>
            <p className="font-[family-name:var(--font-display)] text-sm font-semibold">
              PlayTravel Burraco
            </p>
            <p className="text-xs text-brand-cream/70">
              Gioca in vacanza con noi.
            </p>
          </div>
        </div>
        <nav className="flex gap-5 text-xs text-brand-cream/70">
          <Link href="/" className="hover:text-brand-gold">
            Tornei
          </Link>
          <Link href="/privacy" className="hover:text-brand-gold">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
