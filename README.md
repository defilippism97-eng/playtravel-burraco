# Playtravel Burraco

App per la gestione dei tornei di burraco dell'associazione: calendario pubblico, iscrizioni con approvazione admin, prenotazione tavoli, shuffle per livello, reminder via email.

Stack: Next.js 16 (App Router) · Prisma 7 · PostgreSQL (Neon in produzione) · Auth.js v5 · Resend · Vercel Blob.

## Setup locale

```bash
npm install
cp .env.example .env   # poi compila i valori (vedi sotto)
```

### Database locale

In sviluppo si usa un Postgres locale gestito dalla CLI di Prisma (nessun account cloud richiesto):

```bash
npx prisma dev -d --name burraco-dev   # avvia un Postgres locale, stampa la connection string
```

Copia la connection string stampata in `DATABASE_URL` (e `DIRECT_URL`) in `.env`.

**Nota sul workflow di migrazione in locale**: il server locale di `prisma dev` non supporta correttamente il meccanismo di *shadow database* usato da `prisma migrate dev` (le nuove migrazioni falliscono con errori tipo `type "X" already exists`). Serve anche impostare `SHADOW_DATABASE_URL` in `.env` (vedi `.env.example`) perché `prisma migrate diff` richiede `datasource.shadowDatabaseUrl` in `prisma.config.ts`. Il workflow che funziona è:

```bash
# dopo aver modificato prisma/schema.prisma:
npx prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma --script \
  > prisma/migrations/$(date -u +%Y%m%d%H%M%S)_nome_migrazione/migration.sql
npx prisma migrate deploy
npx prisma generate
```

(`migrate diff` calcola l'SQL offline senza toccare il database; `migrate deploy` applica le migrazioni già scritte, senza bisogno di uno shadow database — è lo stesso comando usato in produzione.)

In alternativa, per iterare rapidamente senza generare una migrazione ad ogni modifica, si può usare `npx prisma db push` e generare la migrazione "vera" solo a fine lavoro.

### Avvio

```bash
npm run dev
```

## Variabili d'ambiente

Vedi `.env.example`. In produzione (Vercel):
- `DATABASE_URL` / `DIRECT_URL`: da Neon (connessione pooled per l'app, diretta per riferimento).
- `AUTH_SECRET`: `npx auth secret`.
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`: da Google Cloud Console (OAuth Client ID, tipo "Web application").
- `RESEND_API_KEY`, `EMAIL_FROM`: da Resend, dominio verificato.
- `BLOB_READ_WRITE_TOKEN`: da Vercel Blob (Storage → Create → Blob).

## Deploy

Live su **https://playtravel-burraco.vercel.app**, con dominio custom `playtravel.fun` collegato su Vercel.
