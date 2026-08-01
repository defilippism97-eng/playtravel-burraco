export const metadata = { title: "Informativa privacy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 prose prose-sm sm:prose-base">
      <h1>Informativa sul trattamento dei dati personali</h1>
      <p className="text-sm text-muted-foreground">
        Informativa resa ai sensi degli articoli 13 e 14 del Regolamento (UE)
        2016/679 (&quot;GDPR&quot;) agli utenti del sito playtravel-burraco.it.
      </p>

      <h2>1. Titolare del trattamento</h2>
      <p>
        Il Titolare del trattamento è l&apos;associazione organizzatrice dei
        tornei di burraco (di seguito &quot;l&apos;Associazione&quot;).
        {" "}
        <em>
          Ragione sociale, sede legale e dati di contatto completi del
          Titolare verranno indicati in questa sezione prima della messa
          online pubblica del sito.
        </em>{" "}
        Per qualsiasi richiesta relativa al trattamento dei dati è possibile
        scrivere a{" "}
        <a href="mailto:defilippis.m97@gmail.com">
          defilippis.m97@gmail.com
        </a>
        .
      </p>

      <h2>2. Dati raccolti</h2>
      <ul>
        <li>
          <strong>Dati dell&apos;account</strong>: nome, cognome, indirizzo
          email e, in caso di registrazione con credenziali proprie,
          password (conservata in forma crittografata).
        </li>
        <li>
          <strong>Dati dei partecipanti anagrafati da un utente</strong>:
          nome, cognome, numero di cellulare e livello di gioco delle
          persone che un utente iscrive ai tornei per proprio conto (es.
          familiari, amici, compagni di gioco).
        </li>
        <li>
          <strong>Dati di iscrizione ai tornei</strong>: torneo, tavolo,
          livello di gioco dichiarato, preferenze di riassegnazione.
        </li>
      </ul>

      <h2>3. Finalità e base giuridica del trattamento</h2>
      <ul>
        <li>
          Gestione delle registrazioni al sito, approvazione degli account e
          gestione delle iscrizioni ai tornei (esecuzione di misure
          precontrattuali/contrattuali e legittimo interesse
          dell&apos;Associazione all&apos;organizzazione degli eventi).
        </li>
        <li>
          Comunicazioni relative ai tornei a cui ci si è iscritti, inclusi
          promemoria via email prima dell&apos;evento (legittimo interesse /
          esecuzione del rapporto associativo).
        </li>
        <li>
          Contatto telefonico dei partecipanti per esigenze organizzative
          legate al torneo (legittimo interesse).
        </li>
      </ul>
      <p>
        I dati non sono utilizzati per finalità di marketing e non sono
        ceduti a terzi per finalità commerciali. Non è previsto alcun
        pagamento online tramite il sito: l&apos;eventuale quota di
        partecipazione ai tornei è gestita dall&apos;Associazione al di
        fuori della piattaforma.
      </p>

      <h2>4. Dati di persone terze inserite da un utente</h2>
      <p>
        Se inserisci nella piattaforma i dati di un&apos;altra persona (ad
        esempio per iscriverla a un torneo), dichiari di averla
        preventivamente informata e di essere autorizzato a fornire questi
        dati per conto suo. L&apos;Associazione tratta tali dati
        esclusivamente per le finalità organizzative dei tornei descritte in
        questa informativa.
      </p>

      <h2>5. Conservazione dei dati</h2>
      <p>
        I dati sono conservati per il tempo necessario alle finalità sopra
        indicate e comunque non oltre la durata dell&apos;attività
        associativa, salvi obblighi di legge che richiedano una
        conservazione più lunga.
      </p>

      <h2>6. Diritti dell&apos;interessato</h2>
      <p>
        In qualità di interessato hai diritto di accedere ai tuoi dati
        personali, richiederne la rettifica, la cancellazione, la
        limitazione del trattamento, di opporti al trattamento e, ove
        applicabile, alla portabilità dei dati, ai sensi degli articoli da
        15 a 22 del GDPR. Puoi esercitare questi diritti scrivendo
        all&apos;indirizzo email indicato al punto 1. Hai inoltre diritto di
        proporre reclamo al Garante per la protezione dei dati personali.
      </p>

      <h2>7. Modalità del trattamento</h2>
      <p>
        Il trattamento è effettuato con strumenti informatici, con misure di
        sicurezza tecniche e organizzative adeguate a garantire la
        riservatezza e l&apos;integrità dei dati, anche da parte di
        fornitori terzi che agiscono come responsabili del trattamento
        (hosting e infrastruttura cloud, invio email transazionali).
      </p>
    </article>
  );
}
