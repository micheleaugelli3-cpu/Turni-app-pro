# TurniApp Pro

PWA personale in italiano per turni, cantieri, ore lavorate, stipendio stimato e buste paga. I dati restano sul dispositivo tramite `localStorage`.

## Versione 6.5
Tema Ferroviario Pro e Ferroviario scuro, backup locale ed esterno verificato, 21 mascotte premium animate, Tino AI locale, maggiorazioni configurabili, grafici, report mensile, turni ricorrenti, copia settimana, modelli, ricerca e modifica multipla, export `.ics`, modalità cantiere, tema automatico, accessibilità, annulla azione e avviso aggiornamento PWA.

Calendario e comandi vocali di Tino restano invariati.

## Test
```bash
node tests/prova-tutto.test.js
node tests/app-structure.test.js
node tests/turni-payslip.test.js
node tests/turni-storage.test.js
node --check prova-tutto.js
node --check beta-upgrades-6.4.js
node --check sw.js
```

## Struttura modulare
- `index.html` — struttura delle schermate
- `turni.css`, `turni-theme.css` — stili e tema grafico
- `turni-main.js` — turni, calendario e interfaccia principale
- `turni-features.js` — pianificazione, documenti e statistiche
- `turni-assistant.js` — assistente e mascotte
- `turni-core.js` — calcoli, festività, maggiorazioni e validazione backup
- `turni-payslip.js` — lettura campi busta paga
- `turni-storage.js` — accesso sicuro ai dati locali
- `beta-upgrades-6.4.js` — tema, backup locale e Tino AI testuale
- `prova-tutto.js` — funzioni avanzate, guida e promemoria
