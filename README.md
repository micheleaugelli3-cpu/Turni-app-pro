# TurniApp Pro

PWA personale in italiano per turni, cantieri, ore lavorate, stipendio stimato e buste paga. I dati restano sul dispositivo tramite `localStorage`.

## Versione ufficiale
Tema Ferroviario Pro, tema Ferroviario scuro, backup locale giornaliero, 21 mascotte premium animate e Tino AI locale.

## Ramo `prova/modifiche`
La versione di prova completa aggiunge in `prova-tutto.js`: maggiorazioni configurabili, grafici, backup esterno con verifica integrità, report PDF, turni ricorrenti, copia settimana, modelli, ricerca e modifica multipla, foto per turno, export `.ics`, Tino proattivo, modalità cantiere, tema automatico, accessibilità, PIN, annulla azione e avviso aggiornamento PWA.

Calendario e comandi vocali di Tino non vengono modificati dal livello di prova.

## Test
```bash
node tests/prova-tutto.test.js
node --check prova-tutto.js
node --check beta-upgrades-6.4.js
node --check sw.js
```
