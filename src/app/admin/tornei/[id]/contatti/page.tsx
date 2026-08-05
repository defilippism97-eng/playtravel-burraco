import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { levelLabel } from "@/lib/level";
import { formatEuro } from "@/lib/currency";
import { whatsappDisplay, whatsappLink, whatsappDigits } from "@/lib/phone";
import { buildParticipantContacts } from "@/lib/participant-contacts";
import { CopyAllButton } from "@/components/copy-all-button";

export default async function ContattiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: tournamentId } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
    select: { title: true },
  });
  if (!tournament) notFound();

  const contacts = await buildParticipantContacts(tournamentId);
  const phoneNumbers = contacts.map((c) => whatsappDisplay(c.phone));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">{tournament.title}</h1>
        <p className="text-muted-foreground">
          Contatti dei partecipanti ({contacts.length}) — elenco per
          l&apos;associazione, distinto dall&apos;esportazione per il
          gestionale.
        </p>
      </div>
      <Link
        href={`/admin/tornei/${tournamentId}/iscritti`}
        className="text-sm underline"
      >
        Torna a iscritti
      </Link>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Elenco contatti</CardTitle>
          <CopyAllButton values={phoneNumbers} label="Copia tutti i numeri" />
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {contacts.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessun iscritto ancora.
            </p>
          )}
          {contacts.map((c) => (
            <div
              key={c.registrationId}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <div>
                <p className="font-medium">
                  {c.name}{" "}
                  <Badge variant="outline" className="ml-1 text-[10px]">
                    {levelLabel[c.level as keyof typeof levelLabel]}
                  </Badge>
                </p>
                <p className="text-muted-foreground">
                  <a
                    href={whatsappLink(c.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {whatsappDisplay(c.phone)}
                  </a>
                  {c.email && <> · {c.email}</>}
                  {c.fantasyName && <> · &quot;{c.fantasyName}&quot;</>}
                </p>
              </div>
              <p className="font-medium">
                {c.quotaCents != null ? formatEuro(c.quotaCents) : "—"}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
      {contacts.some((c) => whatsappDigits(c.phone).length < 8) && (
        <p className="text-xs text-muted-foreground">
          Nota: alcuni numeri sembrano incompleti o non normalizzabili —
          verificali prima di usarli per un invio massivo.
        </p>
      )}
    </div>
  );
}
