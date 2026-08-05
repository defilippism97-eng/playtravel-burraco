import { Text } from "@react-email/components";
import { EmailLayout } from "./layout";

export function EventUpdateEmail({
  eventTitle,
  message,
}: {
  eventTitle: string;
  message: string;
}) {
  return (
    <EmailLayout
      preview={`Aggiornamento: ${eventTitle}`}
      heading={`Aggiornamento: ${eventTitle}`}
    >
      {message.split("\n").map((line, i) => (
        <Text key={i} style={{ margin: line ? "0 0 8px" : "0" }}>
          {line || " "}
        </Text>
      ))}
    </EmailLayout>
  );
}
