# TurniApp Pro – Versione di prova 6.4

Questo ramo (`prova-6.4`) è una copia di partenza della versione 6.4 presente in `main`.

- Il ramo `main` e l'app principale non vengono modificati.
- Le modifiche sperimentali vengono applicate e verificate esclusivamente qui.
- Il calendario esistente viene mantenuto: nessuna modifica strutturale.
- L'obiettivo mensile è stato rimosso dalle statistiche e dalla logica dell'app.
- Il pulsante Mostra/Nascondi della mascotte ora rispetta la preferenza salvata.
- Il salvataggio della busta paga richiede almeno un dato effettivo (importo, ore o nota).
- La demo non registra un service worker, per evitare interferenze con la cache della PWA stabile.

## Verifiche automatiche

GitHub Actions controlla la sintassi JavaScript degli script inline e del modulo beta, gli ID HTML duplicati, i file essenziali, la rimozione dell'obiettivo mensile e l'assenza di registrazione del service worker.

Ultima verifica automatica: superata.

Versione di partenza: `index.html` – TurniApp Pro 6.4 Beta.
