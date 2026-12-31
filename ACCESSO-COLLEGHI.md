# Accesso colleghi fidati — piano

Obiettivo: condividere TurniApp Pro solo con colleghi fidati, senza raccogliere prima tutte le email.

## Flusso scelto
1. Michele condivide un unico link.
2. Il collega inserisce la sua email e chiede l'accesso.
3. Michele approva o rifiuta.
4. In alternativa Michele genera un link di invito personale per collega, revocabile singolarmente.
5. Chi ha già l'app non perde i dati locali: alla prima apertura inserisce l'email, viene approvato e ritrova tutto.
6. Chi non è approvato o viene revocato non accede più all'app aggiornata. Una copia già installata e offline non è cancellabile a distanza.

## Strada gratuita consigliata
Cloudflare Pages + Cloudflare Access (piano gratuito): l'app viene servita dietro Access, login con codice via email (one-time PIN), policy con elenco email approvate gestito da Michele. Gli inviti personali possono essere link con token verificati da una piccola Pages Function che aggiunge l'email alla lista dopo conferma di Michele, oppure semplicemente inviti email da Access.

Serve un account Cloudflare gratuito di Michele: non va creato a suo nome senza approvazione esplicita. Passaggi per Michele: registrazione gratuita, verifica email, poi Muse guida collegamento del repository e policy.

## Prova attuale
`invito.html` simula in locale richiesta, approvazione, rifiuto, invito personale e revoca. Non protegge ancora l'app ufficiale e non invia dati fuori dal browser.

<!-- deploy prova Cloudflare -->
