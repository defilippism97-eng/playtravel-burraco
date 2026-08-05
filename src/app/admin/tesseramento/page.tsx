import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusSelect } from "./status-select";
import { DocumentsManager } from "./documents-manager";

export const metadata = { title: "Tesseramento" };

export default async function AdminTesseramentoPage() {
  const [applications, documents] = await Promise.all([
    prisma.membershipApplication.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.membershipDocument.findMany({ orderBy: { order: "asc" } }),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Domande di tesseramento</h1>

      <Card>
        <CardHeader>
          <CardTitle>Documenti ufficiali</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentsManager documents={documents} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Elenco domande</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {applications.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessuna domanda ricevuta.
            </p>
          )}
          {applications.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium">
                  {a.firstName} {a.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {a.email} · {a.phone}
                </p>
                <p className="text-xs text-muted-foreground">
                  Nato/a a {a.birthPlace} ·{" "}
                  {new Intl.DateTimeFormat("it-IT").format(a.birthDate)} ·
                  CF {a.fiscalCode}
                </p>
                <p className="text-xs text-muted-foreground">
                  {a.residenceAddress}, {a.postalCode} {a.residenceCity}
                </p>
              </div>
              <StatusSelect id={a.id} status={a.status} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
