import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = { title: "Pagine del sito" };

const pages = [
  {
    href: "/admin/pagine/home",
    title: "Home",
    description: "Testo e immagine di sfondo della pagina iniziale.",
  },
  {
    href: "/admin/pagine/chi-siamo",
    title: "Chi siamo & Mission",
    description: "Mission, storia con galleria fotografica, card del presidente.",
  },
  {
    href: "/admin/pagine/contatti",
    title: "Contatti & Social",
    description: "Testo di presentazione e link ai canali social.",
  },
  {
    href: "/admin/pagine/unisciti-a-noi",
    title: "Unisciti a noi",
    description: "Vantaggi socio, quota associativa e dati per il bonifico.",
  },
];

export default function AdminPaginePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Pagine del sito</h1>
        <p className="text-sm text-muted-foreground">
          Modifica i testi e le immagini delle pagine pubbliche senza bisogno
          di uno sviluppatore.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {pages.map((p) => (
          <Link key={p.href} href={p.href}>
            <Card className="transition-colors hover:bg-muted/50">
              <CardHeader>
                <CardTitle>{p.title}</CardTitle>
                <CardDescription>{p.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
