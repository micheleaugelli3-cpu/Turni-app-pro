/* TurniApp Pro 6.5 — traguardi, livelli, storico stipendi e promemoria.
   Additive module: does not modify the existing calendar or shift data schema. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const money=n=>'€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
 const allShifts=()=>{try{return Array.isArray(shifts)?shifts:[]}catch(e){return[]}};
 const monthNow=()=>new Date().toISOString().slice(0,7);
 const selected=()=> $('filterMonthHome')?.value||monthNow();
 const rate=t=>typeof window.getRate==='function'?Number(window.getRate(t))||0:0;
 const shifts=()=>allShifts();
 const earned=s=>Number(s.hours||0)*rate(s.type);
 const getPayslips=()=>{try{const x=JSON.parse(localStorage.getItem('savedPayslips')||'[]');return Array.isArray(x)?x:[]}catch(e){return[]}};
 const getPlans=()=>{try{const x=JSON.parse(localStorage.getItem('plannedShifts')||'[]');return Array.isArray(x)?x:[]}catch(e){return[]}};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
 const dayKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const dateLabel=s=>new Date(s+'T12:00:00').toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'short'});
 const css=document.createElement('style');
 css.textContent=`
 .ta65-card{background:#fff;border:1px solid #e2e8f0;border-radius:15px;padding:14px;margin-top:12px;color:#1e293b}
 .ta65-card h3{font-size:14px;font-weight:750;margin:0 0 9px}
 .ta65-muted{font-size:11px;color:#64748b;line-height:1.45}
 .ta65-bar{height:10px;background:#e2e8f0;border-radius:99px;overflow:hidden;flex:1}
 .ta65-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#6366f1,#06b6d4)}
 .ta65-row{display:flex;align-items:center;gap:8px}
 .ta65-pill{background:#eef2ff;color:#3730a3;border-radius:999px;padding:5px 9px;font-size:10px;font-weight:700}
 .ta65-badge{display:flex;align-items:center;gap:8px;border:1px solid #e2e8f0;border-radius:10px;padding:8px;font-size:11px}
 .ta65-badge.locked{opacity:.42;filter:grayscale(1)}
 .ta65-chartrow{display:grid;grid-template-columns:38px 1fr 78px;gap:7px;align-items:center;font-size:10px;margin:7px 0}
 .ta65-chartbar{height:12px;background:#eef2ff;border-radius:99px;overflow:hidden;position:relative}
 .ta65-chartbar span{display:block;height:100%;background:#6366f1;border-radius:99px}
 .ta65-actions{display:flex;gap:7px;flex-wrap:wrap}
 .ta65-btn{border:0;border-radius:9px;padding:8px 10px;background:#eef2ff;color:#3730a3;font-size:11px;font-weight:700}
 body.ta-dark .ta65-card{background:#1e293b;color:#e2e8f0;border-color:#334155}
 body.ta-dark .ta65-muted{color:#aab8ca}
 body.ta-dark .ta65-badge{border-color:#475569}
 body.ta-dark .ta65-chartbar{background:#334155}
 `;
 document.head.appendChild(css);
 function card(id,title,html){const e=document.createElement('section');e.className='ta65-card';e.id=id;e.innerHTML='<h3>'+title+'</h3>'+html;return e;}
 function totalsForMonth(m){const a=shifts().filter(s=>s.date&&s.date.startsWith(m));return{rows:a,hours:a.reduce((n,s)=>n+Number(s.hours||0),0),money:a.reduce((n,s)=>n+earned(s),0)};}
 function monthSeries(){const out=[];const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-11);for(let i=0;i<12;i++){const m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');out.push({m,...totalsForMonth(m)});d.setMonth(d.getMonth()+1);}return out;}
 function progressData(){
  const m=selected(),t=totalsForMonth(m),goal=Number(localStorage.getItem('monthlyGoal')||0);
  const completed=shifts().filter(s=>s.date&&s.date.startsWith(m)).length;
  const monthDays=new Date(Number(m.slice(0,4)),Number(m.slice(5,7)),0).getDate();
  const dayCount=Number(m.slice(0,4))===today().getFullYear()&&Number(m.slice(5,7))===today().getMonth()+1?today().getDate():monthDays;
  const dates=[...new Set(shifts().filter(s=>s.date&&s.date.startsWith(m)).map(s=>s.date))].sort();
  return {m,t,goal,completed,days:dayCount,dates};
 }
 const awards=[
  ['first','🌱','Primo turno','Registra il tuo primo turno.'],
  ['ten','🔟','Dieci turni','Registra 10 turni.'],
  ['fifty','🏅','Sempre presente','Registra 50 turni.'],
  ['hundred','💯','Cento turni','Registra 100 turni.'],
  ['hours100','⏱️','100 ore','Raggiungi 100 ore complessive.'],
  ['night','🌙','Gufo notturno','Completa 10 turni notturni.'],
  ['rain','🌧️','Non ti ferma la pioggia','Completa 5 turni con pioggia.'],
  ['goal','🎯','Obiettivo centrato','Raggiungi l’obiettivo mensile.'],
  ['payslip','🧾','Controllo paghe','Salva la prima busta paga.'],
  ['streak','🔥','Costanza','Registra turni in 5 giorni distinti del mese.']
 ];
 function earnedAwards(){
  const a=shifts(),hours=a.reduce((n,s)=>n+Number(s.hours||0),0),m=selected(),month=progressData();
  const cond={first:a.length>=1,ten:a.length>=10,fifty:a.length>=50,hundred:a.length>=100,hours100:hours>=100,night:a.filter(s=>s.type==='Notte').length>=10,rain:a.filter(s=>s.type==='Pioggia').length>=5,goal:month.goal>0&&month.t.money>=month.goal,payslip:getPayslips().length>0,streak:month.dates.length>=5};
  return awards.map(x=>({...{id:x[0],icon:x[1],name:x[2],desc:x[3]},done:!!cond[x[0]]}));
 }
 function calcLevel(){
  const a=shifts(),hours=a.reduce((n,s)=>n+Number(s.hours||0),0),points=a.length*10+Math.floor(hours)+getPayslips().length*20+earnedAwards().filter(x=>x.done).length*25;
  const levels=[['Apprendista',0],['Operativo',100],['Esperto',300],['Veterano',650],['Maestro',1100],['Leggenda',1800]];
  let i=0;levels.forEach((x,n)=>{if(points>=x[1])i=n;});
  const next=levels[Math.min(i+1,levels.length-1)];
  const current=levels[i],pct=i===levels.length-1?100:Math.min(100,(points-current[1])/(next[1]-current[1])*100);
  return{points,name:current[0],next:next[0],pct,remain:Math.max(0,next[1]-points),max:i===levels.length-1};
 }
 function renderProgress(){
  const host=$('ta65-progress');if(!host)return;
  const p=progressData(),l=calcLevel(),badges=earnedAwards(),unlocked=badges.filter(x=>x.done).length;
  const pct=p.goal?Math.min(100,p.t.money/p.goal*100):0;
  host.innerHTML='<div class="ta65-row" style="justify-content:space-between"><span class="ta65-pill">Livello '+l.name+'</span><b>'+l.points+' XP</b></div>'+
   '<div class="ta65-row" style="margin:9px 0"><div class="ta65-bar"><div class="ta65-fill" style="width:'+l.pct+'%"></div></div><span class="ta65-muted">'+(l.max?'Livello massimo':l.remain+' XP al prossimo')+'</span></div>'+
   '<div class="ta65-row" style="justify-content:space-between;margin-top:12px"><b>🎯 Obiettivo del mese</b><b>'+Math.round(pct)+'%</b></div>'+
   '<div class="ta65-bar" style="margin:6px 0"><div class="ta65-fill" style="width:'+pct+'%"></div></div>'+
   '<p class="ta65-muted">'+(p.goal?money(p.t.money)+' di '+money(p.goal)+' · '+p.completed+' turni e '+p.t.hours+' ore':'Imposta il tuo obiettivo nella sezione Statistiche per seguire i progressi.')+'</p>'+
   '<div class="ta65-row" style="justify-content:space-between;margin-top:12px"><b>🏆 Medaglie</b><span class="ta65-pill">'+unlocked+'/'+badges.length+' sbloccate</span></div>'+
   '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:8px">'+badges.map(b=>'<div class="ta65-badge '+(b.done?'':'locked')+'"><span style="font-size:20px">'+b.icon+'</span><span><b>'+esc(b.name)+'</b><br><span class="ta65-muted">'+esc(b.desc)+'</span></span></div>').join('')+'</div>';
 }
 function renderSalaryHistory(){
  const host=$('ta65-salary-history');if(!host)return;
  const series=monthSeries(),max=Math.max(1,...series.map(x=>x.money)),slips=getPayslips();
  host.innerHTML='<p class="ta65-muted">Confronto tra stima dei turni registrati e netto effettivo delle buste paga salvate (quando disponibile).</p>'+
   series.map(x=>{const slip=slips.find(s=>s.month===x.m),lab=new Date(Number(x.m.slice(0,4)),Number(x.m.slice(5,7))-1,1).toLocaleDateString('it-IT',{month:'short'});return '<div class="ta65-chartrow"><b>'+lab+'</b><div class="ta65-chartbar"><span style="width:'+(x.money/max*100)+'%"></span></div><span style="text-align:right">'+money(x.money)+'</span></div>'}).join('')+
   '<div style="border-top:1px solid #e2e8f0;margin-top:10px;padding-top:8px"><b style="font-size:12px">Netto buste paga</b>'+
   (slips.length?slips.slice().sort((a,b)=>b.month.localeCompare(a.month)).slice(0,6).map(s=>'<div class="ta65-row" style="justify-content:space-between;font-size:11px;margin-top:6px"><span>'+esc(s.month)+'</span><b>'+(s.net==null?'Non indicato':money(s.net))+'</b></div>').join(''):'<p class="ta65-muted">Nessuna busta paga salvata: caricane una per confrontare i dati.</p>')+'</div>';
 }
 function renderReminders(){
  const host=$('ta65-reminders');if(!host)return;
  const plans=getPlans().filter(p=>p.date).sort((a,b)=>a.date.localeCompare(b.date));
  const now=dayKey(today()),upcoming=plans.filter(p=>p.date>=now).slice(0,4);
  const missing=plans.filter(p=>p.date<now&&!shifts().some(s=>s.date===p.date&&s.type===p.type));
  host.innerHTML=(upcoming.length?upcoming.map(p=>'<div class="ta65-row" style="justify-content:space-between;border-bottom:1px solid #e2e8f0;padding:7px 0;font-size:12px"><span>📅 '+esc(dateLabel(p.date))+' · '+esc(p.type)+(p.note?' · '+esc(p.note):'')+'</span><span class="ta65-pill">In programma</span></div>').join(''):'<p class="ta65-muted">Nessun turno futuro pianificato. Puoi aggiungerlo in Altro → Pianificazione e promemoria.</p>')+
   (missing.length?'<p style="font-size:11px;color:#b45309;margin-top:8px">⚠️ '+missing.length+' turno/i pianificato/i passato/i non risultano ancora registrati.</p>':'')+
   '<div class="ta65-actions" style="margin-top:9px"><button class="ta65-btn" id="ta65-check-reminders">🔔 Controlla promemoria</button><button class="ta65-btn" id="ta65-open-plans">Gestisci turni</button></div>';
  $('ta65-check-reminders').onclick=()=>checkReminders(true);
  $('ta65-open-plans').onclick=()=>{if(typeof window.switchTab==='function')window.switchTab('settings');const el=$('plannedList');if(el)el.scrollIntoView({behavior:'smooth'});};
 }
 function checkReminders(manual){
  const plans=getPlans(),tomorrow=new Date(today());tomorrow.setDate(tomorrow.getDate()+1);const key=dayKey(tomorrow);
  const due=plans.filter(p=>p.date===key);
  const stale=plans.filter(p=>p.date<dayKey(today())&&!shifts().some(s=>s.date===p.date&&s.type===p.type));
  if('Notification'in window&&Notification.permission==='granted'&&due.length){
   due.forEach(p=>new Notification('TurniApp Pro · Promemoria turno',{body:p.type+(p.note?' · '+p.note:'')}));
   if(manual)alert('Promemoria inviato per '+due.length+' turno/i di domani.');
  }else if(manual){
   const msg=due.length?'Hai '+due.length+' turno/i pianificato/i per domani.':'Nessun turno pianificato per domani.';
   alert(msg+(stale.length?'\n\nAttenzione: '+stale.length+' turno/i passato/i non ancora registrato/i.':'')+ ((!('Notification'in window)||Notification.permission!=='granted')?'\n\nPer ricevere notifiche, abilita il permesso nella sezione Altro.':''));
  }
 }
 function mascot(message,type){
  if(window.TurniAssistant&&typeof window.TurniAssistant.react==='function'){
   window.TurniAssistant.react(type||'goal');
   const b=$('ta-message');if(b)b.textContent=message;
  }
 }
 function inject(){
  const stats=$('view-stats'),home=$('view-home');
  if(stats&&!$('ta65-progress')){const p=card('ta65-progress','🏆 I tuoi progressi e traguardi','');const salary=card('ta65-salary-history','💶 Storico guadagni e stipendi','');const target=$('payComparison');if(target){target.insertAdjacentElement('afterend',p);p.insertAdjacentElement('afterend',salary);}else stats.append(p,salary);}
  if(home&&!$('ta65-reminders')){const r=card('ta65-reminders','📅 Promemoria e prossimi turni','');const progress=card('ta65-home-progress','⭐ Il tuo livello','<div id="ta65-home-level"></div>');const anchor=home.querySelector('#aiChatBox')?.parentElement||home.lastElementChild;anchor.insertAdjacentElement('afterend',r);r.insertAdjacentElement('afterend',progress);}
  renderAll();
 }
 function renderAll(){
  renderProgress();renderSalaryHistory();renderReminders();
  const l=calcLevel(),el=$('ta65-home-level');if(el)el.innerHTML='<div class="ta65-row" style="justify-content:space-between"><b>'+esc(l.name)+'</b><span class="ta65-pill">'+l.points+' XP</span></div><div class="ta65-bar" style="margin:8px 0"><div class="ta65-fill" style="width:'+l.pct+'%"></div></div><p class="ta65-muted">'+(l.max?'Hai raggiunto il livello massimo!':l.remain+' XP al prossimo livello')+'</p>';
 }
 function bindEvents(){
  const originalSave=window.savePayslip;
  if(typeof originalSave==='function'&&!originalSave.__ta65){const f=function(){const before=getPayslips().length;const r=originalSave.apply(this,arguments);setTimeout(()=>{renderAll();if(getPayslips().length>=before)mascot('Busta paga salvata! Hai guadagnato punti esperienza.','goal');},80);return r;};f.__ta65=true;window.savePayslip=f;}
  const originalPlan=window.savePlannedShift;
  if(typeof originalPlan==='function'&&!originalPlan.__ta65){const f=function(){const r=originalPlan.apply(this,arguments);setTimeout(()=>{renderAll();mascot('Turno aggiunto al programma. Te lo ricorderò quando apri l’app!','hello');},50);return r;};f.__ta65=true;window.savePlannedShift=f;}
  const originalGoal=window.saveGoal;
  if(typeof originalGoal==='function'&&!originalGoal.__ta65){const f=function(){const r=originalGoal.apply(this,arguments);setTimeout(()=>{renderAll();const p=progressData();if(p.goal&&p.t.money>=p.goal)mascot('Obiettivo mensile raggiunto! Grandissimo!','goal');},50);return r;};f.__ta65=true;window.saveGoal=f;}
  const originalRender=window.renderApp;
  if(typeof originalRender==='function'&&!originalRender.__ta65){const f=function(){const r=originalRender.apply(this,arguments);renderAll();return r;};f.__ta65=true;window.renderApp=f;}
  const originalStats=window.renderStats;
  if(typeof originalStats==='function'&&!originalStats.__ta65){const f=function(){const r=originalStats.apply(this,arguments);renderAll();return r;};f.__ta65=true;window.renderStats=f;}
 }
 function init(){inject();bindEvents();renderAll();if('Notification'in window&&Notification.permission==='granted')checkReminders(false);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderAll();});
 window.TurniApp65={refresh:renderAll,checkReminders,level:calcLevel};
})();