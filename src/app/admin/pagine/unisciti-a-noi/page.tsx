import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPageContent } from "@/lib/page-content";
import {
  uniscitiContentSchema,
  defaultUniscitiContent,
} from "@/lib/validation/page-content";
import { UniscitiContentForm } from "./unisciti-content-form";

export const metadata = { title: "Unisciti a noi" };

export default async function AdminUniscitiPagina() {
  const content = await getPageContent(
    "UNISCITI_A_NOI",
    uniscitiContentSchema,
    defaultUniscitiContent,
  );

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Unisciti a noi</h1>
      {!content.iban && (
        <div className="rounded-md border border-brand-gold/40 bg-brand-gold/10 px-4 py-3 text-sm">
          L&apos;IBAN non è ancora impostato: il modulo di tesseramento
          pubblico non mostrerà i dati per il bonifico finché non lo
          compili qui sotto.
        </div>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Testo e dati per il bonifico</CardTitle>
        </CardHeader>
        <CardContent>
          <UniscitiContentForm content={content} />
        </CardContent>
      </Card>
    </div>
  );
}
