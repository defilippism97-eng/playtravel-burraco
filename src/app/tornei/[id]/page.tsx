import { TournamentDetail } from "./tournament-detail";

export default async function TorneoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <TournamentDetail id={id} />
    </div>
  );
}
