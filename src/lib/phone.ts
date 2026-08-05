// Normalizza un numero italiano nel formato richiesto da WhatsApp
// (link wa.me/https://wa.me/<numero senza "+" o spazi>, prefisso +39
// aggiunto se mancante). Solo per uso di visualizzazione/contatto, non
// validazione: i numeri arrivano già da un form obbligatorio altrove.
export function whatsappDigits(phone: string): string {
  let digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
  if (!digits.startsWith("+")) digits = `+39${digits}`;
  return digits.replace(/^\+/, "");
}

export function whatsappLink(phone: string): string {
  return `https://wa.me/${whatsappDigits(phone)}`;
}

export function whatsappDisplay(phone: string): string {
  return `+${whatsappDigits(phone)}`;
}
