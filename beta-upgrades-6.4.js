/* TurniApp Pro 6.4 beta enhancements — additive layer, keeps 6.3 core intact */
(function(){
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => dateKey(new Date());
  const parseDate = s => new Date(s+'T12:00:00');
  const dateKey = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const getShifts = () => { try { return Array.isArray(shifts) ? shifts : []; } catch(e) { return []; } };
  const fmtMoney = n => '€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
  const getMonth = () => $('filterMonthHome')?.value || today().slice(0,7);
  const getRateSafe = type => typeof window.getRate==='function' ? Number(window.getRate(type)) : 0;
  function mascotSay(message,type){if(window.TurniAssistant){window.TurniAssistant.react(type||'hello');const bubble=$('ta-message');if(bubble)bubble.textContent=message;}}

  const style = document.createElement('style');
  style.textContent = `
    :root{--ta-accent:#4f46e5}
    body.ta-dark{background:#0f172a!important;color:#e2e8f0!important}
    body.ta-dark .bg-white{background:#1e293b!important;color:#e2e8f0!important;border-color:#334155!important}
    body.ta-dark .bg-slate-50,body.ta-dark .bg-slate-100{background:#263449!important;color:#e2e8f0!important;border-color:#334155!important}
    body.ta-dark .text-slate-800,body.ta-dark .text-slate-700,body.ta-dark .text-slate-600{color:#e2e8f0!important}
    body.ta-dark .text-slate-500,body.ta-dark .text-slate-400{color:#aab8ca!important}
    body.ta-dark input,body.ta-dark select,body.ta-dark textarea{background:#0f172a!important;color:#f8fafc!important;border-color:#475569!important}
    body.ta-dark nav{background:#1e293b!important;border-color:#334155!important}
    body.ta-dark .border-slate-100,body.ta-dark .border-slate-200{border-color:#334155!important}
    .ta-accent-button{background:var(--ta-accent)!important;color:white!important}
    .ta-beta-card{background:white;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-top:12px;color:#1e293b}
    .ta-beta-card h3{font-weight:700;font-size:14px;margin-bottom:8px}
    .ta-beta-card p,.ta-beta-card label{font-size:12px}
    .ta-beta-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
    .ta-beta-btn{border:0;border-radius:9px;padding:9px 11px;font-size:12px;font-weight:650;background:#eef2ff;color:#3730a3}
    .ta-beta-input{border:1px solid #cbd5e1;border-radius:8px;padding:8px;font-size:13px;min-width:0}
    .ta-beta-muted{font-size:10px;color:#64748b;margin-top:7px;line-height:1.4}
    .ta-beta-result{padding:9px;border-radius:9px;background:#f1f5f9;font-size:12px;margin-top:8px}
    #calendarGrid{gap:5px!important}
    #calendarGrid>div{min-height:48px;border-radius:10px!important;padding:5px 2px!important;transition:transform .12s ease,box-shadow .12s ease}
    #calendarGrid>div:active{transform:scale(.97)}
    #calendarGrid button{min-height:42px;border-radius:10px!important}
    @media(max-width:380px){#calendarGrid{gap:3px!important}#calendarGrid>div{min-height:42px;padding:3px 1px!important}#calendarGrid .text-xs{font-size:10px!important}}
    @media print{.ta-beta-card,#turni-assistant,#ta-show,nav,button{display:none!important}}

    body.ta-dark .ta-beta-card{background:#1e293b;color:#e2e8f0;border-color:#334155}
    body.ta-dark .ta-beta-btn{background:#334155;color:#e2e8f0}
    body.ta-dark .ta-beta-result{background:#0f172a;color:#e2e8f0}
  `;
  document.head.appendChild(style);

  function card(id,title,body){const el=document.createElement('section');el.className='ta-beta-card';el.id=id;el.innerHTML='<h3>'+title+'</h3>'+body;return el;}
  function addSettings(){
    const view=$('view-settings'); if(!view||$('ta-beta-settings'))return;
    const c=card('ta-beta-settings','✨ Personalizzazione 6.4',
      '<div class="ta-beta-row"><label>Modalità <select id="ta-theme" class="ta-beta-input"><option value="light">Chiara</option><option value="dark">Scura</option></select></label><label>Colore <input id="ta-accent" type="color" value="#4f46e5" class="ta-beta-input"></label><button id="ta-theme-save" class="ta-beta-btn">Applica</button></div><p class="ta-beta-muted">Tema e colore vengono salvati su questo dispositivo. Le scorciatoie rapide sono disponibili dalla Home; i widget Android/iOS nativi non sono inclusi in questa prova.</p>');
    const backup=card('ta-beta-backup','🛡️ Backup automatico protetto',
      '<p>Creo una copia locale dei dati prima dei salvataggi principali e conservo le ultime 5 versioni sul dispositivo.</p><div class="ta-beta-row" style="margin-top:8px"><button id="ta-backup-now" class="ta-beta-btn">Crea backup adesso</button><button id="ta-backup-restore" class="ta-beta-btn">Ripristina ultima copia</button></div><p id="ta-backup-status" class="ta-beta-muted">Le copie restano in questo browser: esporta anche il JSON e conservalo altrove per proteggerti in caso di perdita o cambio telefono.</p>');
    view.append(c,backup);
    $('ta-theme').value=localStorage.getItem('ta-theme')||'light';
    $('ta-accent').value=localStorage.getItem('ta-accent')||'#4f46e5';
    applyTheme();
    $('ta-theme-save').onclick=()=>{localStorage.setItem('ta-theme',$('ta-theme').value);localStorage.setItem('ta-accent',$('ta-accent').value);applyTheme();};
    $('ta-backup-now').onclick=()=>{saveSnapshot();$('ta-backup-status').textContent='Backup locale creato: '+new Date().toLocaleString('it-IT');mascotSay('Backup creato! I tuoi turni sono al sicuro su questo dispositivo.','goal');};
    $('ta-backup-restore').onclick=restoreSnapshot;
  }
  function applyTheme(){
    document.body.classList.toggle('ta-dark',(localStorage.getItem('ta-theme')||'light')==='dark');
    document.documentElement.style.setProperty('--ta-accent',localStorage.getItem('ta-accent')||'#4f46e5');
  }
  function captureStorage(){const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!k.startsWith('ta-beta-snapshots'))data[k]=localStorage.getItem(k);}return data;}
  function saveSnapshot(){
    try{const arr=JSON.parse(localStorage.getItem('ta-beta-snapshots')||'[]');arr.unshift({created:new Date().toISOString(),data:captureStorage()});localStorage.setItem('ta-beta-snapshots',JSON.stringify(arr.slice(0,5)));return true;}catch(e){return false;}
  }
  function restoreSnapshot(){
    let arr=[];try{arr=JSON.parse(localStorage.getItem('ta-beta-snapshots')||'[]');}catch(e){}
    if(!arr.length){alert('Non è ancora presente un backup locale.');return;}
    if(!confirm('Ripristinare la copia del '+new Date(arr[0].created).toLocaleString('it-IT')+'? I dati attuali verranno sostituiti.'))return;mascotSay('Sto ripristinando i tuoi dati. Un attimo!','warning');
    try{Object.keys(arr[0].data).forEach(k=>localStorage.setItem(k,arr[0].data[k]));location.reload();}catch(e){alert('Ripristino non riuscito: memoria disponibile insufficiente.');}
  }

  function addSalaryTools(){
    const target=$('payComparison');if(!target||$('ta-beta-salary'))return;
    const c=card('ta-beta-salary','📈 Previsione stipendio e controllo cedolino',
      '<p>Stima basata sulla media giornaliera registrata nel mese corrente, non su una previsione contrattuale.</p><div id="ta-salary-forecast" class="ta-beta-result">Calcolo in corso…</div><hr style="margin:10px 0;border-color:#e2e8f0"><p style="font-weight:650">Controllo aritmetico dei dati letti dal cedolino</p><button id="ta-slip-check" class="ta-beta-btn" style="margin-top:7px">Controlla importi e ore riconosciuti</button><div id="ta-slip-check-result" class="ta-beta-result">Prima verifica i campi compilati dall’OCR: il controllo non sostituisce la lettura del cedolino originale.</div>');
    target.insertAdjacentElement('afterend',c);
    $('ta-slip-check').onclick=checkPayslip;
    updateForecast();
  }
  function updateForecast(){
    const el=$('ta-salary-forecast');if(!el)return;
    const month=getMonth(),list=getShifts().filter(s=>s.date&&s.date.startsWith(month)),earned=list.reduce((a,s)=>a+Number(s.hours||0)*getRateSafe(s.type),0),hours=list.reduce((a,s)=>a+Number(s.hours||0),0);
    const [y,m]=month.split('-').map(Number),days=new Date(y,m,0).getDate(),elapsed=Math.min(days,month===today().slice(0,7)?parseDate(today()).getDate():days);
    const forecast=elapsed?earned/elapsed*days:0;
    el.innerHTML='<b>Registrato:</b> '+fmtMoney(earned)+' · '+hours.toLocaleString('it-IT')+' ore<br><b>Proiezione a fine mese:</b> '+fmtMoney(forecast)+'<br><span style="color:#64748b">Calcolo lineare sui giorni trascorsi; può variare in base ai turni futuri e alle tariffe.</span>';
  }
  function checkPayslip(){
    const val=id=>$(id)&&$(id).value!==''?Number($(id).value):null;
    const gross=val('psGross'),deduct=val('psDeduct'),net=val('psNet'),ordinary=val('psOrdinary'),night=val('psNight'),premium=val('psPremium'),notes=[];
    if(gross!=null&&deduct!=null&&net!=null){const delta=gross-deduct-net;notes.push('Competenze − trattenute − netto: '+fmtMoney(delta)+(Math.abs(delta)<=0.03?' (coerente)':' (differenza da verificare)'));}
    if(ordinary!=null&&night!=null){
      const slipHours=ordinary+night;
      notes.push('Ore indicate nel cedolino: '+slipHours.toLocaleString('it-IT')+' h (ordinarie + notturne).');
      const month=$('psMonth')?.value;
      if(month){
        const registered=getShifts().filter(s=>s.date&&s.date.startsWith(month)).reduce((a,s)=>a+Number(s.hours||0),0);
        const delta=slipHours-registered;
        notes.push('Ore registrate in TurniApp per '+month+': '+registered.toLocaleString('it-IT')+' h. Differenza cedolino − app: '+delta.toLocaleString('it-IT')+' h'+(Math.abs(delta)<=0.05?' (coincidono)':' (da verificare sul cedolino e sui turni).'));
      }
    }
    if(premium!=null)notes.push('Maggiorazioni lette: '+fmtMoney(premium)+' (verifica la voce sul documento originale).');
    if(!notes.length)notes.push('Compila almeno netto, competenze e trattenute oppure le ore per eseguire il controllo.');
    $('ta-slip-check-result').textContent=notes.join(' ');
  }

  function addHomeShortcuts(){
    const home=$('view-home');if(!home||$('ta-beta-shortcuts'))return;
    const c=card('ta-beta-shortcuts','⚡ Azioni rapide',
      '<div class="ta-beta-row"><button class="ta-beta-btn" id="ta-quick-add">＋ Registra un turno</button><button class="ta-beta-btn" id="ta-quick-stats">📊 Apri statistiche</button><button class="ta-beta-btn" id="ta-quick-backup">💾 Backup</button></div>');
    const first=home.querySelector('header');first.insertAdjacentElement('afterend',c);
    $('ta-quick-add').onclick=()=>{if(typeof window.switchTab==='function')window.switchTab('calendar');$('shiftDate').value=today();$('shiftForm').scrollIntoView({behavior:'smooth'});};
    $('ta-quick-stats').onclick=()=>window.switchTab('stats');
    $('ta-quick-backup').onclick=()=>{saveSnapshot();alert('Copia locale creata. Per sicurezza usa anche “Salva Backup” nelle impostazioni.');};
  }

  function init(){
    addSettings();addSalaryTools();addHomeShortcuts();applyTheme();
    const original=window.saveAndRender;
    if(typeof original==='function'&&!original.__taBetaWrapped){const wrapped=function(){saveSnapshot();const result=original.apply(this,arguments);updateForecast();return result;};wrapped.__taBetaWrapped=true;window.saveAndRender=wrapped;}
    if(typeof window.readPayslip==='function'&&!window.readPayslip.__taBetaWrapped){const originalRead=window.readPayslip;const wrappedRead=function(){const r=originalRead.apply(this,arguments);setTimeout(()=>{const s=$('payslipStatus');if(s)s.textContent+=' · Beta 6.4: controlla i campi riconosciuti con il pulsante “Controlla importi e ore”.';},800);return r;};wrappedRead.__taBetaWrapped=true;window.readPayslip=wrappedRead;}
    updateForecast();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateForecast();});
})();