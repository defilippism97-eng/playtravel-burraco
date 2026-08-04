import { RouteModal } from "@/components/route-modal";
import { TripDetail } from "@/app/vacanze/[id]/trip-detail";

export default async function VacanzaModal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RouteModal title="Dettaglio viaggio">
      <TripDetail id={id} />
    </RouteModal>
  );
}
