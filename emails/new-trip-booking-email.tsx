import { Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function NewTripBookingEmail({
  tripTitle,
  bookedByName,
  bookedByEmail,
  roomType,
  guestNames,
  detail,
}: {
  tripTitle: string;
  bookedByName: string;
  bookedByEmail: string;
  roomType: string;
  guestNames: string[];
  detail?: string;
}) {
  return (
    <EmailLayout
      preview={`Nuova prenotazione: ${tripTitle}`}
      heading="Nuova prenotazione per un viaggio"
    >
      <Text>
        <strong>{bookedByName}</strong> ({bookedByEmail}) ha appena
        prenotato <strong>{tripTitle}</strong>.
      </Text>
      <Text>Camera: {roomType}</Text>
      {guestNames.length > 0 && <Text>Con: {guestNames.join(", ")}</Text>}
      {detail && <Text>{detail}</Text>}
    </EmailLayout>
  );
}
