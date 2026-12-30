/* TurniApp Pro 6.5 — funzioni avanzate.
   Livello additivo: non modifica calendario né comandi vocali di Tino. */
(function(){
'use strict';
const Pure=(typeof module!=='undefined'&&module.exports)?require('./turni-core.js'):window.TurniCore;
if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}
if(typeof document==='undefined')return;
if(window.__turniFeaturesInit)return;window.__turniFeaturesInit=true;

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>Pure.dateKey(new Date());
const monthNow=()=>today().slice(0,7);
const selectedMonth=()=>$('filterMonthHome')?.value||monthNow();
const getShifts=()=>{try{return Array.isArray(shifts)?shifts:[];}catch(e){return[];}};
const rate=t=>typeof window.getRate==='function'?Number(window.getRate(t)||0):0;
const storage=window.TurniStorage.create(localStorage);const {load,save,loadArray,loadObject}=storage;
const planned=()=>loadArray('plannedShifts');
const payslips=()=>loadArray('savedPayslips');
const cfg=()=>Object.assign({threshold:8,overtime:25,sunday:0,holiday:0,night:0,rain:0},loadObject('ta-premium-config'));
const monthShifts=m=>getShifts().filter(s=>s.date&&s.date.startsWith(m));
const monthCalc=m=>monthShifts(m).reduce((a,s)=>{const p=Pure.premium(s,rate(s.type),cfg());a.hours+=Number(s.hours||0);a.base+=p.base;a.extra+=p.extra;a.total+=p.total;a.count++;return a;},{hours:0,base:0,extra:0,total:0,count:0});
const userName=()=>String(localStorage.getItem('ta-user-name')||'').trim().slice(0,40);
const nameSuffix=()=>userName()?', '+userName():'';
function applyUserName(){const h=$('homeGreeting');if(h)h.textContent='Bentornato'+nameSuffix()+'! 👋';const input=$('pt-user-name');if(input&&document.activeElement!==input)input.value=userName();}
function saveUserName(value){const name=String(value||'').trim().slice(0,40);if(name)localStorage.setItem('ta-user-name',name);else localStorage.removeItem('ta-user-name');applyUserName();say(name?'Piacere, '+name+'! 👋':'Va bene, nessun nome impostato.');}
function say(msg){const b=$('ta-message');if(b)b.textContent=msg;}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:type||'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
function capture(keys){return storage.capture(keys||Pure.backupKeys);}
function setUndo(label,keys){try{save('ta-undo',{label,created:new Date().toISOString(),keys:keys||Pure.backupKeys,data:capture(keys)});refreshUndo();return true;}catch(e){refreshUndo();alert('Non riesco a creare la copia di annullamento: memoria del browser piena. Esporta un backup e libera spazio prima di continuare.');return false;}}
function refreshUndo(){const b=$('pt-undo');if(!b)return;const u=load('ta-undo',null);b.disabled=!u;b.textContent=u?'↩️ Annulla: '+u.label:'↩️ Nessuna azione da annullare';}

const style=document.createElement('style');style.textContent=`
.pt-card{background:#fff;border:1px solid #dbeafe;border-radius:16px;padding:14px;margin-top:12px;color:#172554;box-shadow:0 8px 24px #0f172a12}
.pt-card h3{font-weight:800;font-size:15px;margin:0 0 8px}.pt-card h4{font-weight:750;font-size:13px;margin:14px 0 7px}
.pt-card p,.pt-card label{font-size:12px}.pt-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.pt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.pt-btn{border:0;border-radius:10px;padding:9px 11px;font-size:12px;font-weight:700;background:#fff7ed;color:#9a3412;border:1px solid #fed7aa}
.pt-btn.primary{background:#f97316;color:#fff;border-color:#f97316}.pt-input{border:1px solid #cbd5e1;border-radius:9px;padding:8px;font-size:13px;min-width:0;background:#fff;color:#0f172a}
.pt-result{padding:10px;border-radius:11px;background:#eff6ff;font-size:12px;margin-top:8px;line-height:1.5}.pt-muted{font-size:10px;color:#64748b;margin-top:7px;line-height:1.45}
.pt-kpi{background:linear-gradient(135deg,#0b1f3a,#173b68);color:#fff;border-radius:13px;padding:11px}.pt-kpi span{display:block;font-size:10px;color:#bfdbfe;text-transform:uppercase;letter-spacing:.04em}.pt-kpi b{font-size:17px}
.pt-bar-row{display:grid;grid-template-columns:72px 1fr 76px;gap:7px;align-items:center;font-size:11px;margin:5px 0}.pt-track{height:12px;background:#e2e8f0;border-radius:99px;overflow:hidden}.pt-fill{height:100%;background:linear-gradient(90deg,#f97316,#fbbf24);border-radius:99px}
.pt-list{max-height:300px;overflow:auto;display:grid;gap:6px;margin-top:8px}.pt-item{border:1px solid #e2e8f0;border-radius:10px;padding:8px;font-size:12px;display:flex;gap:8px;align-items:flex-start}
body.ta-railway-dark .pt-card,body.ta-dark .pt-card{background:#10243f;color:#e2e8f0;border-color:#24466e}body.ta-railway-dark .pt-result,body.ta-dark .pt-result{background:#08182f;color:#e2e8f0}
body.ta-railway-dark .pt-input,body.ta-dark .pt-input{background:#08182f;color:#f8fafc;border-color:#31567f}body.ta-railway-dark .pt-item,body.ta-dark .pt-item{border-color:#24466e}
body.pt-field button,body.pt-field input,body.pt-field select,body.pt-field textarea{min-height:52px!important;font-size:16px!important}body.pt-field .pt-card,body.pt-field .bg-white{border-width:2px!important}
body.pt-large-text{font-size:18px}body.pt-large-text p,body.pt-large-text label,body.pt-large-text button{font-size:15px!important}
.pt-modal{position:fixed;inset:0;background:#020617b8;z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px}.pt-modal-box{background:#fff;color:#0f172a;border-radius:18px;padding:20px;max-width:520px;width:100%;max-height:85vh;overflow:auto}
.pt-rain{position:fixed;inset:0;pointer-events:none;z-index:9990;background:repeating-linear-gradient(105deg,transparent 0 18px,#7dd3fc55 19px 20px,transparent 21px 38px);animation:ptRain .45s linear infinite}@keyframes ptRain{to{background-position:-40px 80px}}
.pt-accordion{border:1px solid #dbeafe;border-radius:13px;padding:0 12px;margin:9px 0;background:#f8fbff}.pt-accordion summary{cursor:pointer;font-weight:800;font-size:13px;padding:13px 2px;list-style:none}.pt-accordion summary:after{content:'›';float:right;font-size:20px;color:#f97316}.pt-accordion[open] summary:after{transform:rotate(90deg)}.pt-accordion>div{padding-bottom:12px}body.ta-railway-dark .pt-accordion,body.ta-dark .pt-accordion{background:#0d213d;border-color:#24466e}.pt-menu{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}.pt-menu button{text-align:left;padding:12px}.pt-particle{position:fixed;z-index:9995;pointer-events:none;font-size:22px;animation:ptFloat 1.15s ease-out forwards}@keyframes ptFloat{to{transform:translate(var(--dx),-92px) rotate(var(--rot)) scale(1.25);opacity:0}}.pt-zzz{position:fixed;z-index:9995;pointer-events:none;font-weight:900;color:#818cf8;animation:ptFloat 2.2s ease-out forwards}
.pt-banner{position:sticky;top:8px;z-index:900;background:#fff7ed;border:1px solid #fdba74;color:#7c2d12;border-radius:13px;padding:11px;font-size:12px;margin:8px}
@media(prefers-reduced-motion:reduce){.pt-rain{animation:none}}
`;document.head.appendChild(style);
function card(id,title,body){const el=document.createElement('section');el.className='pt-card';el.id=id;el.innerHTML='<h3>'+title+'</h3>'+body;return el;}

function hideXpAndGoal(){
  document.querySelectorAll('section,div').forEach(el=>{
    if(el.children.length>12)return;
    const t=(el.textContent||'').trim();
    if(/^(🏆\s*)?(Livello|XP|Obiettivo mensile|Obiettivo del mese)/i.test(t)||(/livello\s+\d+.*xp/i.test(t)&&t.length<180))el.style.display='none';
  });
}
function proactiveText(){
  const m=selectedMonth(),cur=monthCalc(m),prevDate=new Date(m+'-02T12:00:00');prevDate.setMonth(prevDate.getMonth()-1);
  const prev=monthCalc(Pure.dateKey(prevDate).slice(0,7));
  const next=planned().filter(x=>x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const sites={};monthShifts(m).forEach(s=>{if(s.cantiere)sites[s.cantiere]=(sites[s.cantiere]||0)+1;});
  const top=Object.entries(sites).sort((a,b)=>b[1]-a[1])[0];
  const bits=[];
  bits.push(cur.count?('Hai registrato '+cur.count+' turni e '+cur.hours.toLocaleString('it-IT')+' ore: stima con maggiorazioni '+money(cur.total)+'.'):'Non hai ancora turni registrati questo mese.');
  if(prev.count)bits.push('Rispetto al mese scorso sei a '+(cur.total-prev.total>=0?'+':'')+money(cur.total-prev.total)+'.');
  if(top)bits.push('Cantiere dominante: '+top[0]+' ('+top[1]+' turni).');
  if(next)bits.push('Prossimo pianificato: '+Pure.parseDate(next.date).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})+' · '+next.type+(next.note?' · '+next.note:'')+'.');
  return bits.join(' ');
}
function showWhatsNew(force){
  if(!force&&localStorage.getItem('ta-whats-new-6-5')==='seen')return;
  const modal=document.createElement('div');modal.className='pt-modal';modal.innerHTML='<div class="pt-modal-box"><h2 style="font-size:20px;font-weight:800">✨ Novità TurniApp Pro 6.5</h2><p style="font-size:13px;line-height:1.6;margin:10px 0">Maggiorazioni configurabili, grafici, backup esterno verificato, report, turni ricorrenti, modelli, ricerca, modalità cantiere e mascotte più reattive. Calendario e comandi vocali restano invariati.</p><button class="pt-btn primary" id="pt-close-news" style="width:100%">Ho capito</button></div>';
  document.body.appendChild(modal);$('pt-close-news').onclick=()=>{localStorage.setItem('ta-whats-new-6-5','seen');modal.remove();};
}

function addStats(){
  const view=$('view-stats');if(!view||$('pt-stats'))return;
  const c=card('pt-stats','📊 Statistiche avanzate',
   '<h4>Ultimi 12 mesi · guadagno con maggiorazioni</h4><div id="pt-chart"></div><h4>Distribuzione e cantieri del mese selezionato</h4><div id="pt-distribution" class="pt-result"></div>'+
   '<h4>Confronto busta paga</h4><div id="pt-payslip-history" class="pt-result"></div><div class="pt-row" style="margin-top:8px"><button class="pt-btn primary" id="pt-pdf">📄 Report mensile PDF</button><button class="pt-btn" id="pt-refresh-stats">Aggiorna grafici</button></div>');
  view.appendChild(c);$('pt-refresh-stats').onclick=refreshStats;$('pt-pdf').onclick=pdfReport;refreshStats();
}
function refreshStats(){
  if(!$('pt-chart'))return;const months=[];const base=new Date(selectedMonth()+'-02T12:00:00');
  for(let i=11;i>=0;i--){const d=new Date(base);d.setMonth(d.getMonth()-i);months.push(Pure.dateKey(d).slice(0,7));}
  const vals=months.map(m=>({m,...monthCalc(m)}));const max=Math.max(1,...vals.map(x=>x.total));
  $('pt-chart').innerHTML=vals.map(x=>'<div class="pt-bar-row"><span>'+esc(x.m)+'</span><div class="pt-track"><div class="pt-fill" style="width:'+Math.round(x.total/max*100)+'%"></div></div><b>'+money(x.total)+'</b></div>').join('');
  const list=monthShifts(selectedMonth()),types={},sites={};
  list.forEach(s=>{types[s.type]=(types[s.type]||0)+Number(s.hours||0);if(s.cantiere)sites[s.cantiere]=(sites[s.cantiere]||0)+Number(s.hours||0);});
  $('pt-distribution').innerHTML='<b>Tipi:</b> '+(Object.entries(types).map(([k,v])=>esc(k)+' '+v.toLocaleString('it-IT')+'h').join(' · ')||'nessun turno')+'<br><b>Cantieri:</b> '+(Object.entries(sites).sort((a,b)=>b[1]-a[1]).map(([k,v])=>esc(k)+' '+v.toLocaleString('it-IT')+'h').join(' · ')||'nessuno');
  const slips=[...payslips()].sort((a,b)=>String(b.month).localeCompare(String(a.month)));
  $('pt-payslip-history').innerHTML=slips.length?slips.map(s=>{const est=monthCalc(s.month).total,ref=s.gross!=null?Number(s.gross):(s.net!=null?Number(s.net):null),label=s.gross!=null?'competenze lorde':'netto (confronto indicativo)',diff=ref===null?null:est-ref;return '<div><b>'+esc(s.month)+'</b> · '+label+' '+(ref===null?'—':money(ref))+' · stima turni '+money(est)+(diff===null?'':' · differenza '+(diff>=0?'+':'')+money(diff))+'</div>';}).join(''):'Nessuna busta paga salvata.';
}
function pdfReport(){
  const m=selectedMonth(),list=[...monthShifts(m)].sort((a,b)=>a.date.localeCompare(b.date)),tot=monthCalc(m);
  const rows=list.map(s=>{const p=Pure.premium(s,rate(s.type),cfg());return '<tr><td>'+esc(s.date)+'</td><td>'+esc(s.type)+'</td><td>'+esc(s.cantiere||'')+'</td><td>'+Number(s.hours||0)+'</td><td>'+money(p.base)+'</td><td>'+money(p.extra)+'</td><td>'+money(p.total)+'</td></tr>';}).join('');
  const html='<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Report TurniApp '+m+'</title><style>body{font-family:Arial;padding:28px;color:#0f172a}h1{color:#0b1f3a}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border-bottom:1px solid #cbd5e1;padding:7px;text-align:left}.tot{background:#fff7ed;padding:14px;border-radius:12px}</style></head><body><h1>🚂 TurniApp Pro · Report '+m+'</h1><div class="tot"><b>Ore:</b> '+tot.hours+' · <b>Base:</b> '+money(tot.base)+' · <b>Maggiorazioni:</b> '+money(tot.extra)+' · <b>Totale stimato:</b> '+money(tot.total)+'</div><table><thead><tr><th>Data</th><th>Tipo</th><th>Cantiere</th><th>Ore</th><th>Base</th><th>Magg.</th><th>Totale</th></tr></thead><tbody>'+rows+'</tbody></table><p>Stima personale, non sostituisce la busta paga.</p><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>';
  const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));const win=window.open(url,'_blank');if(!win)download('report-turni-'+m+'.html',html,'text/html');setTimeout(()=>URL.revokeObjectURL(url),60000);
}

function addHub(){
  const view=$('view-settings');if(!view||$('pt-hub'))return;
  const c=cfg();
  const hub=card('pt-hub','🧰 Funzioni avanzate',
   '<p>Paga, pianificazione, ricerca, backup, cantiere e mascotte. Calendario e comandi vocali restano invariati.</p><div class="pt-row"><button class="pt-btn" id="pt-guide">📖 Guida rapida</button></div><div class="pt-row"><label style="flex:1;font-size:12px;font-weight:700">Il tuo nome<input class="pt-input" id="pt-user-name" maxlength="40" placeholder="Come deve chiamarti Tino?" style="width:100%;margin-top:4px"></label><button class="pt-btn primary" id="pt-user-name-save">Salva nome</button></div>'+
  '<h4>💶 Maggiorazioni paga configurabili</h4><div class="pt-grid">'+
  [['threshold','Soglia straordinario (h)'],['overtime','Straordinario %'],['sunday','Domenica %'],['holiday','Festivo %'],['night','Notte extra %'],['rain','Pioggia extra %']].map(([k,l])=>'<label>'+l+'<input class="pt-input" style="width:100%" type="number" min="0" max="200" step="0.5" id="pt-prem-'+k+'" value="'+esc(c[k])+'"></label>').join('')+
  '</div><div class="pt-row" style="margin-top:8px"><button class="pt-btn primary" id="pt-save-premium">Salva maggiorazioni</button></div><div id="pt-premium-detail" class="pt-result"></div>'+

  '<h4>🗓️ Ricorrenti, copia settimana e modelli</h4><div class="pt-grid"><label>Dal<input id="pt-rec-start" type="date" class="pt-input" style="width:100%" value="'+today()+'"></label><label>Settimane<input id="pt-rec-weeks" type="number" min="1" max="12" value="4" class="pt-input" style="width:100%"></label><label>Schema<select id="pt-rec-pattern" class="pt-input" style="width:100%"><option value="weekdays">Lun–Ven</option><option value="weekly">Ogni settimana stesso giorno</option><option value="alternate">Giorni alterni</option><option value="2on2off">2 giorni sì / 2 no</option></select></label><label>Tipo<select id="pt-rec-type" class="pt-input" style="width:100%"><option>Giorno</option><option>Notte</option><option>Pioggia</option></select></label><label>Cantiere/nota<input id="pt-rec-note" class="pt-input" style="width:100%"></label></div><div class="pt-row" style="margin-top:8px"><button class="pt-btn primary" id="pt-rec-generate">Genera pianificati</button><button class="pt-btn" id="pt-copy-week">Copia settimana scorsa</button><button class="pt-btn" id="pt-ics">Esporta .ics</button></div><div class="pt-row" style="margin-top:8px"><input id="pt-template-name" class="pt-input" placeholder="Nome modello"><button class="pt-btn" id="pt-template-save">Salva modello dal form</button><select id="pt-template-list" class="pt-input"></select><button class="pt-btn" id="pt-template-apply">Applica</button><button class="pt-btn" id="pt-template-delete">Elimina</button></div><div id="pt-plan-result" class="pt-result"></div>'+

  '<h4>🔎 Ricerca, filtri e modifica multipla</h4><div class="pt-row"><input id="pt-search" class="pt-input" placeholder="Cerca cantiere, note, data"><select id="pt-search-type" class="pt-input"><option value="">Tutti i tipi</option><option>Giorno</option><option>Notte</option><option>Pioggia</option></select><input id="pt-search-month" type="month" class="pt-input"><button class="pt-btn" id="pt-search-run">Cerca</button></div><div id="pt-search-results" class="pt-list"></div><div class="pt-row" style="margin-top:8px"><input id="pt-bulk-site" class="pt-input" placeholder="Nuovo cantiere"><select id="pt-bulk-type" class="pt-input"><option value="">Tipo invariato</option><option>Giorno</option><option>Notte</option><option>Pioggia</option></select><button class="pt-btn" id="pt-bulk-apply">Applica ai selezionati</button><button class="pt-btn" id="pt-bulk-delete">Elimina selezionati</button><button class="pt-btn" id="pt-undo">↩️ Annulla</button></div>'+


  '<h4>☁️ Backup esterno e controllo integrità</h4><div class="pt-row"><button class="pt-btn primary" id="pt-share-backup">Condividi/salva backup esterno</button><label class="pt-btn">Verifica e importa JSON<input id="pt-import-file" type="file" accept=".json,application/json" hidden></label><label><input type="checkbox" id="pt-backup-reminder"> Promemoria backup mensile</label></div><div id="pt-backup-result" class="pt-result"></div>'+

  '<h4>🦺 Modalità cantiere, tema automatico e accessibilità</h4><div class="pt-row"><button class="pt-btn" id="pt-field">Modalità cantiere</button><button class="pt-btn" id="pt-auto-theme">Tema automatico</button><button class="pt-btn" id="pt-large">Testo grande</button></div><div id="pt-access-result" class="pt-result"></div>'+


  '<h4>🎭 Reazioni mascotte</h4><div class="pt-row"><button class="pt-btn" data-react="hello">Saluto</button><button class="pt-btn" data-react="goal">Celebrazione</button><button class="pt-btn" data-react="night">Notte</button><button class="pt-btn" id="pt-rain">Pioggia</button></div>');
  view.appendChild(hub);
  const guideBtn=$('pt-guide');if(guideBtn)guideBtn.onclick=()=>showGuide(true);const nameSave=$('pt-user-name-save');if(nameSave)nameSave.onclick=()=>saveUserName($('pt-user-name')?.value);applyUserName();
  bindHub();refreshPremium();refreshTemplates();runSearch();refreshUndo();
  $('pt-backup-reminder').checked=localStorage.getItem('ta-backup-reminder')==='on';
}
function refreshPremium(){
  const el=$('pt-premium-detail');if(!el)return;const m=selectedMonth(),tot=monthCalc(m);
  const detail=[...monthShifts(m)].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8).map(s=>{const p=Pure.premium(s,rate(s.type),cfg());return esc(s.date)+' · '+esc(s.type)+' · base '+money(p.base)+' + maggiorazioni '+money(p.extra)+' = <b>'+money(p.total)+'</b>'+(p.parts.length?' ('+esc(p.parts.join(', '))+')':'');}).join('<br>');
  el.innerHTML='<b>'+esc(m)+':</b> base '+money(tot.base)+' + maggiorazioni '+money(tot.extra)+' = <b>'+money(tot.total)+'</b>'+(detail?'<br><br>'+detail:'<br>Nessun turno nel mese.');
}
function addPlanned(items){
  const arr=planned(),keys=new Set(arr.map(x=>x.date+'|'+x.type+'|'+(x.note||''))),ids=new Set(arr.map(x=>String(x.id)));let added=0;
  items.forEach(x=>{const k=x.date+'|'+x.type+'|'+(x.note||'');if(!keys.has(k)){let id=Date.now()*1000+added;while(ids.has(String(id)))id++;arr.push({id,...x});ids.add(String(id));keys.add(k);added++;}});
  if(typeof window.syncPlannedShifts==='function')window.syncPlannedShifts(arr);
  else{save('plannedShifts',arr);if(typeof window.renderPlanned==='function')window.renderPlanned();}
  return added;
}
function refreshTemplates(){
  const sel=$('pt-template-list');if(!sel)return;const arr=loadArray('ta-shift-templates');
  sel.innerHTML=arr.length?arr.map((x,i)=>'<option value="'+i+'">'+esc(x.name)+'</option>').join(''):'<option value="">Nessun modello</option>';
}
function runSearch(){
  const box=$('pt-search-results');if(!box)return;const q=($('pt-search')?.value||'').toLowerCase(),type=$('pt-search-type')?.value||'',month=$('pt-search-month')?.value||'';
  const all=[...getShifts()].filter(s=>s&&typeof s==='object'&&(!type||s.type===type)&&(!month||String(s.date||'').startsWith(month))&&(!q||JSON.stringify(s).toLowerCase().includes(q))).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  const list=all.slice(0,80);
  box.innerHTML=(all.length>80?'<div class="pt-result">Mostro i primi 80 di '+all.length+' turni: restringi la ricerca per modificare gli altri.</div>':'')+(list.length?list.map(s=>'<label class="pt-item"><input type="checkbox" class="pt-check" value="'+esc(s.id??'')+'"'+(s.id==null?' disabled title="Turno senza ID"':'')+'><span><b>'+esc(s.date||'Data mancante')+'</b> · '+esc(s.type||'')+' · '+Number(s.hours||0)+'h<br>'+esc(s.cantiere||'Senza cantiere')+(s.notes?' · '+esc(s.notes):'')+'</span></label>').join(''):'<div class="pt-result">Nessun turno trovato.</div>');
}
function selectedIds(){return [...document.querySelectorAll('.pt-check:checked')].map(x=>String(x.value));}
function persistShifts(){try{localStorage.setItem('shifts',JSON.stringify(getShifts()));}catch(e){alert('Memoria del browser piena: modifica non salvata.');return false;}if(typeof window.saveAndRender==='function')window.saveAndRender();else if(typeof window.renderApp==='function')window.renderApp();refreshAll();return true;}
function applyPrefs(){
  document.body.classList.toggle('pt-field',localStorage.getItem('ta-field-mode')==='on');
  document.body.classList.toggle('pt-large-text',localStorage.getItem('ta-large-text')==='on');
  if(localStorage.getItem('ta-auto-theme')==='on'){
    const h=new Date().getHours(),dark=h>=19||h<6;
    document.body.classList.toggle('ta-railway-dark',dark);
    document.body.classList.toggle('ta-dark',!dark&&localStorage.getItem('ta-theme')==='dark');
  }else{
    const theme=localStorage.getItem('ta-theme')||'light';
    document.body.classList.toggle('ta-dark',theme==='dark');
    document.body.classList.toggle('ta-railway-dark',theme==='railway-dark');
  }
}
function bindHub(){
  $('pt-save-premium').onclick=()=>{const c={};['threshold','overtime','sunday','holiday','night','rain'].forEach(k=>{const max=k==='threshold'?24:200;c[k]=Math.max(0,Math.min(max,Number($('pt-prem-'+k).value)||0));$('pt-prem-'+k).value=c[k];});save('ta-premium-config',c);refreshAll();say('Maggiorazioni aggiornate.','goal');};
  $('pt-rec-generate').onclick=()=>{
    const start=Pure.parseDate($('pt-rec-start').value||today()),weeks=Math.min(12,Math.max(1,Number($('pt-rec-weeks').value||4))),pattern=$('pt-rec-pattern').value,type=$('pt-rec-type').value,note=$('pt-rec-note').value.trim(),items=[];
    for(let i=0;i<weeks*7;i++){const d=new Date(start);d.setDate(d.getDate()+i);let ok=false;
      if(pattern==='weekdays')ok=d.getDay()>=1&&d.getDay()<=5;
      if(pattern==='weekly')ok=i%7===0;
      if(pattern==='alternate')ok=i%2===0;
      if(pattern==='2on2off')ok=i%4<2;
      if(ok)items.push({date:Pure.dateKey(d),type,note});
    }
    if(!setUndo('generazione turni pianificati',['plannedShifts']))return;const n=addPlanned(items);$('pt-plan-result').textContent='Aggiunti '+n+' turni pianificati; duplicati saltati.';
  };
  $('pt-copy-week').onclick=()=>{
    const now=new Date(),monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-((now.getDay()+6)%7));
    const prevStart=new Date(monday);prevStart.setDate(monday.getDate()-7);
    const prevKey=Pure.dateKey(prevStart),mondayKey=Pure.dateKey(monday),todayKey=today();
    const items=planned().filter(x=>x.date>=prevKey&&x.date<mondayKey).map(x=>{const d=Pure.parseDate(x.date);d.setDate(d.getDate()+7);return {date:Pure.dateKey(d),type:x.type,note:x.note||''};}).filter(x=>x.date>=todayKey);
    if(!items.length){$('pt-plan-result').textContent='Nessun turno da copiare per i giorni restanti di questa settimana.';return;}
    if(!setUndo('copia settimana pianificata',['plannedShifts']))return;
    $('pt-plan-result').textContent='Copiati '+addPlanned(items)+' turni ai giorni restanti della settimana corrente.';
  };
  $('pt-ics').onclick=()=>{
    const escIcs=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
    const events=planned().filter(x=>Pure.validDateKey(x.date)).map((x,i)=>{const end=Pure.parseDate(x.date);end.setDate(end.getDate()+1);
      return 'BEGIN:VEVENT\r\nUID:'+escIcs(x.id??('planned-'+x.date+'-'+i))+'@turniapp-pro\r\nDTSTAMP:'+stamp+'\r\nDTSTART;VALUE=DATE:'+Pure.icsDate(x.date)+'\r\nDTEND;VALUE=DATE:'+Pure.icsDate(Pure.dateKey(end))+'\r\nSUMMARY:'+escIcs('Turno '+x.type+(x.note?' - '+x.note:''))+'\r\nEND:VEVENT';}).join('\r\n');
    download('turni-pianificati.ics','BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//TurniApp Pro//6.5//IT\r\n'+events+'\r\nEND:VCALENDAR','text/calendar');
  };
  $('pt-template-save').onclick=()=>{
    const name=$('pt-template-name').value.trim()||'Modello '+(loadArray('ta-shift-templates').length+1);
    const arr=loadArray('ta-shift-templates');arr.push({name,type:$('shiftType')?.value||'Giorno',hours:$('shiftHours')?.value||8,cantiere:$('shiftCantiere')?.value||'',notes:$('shiftNotes')?.value||''});save('ta-shift-templates',arr);refreshTemplates();$('pt-plan-result').textContent='Modello “'+name+'” salvato.';
  };
  $('pt-template-apply').onclick=()=>{const t=loadArray('ta-shift-templates')[Number($('pt-template-list').value)];if(!t)return;if($('shiftType'))$('shiftType').value=t.type;if($('shiftHours'))$('shiftHours').value=t.hours;if($('shiftCantiere'))$('shiftCantiere').value=t.cantiere;if($('shiftNotes'))$('shiftNotes').value=t.notes;if(typeof window.switchTab==='function')window.switchTab('calendar');$('pt-plan-result').textContent='Modello applicato al modulo turno.';};
  $('pt-template-delete').onclick=()=>{const arr=loadArray('ta-shift-templates'),idx=Number($('pt-template-list').value);if(!arr.length||!Number.isInteger(idx)||idx<0||idx>=arr.length)return;arr.splice(idx,1);save('ta-shift-templates',arr);refreshTemplates();};
  $('pt-search-run').onclick=runSearch;$('pt-search').oninput=runSearch;
  $('pt-bulk-apply').onclick=()=>{const ids=selectedIds();if(!ids.length)return alert('Seleziona almeno un turno.');if(!setUndo('modifica multipla',['shifts']))return;getShifts().forEach(s=>{if(ids.includes(String(s.id))){if($('pt-bulk-site').value.trim())s.cantiere=$('pt-bulk-site').value.trim();if($('pt-bulk-type').value)s.type=$('pt-bulk-type').value;}});persistShifts();};
  $('pt-bulk-delete').onclick=()=>{const ids=selectedIds();if(!ids.length)return alert('Seleziona almeno un turno.');if(!confirm('Eliminare '+ids.length+' turni selezionati?'))return;if(!setUndo('eliminazione multipla',['shifts']))return;const arr=getShifts();for(let i=arr.length-1;i>=0;i--)if(ids.includes(String(arr[i].id)))arr.splice(i,1);persistShifts();};
  $('pt-undo').onclick=()=>{const u=load('ta-undo',null);if(!u)return;if(!confirm('Annullare: '+u.label+'?'))return;try{(u.keys||Pure.backupKeys).forEach(k=>{if(k in u.data)localStorage.setItem(k,u.data[k]);else localStorage.removeItem(k);});}catch(e){alert('Ripristino non riuscito: memoria del browser piena.');return;}localStorage.removeItem('ta-undo');location.reload();};
  $('pt-share-backup').onclick=async()=>{
    const payload={app:'TurniApp Pro',version:'6.5',exportedAt:new Date().toISOString(),data:capture()};
    const text=JSON.stringify(payload,null,2),file=new File([text],'turniapp-backup-'+today()+'.json',{type:'application/json'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({title:'Backup TurniApp Pro',files:[file]});else download(file.name,text,'application/json');
      localStorage.setItem('ta-last-export',new Date().toISOString());$('pt-backup-result').textContent='Backup esterno preparato. Conservalo in Drive, Files o un’altra posizione sicura.';refreshAll();
    }catch(e){$('pt-backup-result').textContent='Condivisione annullata o non disponibile.';}
  };
  $('pt-backup-reminder').onchange=e=>localStorage.setItem('ta-backup-reminder',e.target.checked?'on':'off');
  $('pt-import-file').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{const obj=JSON.parse(await file.text()),check=Pure.normalizeBackup(obj);
      if(!check.ok){$('pt-backup-result').textContent='❌ Backup non valido: '+check.error;return;}
      $('pt-backup-result').textContent='✅ Backup valido: '+check.keys+' sezioni, '+check.shifts+' turni rilevati.';
      if(!confirm('Backup valido. Ripristinarlo sostituendo i dati attuali? Potrai annullare dopo il riavvio.'))return;
      if(!setUndo('importazione backup',Pure.backupKeys))return;
      try{Pure.backupKeys.forEach(k=>{if(k in check.data)localStorage.setItem(k,check.data[k]);});}
      catch(err){$('pt-backup-result').textContent='❌ Ripristino interrotto: memoria del browser piena. Usa Annulla per tornare indietro.';return;}
      location.reload();
    }catch(err){$('pt-backup-result').textContent='❌ File JSON non leggibile.';}
  };
  const toggle=(key,label)=>{const on=localStorage.getItem(key)==='on';localStorage.setItem(key,on?'off':'on');applyPrefs();$('pt-access-result').textContent=label+': '+(!on?'attiva':'disattiva')+'.';};
  $('pt-field').onclick=()=>toggle('ta-field-mode','Modalità cantiere');
  $('pt-auto-theme').onclick=()=>toggle('ta-auto-theme','Tema automatico');
  $('pt-large').onclick=()=>toggle('ta-large-text','Testo grande');
  document.querySelectorAll('[data-react]').forEach(b=>b.onclick=()=>{if(window.TurniMascotDynamics){const a=window.TurniMascotDynamics.actions;if(b.dataset.react==='goal')a.celebrate();else if(b.dataset.react==='night')a.sleep();else a.wave();}say(b.dataset.react==='goal'?'Grande lavoro'+nameSuffix()+'! 🎉':b.dataset.react==='night'?'Turno notturno: riposa appena puoi. 🌙':'Ciao'+nameSuffix()+'! 👋',b.dataset.react);});
  $('pt-rain').onclick=()=>{const r=document.createElement('div');r.className='pt-rain';document.body.appendChild(r);say('Pioggia in cantiere: attenzione a scivolare! 🌧️','rain');setTimeout(()=>r.remove(),3500);};
}

function organizeUI(){
  const hub=$('pt-hub');
  if(hub&&!hub.dataset.organized){
    hub.dataset.organized='yes';
    const headings=[...hub.querySelectorAll(':scope > h4')];
    const menu=document.createElement('div');menu.className='pt-menu';
    const labels=['💶 Paga','🗓️ Pianificazione','🔎 Cerca turni','☁️ Backup','🦺 Cantiere','🎭 Mascotte'];
    headings.forEach((h,i)=>{
      const details=document.createElement('details');details.className='pt-accordion';details.id='pt-section-'+i;
      const summary=document.createElement('summary');summary.textContent=h.textContent;details.appendChild(summary);
      const body=document.createElement('div');details.appendChild(body);
      hub.insertBefore(details,h);h.remove();
      let node=details.nextSibling;
      while(node&&!(node.tagName==='H4')){const next=node.nextSibling;body.appendChild(node);node=next;}
      const btn=document.createElement('button');btn.className='pt-btn';btn.textContent=labels[i]||summary.textContent;
      btn.onclick=()=>{hub.querySelectorAll('.pt-accordion').forEach(x=>x.open=false);details.open=true;details.scrollIntoView({behavior:'smooth',block:'start'});};
      menu.appendChild(btn);
    });
    const intro=hub.querySelector(':scope > p');intro.insertAdjacentElement('afterend',menu);
    const note=document.createElement('p');note.className='pt-muted';note.textContent='Apri solo la sezione che ti serve: le altre restano chiuse per non affollare lo schermo.';
    menu.insertAdjacentElement('afterend',note);
  }
  const stats=$('pt-stats');
  if(stats&&!stats.dataset.organized){
    stats.dataset.organized='yes';
    [...stats.querySelectorAll(':scope > h4')].forEach((h,i)=>{
      const details=document.createElement('details');details.className='pt-accordion';if(i===0)details.open=true;
      const summary=document.createElement('summary');summary.textContent=h.textContent;details.appendChild(summary);
      const body=document.createElement('div');details.appendChild(body);stats.insertBefore(details,h);h.remove();
      let node=details.nextSibling;
      while(node&&!(node.tagName==='H4')){const next=node.nextSibling;body.appendChild(node);node=next;}
    });
  }
}

function dynamicMascots(){
  const avatar=$('ta-avatar'),host=$('turni-assistant');
  if(!avatar||!host||avatar.dataset.ptDynamic)return;
  avatar.dataset.ptDynamic='yes';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enabled=()=>!reduced&&!host.classList.contains('ta-no-animations')&&localStorage.getItem('ta-animations')!=='0'&&localStorage.getItem('ta-movement')!=='0';
  const stage=()=>avatar.querySelector('.ta-mascot-stage');
  const img=()=>avatar.querySelector('.ta-mascot-img');
  function particles(symbols,count){
    if(!enabled())return;const r=avatar.getBoundingClientRect();
    for(let i=0;i<(count||7);i++){
      const el=document.createElement('span');el.className='pt-particle';el.textContent=symbols[i%symbols.length];
      el.style.left=(r.left+r.width*(.25+Math.random()*.5))+'px';el.style.top=(r.top+r.height*.28)+'px';
      el.style.setProperty('--dx',((Math.random()-.5)*110)+'px');el.style.setProperty('--rot',((Math.random()-.5)*80)+'deg');
      el.style.animationDelay=(i*55)+'ms';document.body.appendChild(el);setTimeout(()=>el.remove(),1700);
    }
  }
  function animate(frames,duration){
    const el=img()||stage();if(!el||!enabled()||typeof el.animate!=='function')return;
    el.animate(frames,{duration:duration||800,easing:'ease-in-out'});
  }

  const actions={
    wave(){animate([{transform:'rotate(0)'},{transform:'rotate(-7deg) translateY(-5px)'},{transform:'rotate(7deg) translateY(-8px)'},{transform:'rotate(-5deg)'},{transform:'rotate(0)'}],950);particles(['👋','✨'],5);},
    hop(){animate([{transform:'translateY(0) scale(1,1)'},{transform:'translateY(5px) scale(1.06,.9)'},{transform:'translateY(-24px) scale(.96,1.06)'},{transform:'translateY(0) scale(1.04,.94)'},{transform:'translateY(0) scale(1,1)'}],820);},
    spin(){animate([{transform:'rotate(0) scale(1)'},{transform:'rotate(180deg) scale(1.08)'},{transform:'rotate(360deg) scale(1)'}],900);particles(['⭐','✨','🎉'],10);},
    look(){animate([{transform:'translateX(0) rotate(0)'},{transform:'translateX(-9px) rotate(-5deg)'},{transform:'translateX(9px) rotate(5deg)'},{transform:'translateX(0) rotate(0)'}],1250);},
    stretch(){animate([{transform:'scale(1,1)'},{transform:'scale(.94,1.1) translateY(-7px)'},{transform:'scale(1.05,.94)'},{transform:'scale(1,1)'}],1050);},
    sleep(){
      animate([{transform:'rotate(0)'},{transform:'rotate(-4deg) translateY(3px) scale(.98)'},{transform:'rotate(0)'}],1600);
      const r=avatar.getBoundingClientRect(),z=document.createElement('span');z.className='pt-zzz';z.textContent='Z z z';
      z.style.left=(r.right-28)+'px';z.style.top=(r.top+12)+'px';z.style.setProperty('--dx','28px');z.style.setProperty('--rot','8deg');
      document.body.appendChild(z);setTimeout(()=>z.remove(),2400);
    },
    celebrate(){actions.hop();setTimeout(actions.spin,420);particles(['🎉','⭐','💛','✨'],14);}
  };
  window.TurniMascotDynamics={actions,particles};
  let lastMove=0;
  document.addEventListener('pointermove',e=>{
    const now=Date.now();if(now-lastMove<70||!enabled())return;lastMove=now;
    const el=img();if(!el)return;const r=avatar.getBoundingClientRect();
    const dx=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/Math.max(innerWidth/2,1)));
    const dy=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/Math.max(innerHeight/2,1)));
    el.style.transition='transform .28s ease-out';
    el.style.transform='translate('+(dx*7).toFixed(1)+'px,'+(dy*4).toFixed(1)+'px) rotate('+(dx*4).toFixed(1)+'deg)';clearTimeout(el._ptMoveTimer);el._ptMoveTimer=setTimeout(()=>{el.style.transform='';},900);
  },{passive:true});
  let taps=0,tapTimer=null,startX=null;
  avatar.addEventListener('pointerdown',e=>{startX=e.clientX;},{passive:true});
  avatar.addEventListener('pointercancel',()=>{startX=null;taps=0;clearTimeout(tapTimer);},{passive:true});
  avatar.addEventListener('pointerup',e=>{
    if(startX!==null&&Math.abs(e.clientX-startX)>55&&window.TurniAssistant){
      const current=Number(localStorage.getItem('ta-character')||0);
      const next=(current+(e.clientX<startX?1:20))%21;
      window.TurniAssistant.choose(next);setTimeout(()=>{actions.hop();particles(['✨','⭐'],8);},80);
      say('Nuova mascotte! Scorri ancora per cambiarla.','hello');startX=null;return;
    }
    startX=null;taps++;
    clearTimeout(tapTimer);
    tapTimer=setTimeout(()=>{
      if(taps>=3){actions.celebrate();say('Festa in cantiere! 🎉','goal');}
      else if(taps===2){actions.spin();say('Giro completo! ⭐','hello');}
      else{actions.hop();particles(['💛','✨'],6);say(['Eccomi! 👋','Pronto per il prossimo turno! 🚂','Bel lavoro'+nameSuffix()+'! 💪','Tocca due volte per farmi girare! ⭐'][Math.floor(Math.random()*4)],'hello');}
      taps=0;
    },280);
  },{passive:true});
  function idle(){
    if(enabled()&&!document.hidden&&!host.classList.contains('ta-speaking')&&!host.classList.contains('ta-listening')){
      const hour=new Date().getHours();
      const pool=(hour>=22||hour<6)?['sleep','look','stretch']:['wave','hop','look','stretch','sleep'];
      actions[pool[Math.floor(Math.random()*pool.length)]]();
    }
    setTimeout(idle,9000+Math.random()*8000);
  }
  setTimeout(()=>{actions.wave();idle();},1400);
  let wasSpeaking=false,noteTick=0;
  setInterval(()=>{
    const speaking=host.classList.contains('ta-speaking'),listening=host.classList.contains('ta-listening');
    if(speaking&&enabled()){
      animate([{transform:'translateY(0) rotate(-1.5deg)'},{transform:'translateY(-5px) rotate(1.5deg)'},{transform:'translateY(0) rotate(-1deg)'}],430);
      if(++noteTick%4===0)particles(['♪','♫'],2);
    }else if(listening&&enabled()){
      animate([{transform:'rotate(-3deg)'},{transform:'rotate(3deg)'},{transform:'rotate(-3deg)'}],900);
    }
    if(wasSpeaking&&!speaking)actions.hop();
    wasSpeaking=speaking;
  },460);
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('button');if(!b)return;
    const t=b.textContent||'';
    if(/Salva|Registra|Genera|Crea backup|Esporta/.test(t))setTimeout(()=>particles(['✨','⭐'],5),250);
  });
}

function showGuide(force){
  if(!force&&localStorage.getItem('ta-guide-1')==='seen')return;
  if(document.querySelector('.pt-guide'))return;
  const modal=document.createElement('div');modal.className='pt-modal pt-guide';
  modal.innerHTML='<div class="pt-modal-box"><h2 style="font-size:20px;font-weight:800">🚂 Benvenuto in TurniApp Pro</h2>'+
  '<ol style="font-size:13px;line-height:1.7;margin:12px 0 12px 18px"><li><b>Registra il turno</b> dalla Home: data, tipo, ore e cantiere.</li><li><b>Pianifica</b> i prossimi turni in Altro, anche ricorrenti.</li><li><b>Controlla paga e statistiche</b> con maggiorazioni configurabili.</li><li><b>Carica la busta paga</b> PDF o foto e verifica i campi letti.</li><li><b>Esporta un backup</b> fuori dal telefono almeno una volta al mese.</li></ol>'+
  '<p style="font-size:12px;line-height:1.5">Tino può rispondere a domande sui tuoi dati. Calendario e comandi vocali restano quelli di sempre.</p>'+
   '<label style="display:block;font-size:12px;font-weight:700;margin-top:12px">Il tuo nome (facoltativo)<input class="pt-input" id="pt-guide-name" maxlength="40" placeholder="Come deve chiamarti Tino?" style="width:100%;margin-top:4px"></label>'+'<button class="pt-btn primary" id="pt-guide-close" style="width:100%;margin-top:12px">Iniziamo</button></div>';
  document.body.appendChild(modal);
  const guideName=$('pt-guide-name');if(guideName)guideName.value=userName();$('pt-guide-close').onclick=()=>{if(guideName&&guideName.value.trim())saveUserName(guideName.value);localStorage.setItem('ta-guide-1','seen');modal.remove();};
}
async function notifyOnce(key,title,body){
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  const seen=loadObject('ta-notifications-seen');if(seen[key])return;seen[key]=today();save('ta-notifications-seen',seen);
  try{
    const reg='serviceWorker' in navigator?await navigator.serviceWorker.getRegistration():null;
    if(reg&&reg.showNotification)await reg.showNotification(title,{body,icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',tag:key});
    else new Notification(title,{body});
  }catch(e){}
}
function checkReminders(){
  const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);const tk=Pure.dateKey(tomorrow);
  planned().filter(x=>x.date===tk).forEach(x=>notifyOnce('planned-'+tk+'-'+x.type,'TurniApp Pro · Turno domani',x.type+(x.note?' · '+x.note:'')));
  const last=localStorage.getItem('ta-last-export'),age=last?(Date.now()-new Date(last))/86400000:999;
  if(age>30)notifyOnce('backup-'+today().slice(0,7),'TurniApp Pro · Backup','È passato più di un mese dall’ultimo backup esterno.');
  const now=new Date();
  if(now.getDate()>=10){
    const prev=new Date(now.getFullYear(),now.getMonth()-1,1),mk=Pure.dateKey(prev).slice(0,7);
    if(!payslips().some(x=>x.month===mk))notifyOnce('payslip-'+mk,'TurniApp Pro · Busta paga','Non hai ancora salvato la busta paga di '+mk+'.');
  }
}
function watchPayslipQuality(){
  const status=$('payslipStatus');if(!status||status.dataset.ptQuality)return;status.dataset.ptQuality='yes';
  new MutationObserver(()=>{if(!/Lettura completata/.test(status.textContent)){delete status.dataset.ptChecking;return;}
    if(!/Lettura completata/.test(status.textContent)||/Controllo coerenza|Da verificare:/.test(status.textContent)||status.dataset.ptChecking==='yes')return;status.dataset.ptChecking='yes';
    const val=id=>{const v=$(id)?.value;return v===''||v==null?null:Number(v);};
    const check=Pure.validatePayslip({month:$('psMonth')?.value,gross:val('psGross'),deduct:val('psDeduct'),net:val('psNet')});
    status.textContent+=check.ok?' Controllo coerenza superato.':' ⚠️ Da verificare: '+check.warnings.join(', ')+'.';
  }).observe(status,{childList:true,characterData:true,subtree:true});
}
function updateBanner(){
  if(!('serviceWorker' in navigator)||window.__turniUpdateBanner)return;window.__turniUpdateBanner=true;
  navigator.serviceWorker.getRegistration().then(reg=>{
    if(!reg)return;
    const show=()=>{
      if(!navigator.serviceWorker.controller||$('pt-update-banner'))return;
      const banner=document.createElement('div');banner.className='pt-banner';banner.id='pt-update-banner';
      banner.innerHTML='✨ Nuova versione disponibile. <button class="pt-btn primary" id="pt-update-now">Aggiorna ora</button> <button class="pt-btn" id="pt-update-dismiss">Dopo</button>';
      document.body.prepend(banner);
      $('pt-update-dismiss').onclick=()=>banner.remove();
      $('pt-update-now').onclick=()=>{let done=false;const reload=()=>{if(!done){done=true;location.reload();}};navigator.serviceWorker.addEventListener('controllerchange',reload,{once:true});if(reg.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});setTimeout(reload,1500);};
    };
    if(reg.waiting)show();
    reg.addEventListener('updatefound',()=>{
      const worker=reg.installing;if(!worker)return;
      worker.addEventListener('statechange',()=>{if(worker.state==='installed')show();});
    });
  }).catch(()=>{});
}
function refreshAll(){hideXpAndGoal();refreshStats();refreshPremium();runSearch();}
function init(){
  addStats();addHub();organizeUI();dynamicMascots();applyPrefs();hideXpAndGoal();showWhatsNew(false);updateBanner();watchPayslipQuality();checkReminders();applyUserName();if(!getShifts().length)setTimeout(()=>showGuide(false),700);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReminders();});
  const last=[...getShifts()].sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];
  if(last?.type==='Pioggia')say('Ultimo turno sotto la pioggia: spero tu ti sia asciugato! 🌧️','rain');
  if(localStorage.getItem('ta-backup-reminder')==='on'){
    const lastExport=localStorage.getItem('ta-last-export'),age=lastExport?(Date.now()-new Date(lastExport))/86400000:999;
    if(age>30)setTimeout(()=>say('È passato più di un mese dall’ultimo backup esterno.','warning'),1200);
  }
  document.addEventListener('change',e=>{if(e.target.id==='filterMonthHome')setTimeout(refreshAll,50);});
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#nav-btn-stats,#nav-btn-settings,#nav-btn-home');if(b)setTimeout(refreshAll,80);});
  if(typeof window.saveAndRender==='function'&&!window.saveAndRender.__turniFeaturesWrapped){
    const originalSave=window.saveAndRender;
    const wrappedSave=function(){const result=originalSave.apply(this,arguments);setTimeout(refreshAll,30);return result;};
    wrappedSave.__turniFeaturesWrapped=true;window.saveAndRender=wrappedSave;
  }
  setInterval(applyPrefs,60000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.TurniFeatures={Pure,refreshAll,proactiveText};
})();
