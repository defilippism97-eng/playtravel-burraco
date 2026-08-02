import { Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function ReminderEmail({
  title,
  dateTimeFormatted,
  location,
  address,
  format,
  infoText,
}: {
  title: string;
  dateTimeFormatted: string;
  location: string;
  address: string;
  format: string;
  infoText?: string | null;
}) {
  return (
    <EmailLayout
      preview={`Promemoria: ${title}`}
      heading={`Promemoria torneo: ${title}`}
    >
      <Text>Ciao,</Text>
      <Text>
        Ti ricordiamo che il torneo <strong>{title}</strong> si terrà{" "}
        {dateTimeFormatted} presso <strong>{location}</strong> ({address}).
      </Text>
      <Text>{format}</Text>
      {infoText && <Text>{infoText}</Text>}
      <Text>A presto!</Text>
    </EmailLayout>
  );
}
