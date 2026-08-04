import { RouteModal } from "@/components/route-modal";
import { TournamentDetail } from "@/app/tornei/[id]/tournament-detail";

export default async function TorneoModal({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RouteModal title="Dettaglio torneo">
      <TournamentDetail id={id} />
    </RouteModal>
  );
}
