import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPageContent } from "@/lib/page-content";
import {
  contattiContentSchema,
  defaultContattiContent,
} from "@/lib/validation/page-content";
import { ContattiContentForm } from "./contatti-content-form";

export const metadata = { title: "Contatti & Social" };

export default async function AdminContattiPagina() {
  const content = await getPageContent(
    "CONTATTI",
    contattiContentSchema,
    defaultContattiContent,
  );

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold">Contatti & Social</h1>
      <Card>
        <CardHeader>
          <CardTitle>Testo e link</CardTitle>
        </CardHeader>
        <CardContent>
          <ContattiContentForm content={content} />
        </CardContent>
      </Card>
    </div>
  );
}
