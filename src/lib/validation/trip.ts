import { z } from "zod";
import { fromLocalDateInput } from "@/lib/datetime";
import { TripType, RoomType } from "@/generated/prisma/enums";

const tripTypeValues = Object.values(TripType) as [TripType, ...TripType[]];
const roomTypeValues = Object.values(RoomType) as [RoomType, ...RoomType[]];

function optionalCoord(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export const tripSchema = z
  .object({
    title: z.string().trim().min(3, "Il titolo deve avere almeno 3 caratteri."),
    subtitle: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? v : undefined)),
    type: z.enum(tripTypeValues, "Indica la tipologia di viaggio."),
    dateStart: z
      .string()
      .min(1, "Indica la data di inizio.")
      .transform((val) => fromLocalDateInput(val)),
    dateEnd: z
      .string()
      .min(1, "Indica la data di fine.")
      .transform((val) => fromLocalDateInput(val)),
    location: z.string().trim().min(2, "Indica la destinazione."),
    address: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? v : undefined)),
    lat: z.string().optional().transform(optionalCoord),
    lng: z.string().optional().transform(optionalCoord),
    description: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v ? v : undefined)),
    includes: z
      .string()
      .trim()
      .optional()
      .transform((v) =>
        v
          ? v
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
          : [],
      ),
    maxParticipants: z
      .string()
      .optional()
      .transform((v) => (v ? Number(v) : undefined)),
    priceCents: z
      .string()
      .optional()
      .transform((v) => {
        if (!v) return undefined;
        const n = Number(v.replace(",", "."));
        return Number.isNaN(n) ? undefined : Math.round(n * 100);
      }),
  })
  .refine((data) => data.dateEnd.getTime() >= data.dateStart.getTime(), {
    message: "La data di fine non può precedere quella di inizio.",
    path: ["dateEnd"],
  });

export type TripInput = z.infer<typeof tripSchema>;

export const tripBookingSchema = z.object({
  roomType: z.enum(roomTypeValues, "Indica il tipo di camera."),
  guestNames: z
    .string()
    .trim()
    .optional()
    .transform((v) =>
      v
        ? v
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
        : [],
    ),
  specialRequests: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  privacyAccepted: z
    .string()
    .optional()
    .refine((v) => v === "on", "Devi accettare l'informativa privacy."),
});

export type TripBookingInput = z.infer<typeof tripBookingSchema>;
