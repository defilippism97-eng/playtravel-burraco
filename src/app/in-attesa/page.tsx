import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function InAttesaPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.approvalStatus === "APPROVED") {
    redirect("/");
  }

  const rejected = session.user.approvalStatus === "REJECTED";

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16 text-center">
      <Card>
        <CardHeader>
          <CardTitle>
            {rejected ? "Richiesta non approvata" : "Account in attesa di approvazione"}
          </CardTitle>
          <CardDescription>
            {rejected
              ? "Un amministratore ha rifiutato questa richiesta di accesso. Se pensi si tratti di un errore, contatta l'associazione."
              : "Il tuo account è stato creato ma deve ancora essere approvato da un amministratore. Riceverai accesso completo non appena la richiesta verrà accettata."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <Button type="submit" variant="outline">
              Esci
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
