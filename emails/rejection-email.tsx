import { Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function RejectionEmail({ name }: { name: string }) {
  return (
    <EmailLayout
      preview="Aggiornamento sulla tua richiesta di accesso"
      heading="Richiesta di accesso non approvata"
    >
      <Text>Ciao {name},</Text>
      <Text>
        La tua richiesta di accesso a Playtravel Burraco non è stata
        approvata. Se pensi si tratti di un errore, contatta l&apos;associazione.
      </Text>
    </EmailLayout>
  );
}
