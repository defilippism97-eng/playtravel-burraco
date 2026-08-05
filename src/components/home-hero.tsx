import Link from "next/link";
import { Spade, Palmtree } from "lucide-react";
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
          {/* Sfumatura concentrata dove sta il testo (sinistra + basso),
              non uniforme su tutta l'immagine: il resto resta luminoso. */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: [
                "linear-gradient(105deg, rgba(12,26,38,0.92) 0%, rgba(12,26,38,0.8) 38%, rgba(12,26,38,0.35) 62%, transparent 80%)",
                "linear-gradient(to top, rgba(12,26,38,0.75) 0%, rgba(12,26,38,0.15) 55%, transparent 75%)",
              ].join(", "),
            }}
          />
        </>
      )}
      <div
        className={`relative mx-auto flex max-w-3xl flex-col gap-5 px-4 py-16 sm:py-24 ${media ? "min-h-[420px] justify-center sm:min-h-[520px]" : ""}`}
      >
        {/* Pannello sfumato/sfocato dietro al testo: garantisce leggibilità
            indipendentemente da quanto è "chiara" la foto in quel punto,
            invece di affidarsi solo alla sfumatura sull'intera immagine. */}
        <div
          className={
            media
              ? "flex flex-col gap-4 rounded-2xl bg-brand-navy-deep/40 p-5 backdrop-blur-[2px] sm:p-6"
              : "flex flex-col gap-4"
          }
        >
          <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
            {eyebrow}
          </p>
          <h1 className="max-w-xl font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.1] text-brand-cream text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="max-w-md text-brand-cream/85">{subtitle}</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="gap-2 bg-brand-red text-brand-cream hover:bg-brand-red/90"
          >
            <Link href="/tornei">
              <Spade className="size-4" />
              Gioca con Noi (Tornei)
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            className="gap-2 bg-brand-gold text-brand-navy-deep hover:bg-brand-gold/90"
          >
            <Link href="/vacanze">
              <Palmtree className="size-4" />
              Parti con Noi (Vacanze)
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
