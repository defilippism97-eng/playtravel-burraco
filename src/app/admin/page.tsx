import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = { title: "Amministrazione" };

export default async function AdminDashboardPage() {
  const pendingCount = await prisma.user.count({
    where: { approvalStatus: "PENDING" },
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Dashboard amministrazione</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/utenti">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle>Utenti</CardTitle>
              <CardDescription>
                {pendingCount > 0
                  ? `${pendingCount} richieste in attesa di approvazione`
                  : "Nessuna richiesta in attesa"}
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/admin/tornei">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle>Tornei</CardTitle>
              <CardDescription>
                Crea e gestisci i tornei (le iscrizioni avvengono via
                WhatsApp).
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/admin/sedi">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle>Sedi</CardTitle>
              <CardDescription>
                Strutture riutilizzabili per i tornei (nome, indirizzo).
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/admin/vacanze">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle>Vacanze e viaggi</CardTitle>
              <CardDescription>
                Crea e gestisci i viaggi, la galleria fotografica e le
                prenotazioni.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/admin/pagine">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle>Pagine del sito</CardTitle>
              <CardDescription>
                Testi e immagini di Home, Chi siamo, Contatti e Unisciti a
                noi.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/admin/galleria">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle>Galleria fotografica</CardTitle>
              <CardDescription>
                Foto e video liberi, divisi per Tornei e Vacanze.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/admin/tesseramento">
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle>Tesseramento</CardTitle>
              <CardDescription>
                Domande di ammissione a socio ricevute dal sito.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  );
}
