export function formatEuro(cents: number | null) {
  if (cents == null) return null;
  return (cents / 100).toLocaleString("it-IT", {
    style: "currency",
    currency: "EUR",
  });
}
