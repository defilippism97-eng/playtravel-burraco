import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDateRange } from "@/lib/datetime";
import { getPageContent } from "@/lib/page-content";
import { uniscitiContentSchema, defaultUniscitiContent } from "@/lib/validation/page-content";
import { findCoveringMembership } from "@/lib/membership";
import { MEMBERSHIP_FEE_CENTS } from "@/lib/membership-cycle";
import { BookingForm } from "./booking-form";

export default async function PrenotazionePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const me = await prisma.user.findUniqueOrThrow({
    where: { id: session!.user.id },
    select: { firstName: true, lastName: true, phone: true },
  });
  if (!me.firstName || !me.lastName || !me.phone) {
    redirect(
      `/account/completa-profilo?callbackUrl=${encodeURIComponent(`/vacanze/${id}/prenotazione`)}`,
    );
  }

  const [trip, uniscitiContent] = await Promise.all([
    prisma.trip.findUnique({ where: { id } }),
    getPageContent("UNISCITI_A_NOI", uniscitiContentSchema, defaultUniscitiContent),
  ]);
  if (!trip) notFound();

  const covering = await findCoveringMembership(session!.user.id, trip.dateStart);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">{trip.title}</h1>
        <p className="text-muted-foreground">
          {formatDateRange(trip.dateStart, trip.dateEnd)} · {trip.location}
        </p>
      </div>
      <BookingForm
        tripId={trip.id}
        priceCents={trip.priceCents}
        needsMembership={!covering}
        membershipFeeCents={MEMBERSHIP_FEE_CENTS}
        referente={{
          firstName: me.firstName,
          lastName: me.lastName,
          phone: me.phone,
        }}
        iban={uniscitiContent.iban}
        beneficiario={uniscitiContent.beneficiario}
        causaleNote={uniscitiContent.causaleNote}
      />
    </div>
  );
}
