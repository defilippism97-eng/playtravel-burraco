import { Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function NewTournamentRegistrationEmail({
  tournamentTitle,
  playerNames,
  registeredByName,
  registeredByEmail,
}: {
  tournamentTitle: string;
  playerNames: string[];
  registeredByName: string;
  registeredByEmail: string;
}) {
  return (
    <EmailLayout
      preview={`Nuova iscrizione: ${tournamentTitle}`}
      heading="Nuova iscrizione a un torneo"
    >
      <Text>
        <strong>{playerNames.join(" + ")}</strong> si è appena iscritto/a al
        torneo <strong>{tournamentTitle}</strong>.
      </Text>
      <Text>
        Iscrizione effettuata da {registeredByName} ({registeredByEmail}).
      </Text>
    </EmailLayout>
  );
}
