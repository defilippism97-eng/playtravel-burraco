import { TripDetail } from "./trip-detail";

export default async function VacanzaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ prenotato?: string }>;
}) {
  const { id } = await params;
  const { prenotato } = await searchParams;
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {prenotato && (
        <div className="mb-4 rounded-md border border-brand-green/30 bg-brand-green/10 px-4 py-3 text-sm text-brand-green">
          Richiesta di prenotazione inviata. Ti contatteremo per la conferma.
        </div>
      )}
      <TripDetail id={id} />
    </div>
  );
}
