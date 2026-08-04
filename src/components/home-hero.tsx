import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FocalImage } from "@/components/focal-image";

export function HomeHero({
  eyebrow,
  title,
  subtitle,
  media,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  media: { url: string; focalX: number; focalY: number } | null;
}) {
  return (
    <section
      className="relative overflow-hidden border-b border-brand-navy-deep/60 bg-brand-navy-deep"
      style={
        media
          ? undefined
          : {
              backgroundImage: [
                "radial-gradient(circle at 82% 15%, rgba(217,169,78,0.28), transparent 42%)",
                "radial-gradient(circle at 12% 85%, rgba(217,169,78,0.14), transparent 38%)",
                "radial-gradient(rgba(31,74,61,0.55) 1.4px, transparent 1.4px)",
              ].join(", "),
              backgroundSize: "auto, auto, 18px 18px",
            }
      }
    >
      {media && (
        <>
          <FocalImage media={media} alt="" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-deep via-brand-navy-deep/70 to-brand-navy-deep/30" />
        </>
      )}
      <div className="relative mx-auto flex max-w-3xl flex-col gap-5 px-4 py-16 sm:py-24">
        <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
          {eyebrow}
        </p>
        <h1 className="max-w-xl font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.1] text-brand-cream text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="max-w-md text-brand-cream/75">{subtitle}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="bg-brand-red text-brand-cream hover:bg-brand-red/90"
          >
            <Link href="/tornei">Gioca con Noi (Tornei)</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-brand-gold/50 bg-transparent text-brand-gold hover:bg-brand-gold/10 hover:text-brand-gold"
          >
            <Link href="/vacanze">Parti con Noi (Vacanze)</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
