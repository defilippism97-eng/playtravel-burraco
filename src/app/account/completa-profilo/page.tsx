import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CompletaProfiloForm } from "./form";

export default async function CompletaProfiloPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.user.id },
    select: { firstName: true, lastName: true, phone: true },
  });

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="text-2xl font-semibold">Completa il tuo profilo</h1>
        <p className="text-muted-foreground">
          Per iscriverti a un torneo o prenotare un viaggio ci servono
          nome, cognome e numero di cellulare, per poterti contattare in
          caso di necessità.
        </p>
      </div>
      <CompletaProfiloForm
        defaultFirstName={user.firstName ?? ""}
        defaultLastName={user.lastName ?? ""}
        defaultPhone={user.phone ?? ""}
      />
    </div>
  );
}
