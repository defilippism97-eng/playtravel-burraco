// L'app è pensata per un'unica associazione italiana: trattiamo sempre gli
// orari dei tornei come ora locale Europe/Rome, indipendentemente dal
// timezone del processo Node che esegue il server (es. UTC su Vercel).
export const TOURNAMENT_TIME_ZONE = "Europe/Rome";

function getTimeZoneOffsetMinutes(timeZone: string, date: Date) {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour),
    Number(map.minute),
    Number(map.second),
  );
  return (asUTC - date.getTime()) / 60000;
}

// Converte una stringa "YYYY-MM-DDTHH:mm" (interpretata come ora locale
// Europe/Rome) nell'istante UTC corrispondente.
export function fromLocalDateTimeInput(value: string): Date {
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  const naiveUtc = Date.UTC(year, month - 1, day, hour, minute);
  const offsetMinutes = getTimeZoneOffsetMinutes(
    TOURNAMENT_TIME_ZONE,
    new Date(naiveUtc),
  );
  return new Date(naiveUtc - offsetMinutes * 60000);
}

// Converte un istante UTC nella stringa "YYYY-MM-DDTHH:mm" da usare come
// defaultValue di un <input type="datetime-local">, in ora Europe/Rome.
export function toLocalDateTimeInput(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TOURNAMENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export function formatTournamentDateTime(date: Date): string {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: TOURNAMENT_TIME_ZONE,
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
}

// Converte una stringa "YYYY-MM-DD" (mezzanotte ora Europe/Rome) nell'istante
// UTC corrispondente — usata per i campi data-soggiorno dei viaggi.
export function fromLocalDateInput(value: string): Date {
  return fromLocalDateTimeInput(`${value}T00:00`);
}

export function toLocalDateInput(date: Date): string {
  return toLocalDateTimeInput(date).slice(0, 10);
}

export function formatDateRange(start: Date, end: Date): string {
  const fmt = new Intl.DateTimeFormat("it-IT", {
    timeZone: TOURNAMENT_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const startFmt = sameYear
    ? new Intl.DateTimeFormat("it-IT", {
        timeZone: TOURNAMENT_TIME_ZONE,
        day: "numeric",
        month: "long",
      }).format(start)
    : fmt.format(start);
  return `${startFmt} – ${fmt.format(end)}`;
}
