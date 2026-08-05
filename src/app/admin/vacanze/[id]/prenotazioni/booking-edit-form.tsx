"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roomTypeOptions } from "@/lib/trip-type";
import type { RoomType } from "@/generated/prisma/enums";
import { adminUpdateTripBooking } from "../../actions";

export function BookingEditForm({
  bookingId,
  roomType,
  guestNames,
  specialRequests,
}: {
  bookingId: string;
  roomType: RoomType;
  guestNames: string[];
  specialRequests: string | null;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (!editing) {
    return (
      <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(true)}>
        Modifica
      </Button>
    );
  }

  return (
    <form
      className="flex w-full flex-col gap-3 rounded-md border p-3"
      action={(formData) =>
        startTransition(async () => {
          try {
            await adminUpdateTripBooking(bookingId, formData);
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
        <Label htmlFor={`roomType-${bookingId}`}>Tipo di camera</Label>
        <Select name="roomType" defaultValue={roomType} required>
          <SelectTrigger id={`roomType-${bookingId}`} className="w-full">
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
        <Label htmlFor={`guestNames-${bookingId}`}>Accompagnatori (un nome per riga)</Label>
        <Textarea
          id={`guestNames-${bookingId}`}
          name="guestNames"
          defaultValue={guestNames.join("\n")}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`specialRequests-${bookingId}`}>Richieste speciali</Label>
        <Textarea
          id={`specialRequests-${bookingId}`}
          name="specialRequests"
          defaultValue={specialRequests ?? ""}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? "Salvataggio…" : "Salva"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
          Annulla
        </Button>
      </div>
    </form>
  );
}
