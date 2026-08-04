export const metadata = {
  title: "Vacanze e viaggi",
};

export default function VacanzePage() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col items-center justify-center gap-3 px-4 py-20 text-center">
      <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
        In arrivo
      </p>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
        Vacanze e viaggi con Burraco
      </h1>
      <p className="max-w-md text-muted-foreground">
        Stiamo preparando il catalogo dei nostri weekend, settimane e
        soggiorni di festività in compagnia. Torna presto per scoprirli.
      </p>
    </div>
  );
}
