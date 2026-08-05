import { Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function RegistrationChangedEmail({
  eventTitle,
  eventTypeLabel,
  actionLabel,
  detail,
  changedByName,
  changedByEmail,
}: {
  eventTitle: string;
  eventTypeLabel: string; // "torneo" | "viaggio"
  actionLabel: string; // es. "Cancellazione iscrizione", "Modifica iscrizione"
  detail: string;
  changedByName: string;
  changedByEmail: string;
}) {
  return (
    <EmailLayout
      preview={`${actionLabel}: ${eventTitle}`}
      heading={actionLabel}
    >
      <Text>
        Un utente ha modificato la propria iscrizione (o quella di una
        persona aggiunta da lui/lei) al {eventTypeLabel}{" "}
        <strong>{eventTitle}</strong>.
      </Text>
      <Text>{detail}</Text>
      <Text>
        Effettuato da {changedByName} ({changedByEmail}).
      </Text>
    </EmailLayout>
  );
}
