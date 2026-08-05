"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmButton } from "@/components/confirm-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roomTypeLabel, roomTypeOptions } from "@/lib/trip-type";
import type { RoomType } from "@/generated/prisma/enums";
import { updateTripBooking, cancelTripBooking } from "./actions";

const statusLabel: Record<string, string> = {
  PENDING: "In attesa di conferma",
  CONFIRMED: "Confermata",
  WAITLIST: "Lista d'attesa",
};

export function MyBooking({
  booking,
}: {
  booking: {
    id: string;
    status: string;
    roomType: RoomType;
    guestNames: string[];
    specialRequests: string | null;
  };
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-3 rounded-lg border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-medium">La tua prenotazione</p>
        <Badge variant={booking.status === "CONFIRMED" ? "default" : "secondary"}>
          {statusLabel[booking.status] ?? booking.status}
        </Badge>
      </div>

      {!editing ? (
        <>
          <p className="text-sm text-muted-foreground">
            Camera {roomTypeLabel[booking.roomType]}
            {booking.guestNames.length > 0 &&
              ` · Accompagnatori: ${booking.guestNames.join(", ")}`}
          </p>
          {booking.specialRequests && (
            <p className="text-sm text-muted-foreground">
              Richieste: {booking.specialRequests}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
              Modifica
            </Button>
            <ConfirmButton
              triggerLabel="Annulla prenotazione"
              title="Annullare questa prenotazione?"
              description="Potrai prenotare di nuovo in seguito, se restano posti liberi."
              confirmLabel="Annulla prenotazione"
              onConfirm={async () => {
                await cancelTripBooking(booking.id);
                toast.success("Prenotazione annullata.");
                router.refresh();
              }}
            />
          </div>
        </>
      ) : (
        <form
          className="flex flex-col gap-3"
          action={(formData) =>
            startTransition(async () => {
              try {
                await updateTripBooking(booking.id, formData);
                toast.success("Prenotazione aggiornata.");
                setEditing(false);
                router.refresh();
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Errore imprevisto.");
              }
            })
          }
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="roomType">Tipo di camera</Label>
            <Select name="roomType" defaultValue={booking.roomType} required>
              <SelectTrigger id="roomType" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roomTypeOptions.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="guestNames">Accompagnatori (un nome per riga)</Label>
            <Textarea
              id="guestNames"
              name="guestNames"
              defaultValue={booking.guestNames.join("\n")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="specialRequests">Richieste speciali</Label>
            <Textarea
              id="specialRequests"
              name="specialRequests"
              defaultValue={booking.specialRequests ?? ""}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Salvataggio…" : "Salva modifiche"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Annulla
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
