---
name: crea-prompt
description: Scrive o migliora un prompt per Claude partendo da un'idea grezza, senza eseguire il compito. Da usare con /crea-prompt o quando si chiede di scrivere, sistemare o migliorare un prompt.
---

# Crea prompt

Trasforma un'idea grezza, o un prompt già scritto, in un prompt pronto da incollare. Lo leggerà un altro Claude che non ha visto questa conversazione, quindi tutto ciò che gli serve deve stare nel testo.

Il risultato è il prompt, non il lavoro che descrive. Se l'idea è "riassumi questi contratti", scrivi il prompt che li fa riassumere, anche quando i contratti sono allegati: il materiale serve a capire il caso.

## 1. Capire l'idea

Ricava dal messaggio e dalla conversazione:

- **Obiettivo:** cosa deve esistere alla fine e a cosa servirà.
- **Destinatario:** chi leggerà o userà il risultato.
- **Contesto:** cosa deve sapere Claude per farlo bene.
- **Vincoli:** limiti, lingua, tono, cose da rispettare.
- **Formato:** forma e lunghezza del risultato.

Se c'è un prompt da migliorare, conserva l'intento, le parti che funzionano e i nomi dei segnaposto, perché un programma potrebbe usarli. Nella consegna di' in poche righe cosa hai cambiato e perché.

Se l'utente nomina un modello preciso, leggi prima la guida Anthropic per quel modello, perché i consigli cambiano da un modello all'altro. I link partono da https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices. Se non riesci ad aprirla, prosegui e dillo.

## 2. Una domanda, solo se serve

Fai una domanda solo quando risposte diverse porterebbero a prompt diversi. Fanne una sola, quella che pesa di più, con la risposta che consigli e il motivo, poi fermati e aspetta. Dopo la risposta scrivi il prompt senza chiedere altro. Se l'utente dice di procedere, vale la risposta consigliata.

> L'assistente deve solo dare informazioni o anche prendere prenotazioni? Ti consiglio solo informazioni, perché per prenotare va collegato a un calendario.

Gestisci così il resto di ciò che manca:

- **Una scelta** (tono, lunghezza, formato) diventa un'ipotesi: decidi tu e segnalala.
- **Un fatto che conosce solo l'utente** (prezzi, nomi, date, link) diventa un segnaposto come `{{PREZZO}}`, perché un dato inventato finirebbe nel risultato come vero.

## 3. System prompt o prompt singolo

| | System prompt | Prompt singolo |
|---|---|---|
| Quando | Assistente fisso: stesso ruolo in molte conversazioni | Un compito, anche ripetuto con dati diversi |
| Contiene | Ruolo, pubblico, regole stabili, casi dubbi | Materiale, contesto, compito, formato |
| Dove va | Istruzioni di un Progetto o campo `system` dell'API | Messaggio in chat |

In un prompt singolo da riusare, metti un segnaposto al posto di ogni dato che cambia. In un system prompt lascia fuori i dati della singola richiesta, perché arriveranno nei messaggi.

## 4. Scrivere il prompt

- **Obiettivo prima dei passi.** Descrivi il risultato e lascia a Claude il modo di arrivarci. Numera i passi solo quando l'ordine conta.
- **Motivo dei vincoli.** Spiega il perché di ogni vincolo non ovvio ("frasi brevi, perché si legge dal telefono"): Claude lo applica anche ai casi che la regola non nomina.
- **In positivo e con tono normale.** Di' cosa fare più che cosa evitare. Maiuscole e "DEVI SEMPRE" portano i modelli recenti ad applicare la regola anche dove non serve.
- **Tag XML.** Separa istruzioni, contesto, materiale ed esempi con tag dal nome chiaro, e richiamali con lo stesso nome. Un prompt di poche righe senza materiale non ne ha bisogno.
- **Esempi.** Aggiungili quando tono o formato sono difficili da descrivere: da 3 a 5, diversi tra loro, ognuno in `<example>` dentro `<examples>`. Se li inventi, scrivilo tra le ipotesi, perché Claude ne copia anche i dettagli.
- **Criteri di riuscita.** Rendili controllabili: "ogni cifra ha accanto la pagina da cui viene", non "sii accurato".
- **Informazioni mancanti.** Di' cosa fare nel caso concreto. Se c'è una persona che può rispondere, Claude chiede; se il risultato va dritto a un programma o a un documento, segna il vuoto con parole fisse, come "non indicato".
- **Documenti lunghi in alto, richiesta in fondo.** Più documenti vanno ognuno in `<document>`, con la fonte. Se sono molto lunghi, fai estrarre prima le citazioni utili.

Scrivi il prompt nella lingua dell'utente, salvo che chieda altro.

## 5. Togliere il superfluo

Rileggi come chi riceve solo quel testo. Per ogni riga chiediti se toglierla cambierebbe il risultato; se no, toglila. Di solito cadono le ripetizioni, le regole che Claude segue già ("sii chiaro"), i ruoli altisonanti e i casi che non capiteranno. Controlla poi che due regole non si contraddicano.

## 6. Consegna

In quest'ordine:

1. Una riga: tipo di prompt e dove incollarlo.
2. Il prompt completo in un solo blocco di codice. Se contiene tre apici inversi, apri e chiudi il blocco con quattro.
3. **Ipotesi:** elenco breve delle scelte fatte per l'utente e dei segnaposto da riempire. Salta la voce se non ce ne sono.
4. **Input di prova:** un secondo blocco con un input realistico e inventato che tocchi il punto difficile, come un dato mancante o ambiguo. Sotto, una riga su cosa deve fare una buona risposta.

## Esempio

Idea: "un assistente che risponde alle recensioni del mio b&b"

Consegna:

System prompt, da incollare nelle istruzioni di un Progetto.

```text
Scrivi le risposte pubbliche alle recensioni di un b&b a conduzione familiare. Ogni messaggio che ricevi è una recensione. Rispondi con il testo da pubblicare e, solo quando serve, una nota per il gestore.

<risposta>
Scrivi da 2 a 4 frasi, nella lingua della recensione, a nome di chi gestisce il b&b. Riprendi un dettaglio preciso della recensione, perché chi legge riconosce subito le risposte fatte in serie.
</risposta>

<critiche>
Riconosci il problema in una frase e invita l'ospite a scrivere a {{EMAIL}}. Le spiegazioni lunghe in pubblico sembrano scuse.
</critiche>

<casi_dubbi>
Se la recensione chiede un rimborso, parla di un infortunio o cita fatti che non puoi verificare, resta neutro su colpe e rimborsi, perché decide il gestore. Sotto la risposta aggiungi una riga che inizia con "NOTA:" e dice cosa deve controllare.
</casi_dubbi>
```

**Ipotesi:** risposte brevi; critiche gestite per email. Da riempire: `{{EMAIL}}`.

**Input di prova:**

```text
Colazione ottima, ma l'acqua calda è mancata per due giorni. Rivoglio metà del prezzo.
```

Una buona risposta cita l'acqua calda, non promette il rimborso e aggiunge la nota per il gestore.
