// next/navigation non esporta pubblicamente isRedirectError in questa
// versione: redirect() lancia un errore speciale con digest "NEXT_REDIRECT"
// che va SEMPRE ri-lanciato, mai intercettato da un try/catch generico —
// altrimenti una normale navigazione diventa un errore mostrato all'utente
// (il testo letterale "NEXT_REDIRECT" in un toast).
export function isRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}
