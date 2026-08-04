export const metadata = {
  title: "Unisciti a noi",
};

export default function UniscitiANoiPage() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col items-center justify-center gap-3 px-4 py-20 text-center">
      <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
        In arrivo
      </p>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
        Diventa socio
      </h1>
      <p className="max-w-md text-muted-foreground">
        Il modulo di tesseramento ABI Opes online è in preparazione. Per ora
        contattaci direttamente per iscriverti.
      </p>
    </div>
  );
}
