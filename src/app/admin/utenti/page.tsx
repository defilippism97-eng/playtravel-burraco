import { prisma } from "@/lib/prisma";
import { getAppSettings } from "@/lib/user-access";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PendingUserActions, DeleteUserButton } from "./user-actions";
import { AutoApproveToggle } from "./auto-approve-toggle";

export const metadata = { title: "Gestione utenti" };

const statusLabel: Record<string, { label: string; variant: "default" | "secondary" | "destructive" }> = {
  PENDING: { label: "In attesa", variant: "secondary" },
  APPROVED: { label: "Approvato", variant: "default" },
  REJECTED: { label: "Rifiutato", variant: "destructive" },
};

export default async function AdminUtentiPage() {
  const [settings, pendingUsers, otherUsers] = await Promise.all([
    getAppSettings(),
    prisma.user.findMany({
      where: { approvalStatus: "PENDING" },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.findMany({
      where: { approvalStatus: { not: "PENDING" } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Gestione utenti</h1>
        <p className="text-muted-foreground">
          Approva le nuove registrazioni o attiva l&apos;approvazione
          automatica.
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <AutoApproveToggle initial={settings.autoApproveSignups} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Richieste in attesa ({pendingUsers.length})</CardTitle>
          <CardDescription>
            Nuovi utenti che devono essere approvati per accedere.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {pendingUsers.length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              Nessuna richiesta in attesa.
            </p>
          )}
          {pendingUsers.map((user) => (
            <div
              key={user.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <PendingUserActions userId={user.id} />
                <DeleteUserButton userId={user.id} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Altri utenti</CardTitle>
          <CardDescription>
            Storico delle richieste già gestite.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {otherUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between py-3"
            >
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {user.role === "ADMIN" && <Badge variant="outline">Admin</Badge>}
                <Badge variant={statusLabel[user.approvalStatus].variant}>
                  {statusLabel[user.approvalStatus].label}
                </Badge>
                <DeleteUserButton userId={user.id} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Separator />
    </div>
  );
}
