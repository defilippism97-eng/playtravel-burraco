export function HomeHero() {
  return (
    <section
      className="relative overflow-hidden border-b border-brand-navy-deep/60 bg-brand-navy-deep"
      style={{
        backgroundImage: [
          "radial-gradient(circle at 82% 15%, rgba(217,169,78,0.28), transparent 42%)",
          "radial-gradient(circle at 12% 85%, rgba(217,169,78,0.14), transparent 38%)",
          "radial-gradient(rgba(31,74,61,0.55) 1.4px, transparent 1.4px)",
        ].join(", "),
        backgroundSize: "auto, auto, 18px 18px",
      }}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-14 sm:py-20">
        <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
          Associazione di burraco
        </p>
        <h1 className="max-w-xl font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.1] text-brand-cream text-balance sm:text-5xl">
          Gioca e divertiti con noi
        </h1>
        <p className="max-w-md text-brand-cream/75">
          Il calendario dei nostri tornei di burraco: trova la prossima
          serata, prenota il tuo tavolo e ritrova gli amici di sempre.
        </p>
      </div>
    </section>
  );
}
