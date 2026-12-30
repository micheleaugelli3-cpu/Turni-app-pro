const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const id of ['homeGreeting','view-home','view-calendar','view-stats','view-settings','filterMonthHome','ta-avatar','turni-assistant','payslipStatus'])assert.ok(index.includes('id="'+id+'"'),'manca #'+id);
assert.ok(index.indexOf('turni-core.js')<index.indexOf('prova-tutto.js'),'core deve caricarsi prima delle funzioni avanzate');
for(const mod of ['turni-payslip.js','turni-storage.js'])assert.ok(index.indexOf(mod)>-1&&index.indexOf(mod)<index.indexOf('prova-tutto.js'),mod+' deve caricarsi prima delle funzioni avanzate');
assert.ok(!/Prova completa|Versione di prova|6\.4 Beta/.test(index),'diciture di prova residue');
assert.ok(!index.includes('>Ferroviario Pro'),'scritta Ferroviario Pro ancora visibile');
const assistant=fs.readFileSync(path.join(root,'turni-assistant.js'),'utf8');assert.ok(/SpeechRecognition|webkitSpeechRecognition/.test(assistant),'comandi vocali non trovati');assert.ok(index.includes('turni-assistant.js'),'assistente non collegato');
for(const m of sw.matchAll(/'\.\/([^']+)'/g)){const file=m[1].split('?')[0];if(file)assert.ok(fs.existsSync(path.join(root,file)),'file shell mancante: '+file);}
for(const css of ['turni.css','turni-theme.css']){assert.ok(index.includes(css),css+' non collegato');assert.ok(fs.statSync(path.join(root,css)).size>200,css+' troppo piccolo');}
assert.ok(index.includes('turni-features.js')&&index.indexOf('turni-features.js')<index.indexOf('beta-upgrades'),'turni-features deve caricarsi prima degli upgrade');
assert.ok(index.includes('turni-main.js')&&index.indexOf('turni-main.js')<index.indexOf('turni-features.js'),'turni-main deve caricarsi prima delle funzioni');
const advanced=fs.readFileSync(path.join(root,'prova-tutto.js'),'utf8');assert.ok(advanced.includes('ptChecking'),'guardia anti-loop controllo busta paga mancante');const features=fs.readFileSync(path.join(root,'turni-features.js'),'utf8');assert.ok(features.includes('withTimeout'),'timeout lettore buste paga mancante');
console.log('app-structure: test superati');
