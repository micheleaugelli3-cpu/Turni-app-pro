const assert=require('node:assert/strict');
const P=require('../turni-payslip.js');
assert.equal(P.parseItalianNumber('1.234,56'),1234.56);
const sample=['PERIODO RETRIBUZIONE DICEMBRE 2026','TOTALE COMPETENZE 2.000,00 500,00 1.500,00','MESE 1.900,00 250,00','TRATTENUTE 1 180,00','ORE/GIORNI ORDINARI 160,00'].join('\n');
const d=P.extractPayslipFields(sample);
assert.equal(d.month,'2026-12');assert.equal(d.gross,2000);assert.equal(d.deduct,500);assert.equal(d.net,1500);assert.equal(d.ordinary,160);
console.log('turni-payslip: test superati');
