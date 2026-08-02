import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export function EmailLayout({
  preview,
  heading,
  children,
}: {
  preview: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Html lang="it">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "sans-serif" }}>
        <Container
          style={{
            backgroundColor: "#ffffff",
            margin: "40px auto",
            padding: "32px",
            borderRadius: "8px",
            maxWidth: "480px",
          }}
        >
          <Heading style={{ fontSize: "20px", color: "#18181b" }}>
            {heading}
          </Heading>
          <Section style={{ fontSize: "14px", color: "#3f3f46", lineHeight: 1.6 }}>
            {children}
          </Section>
          <Hr style={{ borderColor: "#e4e4e7", margin: "24px 0" }} />
          <Text style={{ fontSize: "12px", color: "#a1a1aa" }}>
            Playtravel Burraco — tornei di burraco dell&apos;associazione.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
