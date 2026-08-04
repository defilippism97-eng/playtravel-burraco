export const metadata = {
  title: "Chi siamo",
};

export default function ChiSiamoPage() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col items-center justify-center gap-3 px-4 py-20 text-center">
      <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
        In arrivo
      </p>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
        Chi siamo & Mission
      </h1>
      <p className="max-w-md text-muted-foreground">
        La nostra storia, la nostra missione e le persone che rendono
        possibile tutto questo. Pagina in preparazione.
      </p>
    </div>
  );
}
