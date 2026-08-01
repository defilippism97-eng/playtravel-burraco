const DEFAULT_DURATION_HOURS = 5;

function toGoogleDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function googleCalendarUrl(tournament: {
  title: string;
  dateTime: Date;
  location: string;
  address: string;
  format: string;
  infoText: string | null;
}) {
  const start = tournament.dateTime;
  const end = new Date(start.getTime() + DEFAULT_DURATION_HOURS * 60 * 60 * 1000);
  const details = [tournament.format, tournament.infoText]
    .filter(Boolean)
    .join("\n\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: tournament.title,
    dates: `${toGoogleDate(start)}/${toGoogleDate(end)}`,
    details,
    location: `${tournament.location}, ${tournament.address}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function googleMapsSearchUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function googleMapsEmbedSrc(address: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
}
