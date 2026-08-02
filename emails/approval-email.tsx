import { Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function ApprovalEmail({ name }: { name: string }) {
  return (
    <EmailLayout
      preview="Il tuo account è stato approvato"
      heading="Account approvato"
    >
      <Text>Ciao {name},</Text>
      <Text>
        Il tuo account su Playtravel Burraco è stato approvato: da ora puoi
        accedere e iscriverti ai tornei su{" "}
        <a href="https://playtravel-burraco.it">playtravel-burraco.it</a>.
      </Text>
      <Text>A presto in tavola!</Text>
    </EmailLayout>
  );
}
