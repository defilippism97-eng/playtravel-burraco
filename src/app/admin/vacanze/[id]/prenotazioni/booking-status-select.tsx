"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { setTripBookingStatus } from "../../actions";

const statusLabel = {
  PENDING: "In attesa",
  CONFIRMED: "Confermata",
  WAITLIST: "Lista d'attesa",
  CANCELLED: "Annullata",
} as const;

type Status = keyof typeof statusLabel;

export function BookingStatusSelect({
  bookingId,
  status,
}: {
  bookingId: string;
  status: Status;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Select
      value={status}
      disabled={isPending}
      onValueChange={(next) =>
        startTransition(async () => {
          try {
            await setTripBookingStatus(bookingId, next as Status);
            toast.success("Stato prenotazione aggiornato.");
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Errore imprevisto.",
            );
          }
        })
      }
    >
      <SelectTrigger className="w-[160px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(statusLabel).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
