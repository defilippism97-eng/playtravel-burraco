"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roomTypeOptions } from "@/lib/trip-type";
import { createTripBooking } from "./actions";

export function BookingForm({ tripId }: { tripId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4"
      action={(formData) =>
        startTransition(async () => {
          try {
            await createTripBooking(tripId, formData);
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Errore imprevisto.",
            );
          }
        })
      }
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="roomType">Tipo di camera</Label>
        <Select name="roomType" required>
          <SelectTrigger id="roomType" className="w-full">
            <SelectValue placeholder="Scegli il tipo di camera" />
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
        <Label htmlFor="guestNames">
          Accompagnatori (facoltativo, un nome per riga)
        </Label>
        <Textarea
          id="guestNames"
          name="guestNames"
          placeholder={"Es.\nMaria Rossi\nGiulio Bianchi"}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="specialRequests">
          Richieste speciali (facoltativo)
        </Label>
        <Textarea
          id="specialRequests"
          name="specialRequests"
          placeholder="Es. accessibilità, intolleranze alimentari, animali al seguito…"
        />
      </div>

      <div className="flex items-start gap-2">
        <Checkbox
          id="privacyAccepted"
          name="privacyAccepted"
          required
          className="mt-0.5"
        />
        <Label htmlFor="privacyAccepted" className="font-normal">
          Ho letto e accetto l&apos;
          <Link href="/privacy" className="underline" target="_blank">
            informativa privacy
          </Link>
          .
        </Label>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Invio…" : "Invia richiesta di prenotazione"}
      </Button>
    </form>
  );
}
