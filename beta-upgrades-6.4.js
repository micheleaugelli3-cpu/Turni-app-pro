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
    body.ta-dark .ta-beta-card{background:#1e293b;color:#e2e8f0;border-color:#334155}
    body.ta-dark .ta-beta-btn{background:#334155;color:#e2e8f0}
    body.ta-dark .ta-beta-result{background:#0f172a;color:#e2e8f0}
    body.ta-railway-dark{background:radial-gradient(circle at 85% -5%,#f9731638,transparent 34%),linear-gradient(180deg,#050f1f,#0b1f3a 55%,#071426)!important;color:#e2e8f0!important}
    body.ta-railway-dark .bg-white,body.ta-railway-dark .ta-beta-card{background:#10243f!important;color:#e2e8f0!important;border-color:#24466e!important;box-shadow:0 12px 28px #00000038!important}
    body.ta-railway-dark .bg-slate-50,body.ta-railway-dark .bg-slate-100{background:#162f52!important;color:#e2e8f0!important;border-color:#24466e!important}
    body.ta-railway-dark .text-slate-800,body.ta-railway-dark .text-slate-700,body.ta-railway-dark .text-slate-600{color:#e2e8f0!important}
    body.ta-railway-dark .text-slate-500,body.ta-railway-dark .text-slate-400,body.ta-railway-dark .ta-beta-muted{color:#a8bdd6!important}
    body.ta-railway-dark input,body.ta-railway-dark select,body.ta-railway-dark textarea{background:#08182f!important;color:#f8fafc!important;border-color:#31567f!important}
    body.ta-railway-dark nav{background:rgba(5,15,31,.97)!important;border-top:3px solid #f97316!important}
    body.ta-railway-dark .ta-beta-btn{background:#f97316;color:#fff}
    body.ta-railway-dark .ta-beta-result{background:#08182f;color:#e2e8f0}
    .ta-backup-warning{border:1px solid #fdba74!important;background:#fff7ed!important;color:#7c2d12!important}
    body.ta-railway-dark .ta-backup-warning{background:#431407!important;color:#ffedd5!important;border-color:#9a3412!important}
  `;
  document.head.appendChild(style);

  function card(id,title,body){const el=document.createElement('section');el.className='ta-beta-card';el.id=id;el.innerHTML='<h3>'+title+'</h3>'+body;return el;}
  function addSettings(){
    const view=$('view-settings'); if(!view||$('ta-beta-settings'))return;
    const c=card('ta-beta-settings','✨ Personalizzazione 6.4',
      '<div class="ta-beta-row"><label>Modalità <select id="ta-theme" class="ta-beta-input"><option value="light">Chiara</option><option value="dark">Scura</option><option value="railway-dark">Ferroviario scuro</option></select></label><label>Colore <input id="ta-accent" type="color" value="#4f46e5" class="ta-beta-input"></label><button id="ta-theme-save" class="ta-beta-btn">Applica</button></div><p class="ta-beta-muted">Tema e colore vengono salvati su questo dispositivo. Le scorciatoie rapide sono disponibili dalla Home; i widget Android/iOS nativi non sono inclusi in questa prova.</p>');
    const backup=card('ta-beta-backup','🛡️ Backup automatico protetto',
      '<p>Creo una copia locale automatica al giorno e conservo le ultime 7 versioni sul dispositivo.</p><p id="ta-backup-badge" class="ta-beta-result">Controllo backup…</p><div class="ta-beta-row" style="margin-top:8px"><button id="ta-backup-now" class="ta-beta-btn">Crea backup adesso</button><select id="ta-backup-select" class="ta-beta-input" aria-label="Copia da ripristinare"></select><button id="ta-backup-restore" class="ta-beta-btn">Ripristina copia</button></div><p id="ta-backup-status" class="ta-beta-muted">Le copie restano in questo browser: esporta anche il JSON e conservalo altrove per proteggerti in caso di perdita o cambio telefono.</p>');
    view.append(c,backup);
    $('ta-theme').value=localStorage.getItem('ta-theme')||'light';
    $('ta-accent').value=localStorage.getItem('ta-accent')||'#4f46e5';
    applyTheme();
    $('ta-theme-save').onclick=()=>{localStorage.setItem('ta-theme',$('ta-theme').value);localStorage.setItem('ta-accent',$('ta-accent').value);applyTheme();};
    $('ta-backup-now').onclick=()=>{saveSnapshot(true);refreshBackupUI();$('ta-backup-status').textContent='Backup locale creato: '+new Date().toLocaleString('it-IT');mascotSay('Backup creato! I tuoi turni sono al sicuro su questo dispositivo.','goal');};
    $('ta-backup-restore').onclick=restoreSnapshot;refreshBackupUI();
  }
  function applyTheme(){
    const theme=localStorage.getItem('ta-theme')||'light';
    document.body.classList.toggle('ta-dark',theme==='dark');
    document.body.classList.toggle('ta-railway-dark',theme==='railway-dark');
    document.documentElement.style.setProperty('--ta-accent',theme==='railway-dark'?'#f97316':(localStorage.getItem('ta-accent')||'#4f46e5'));
  }
  function captureStorage(){const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!k.startsWith('ta-beta-snapshots'))data[k]=localStorage.getItem(k);}return data;}
  function getSnapshots(){try{const arr=JSON.parse(localStorage.getItem('ta-beta-snapshots')||'[]');return Array.isArray(arr)?arr:[];}catch(e){return[];}}
  function saveSnapshot(force){
    try{
      const arr=getSnapshots();
      if(!force&&arr.length&&String(arr[0].created||'').slice(0,10)===today())return true;
      arr.unshift({created:new Date().toISOString(),data:captureStorage()});
      localStorage.setItem('ta-beta-snapshots',JSON.stringify(arr.slice(0,7)));
      refreshBackupUI();return true;
    }catch(e){return false;}
  }
  function backupAgeDays(){
    const last=localStorage.getItem('ta-last-export');
    if(!last)return null;
    const days=Math.floor((Date.now()-new Date(last).getTime())/86400000);
    return Number.isFinite(days)?Math.max(0,days):null;
  }
  function refreshBackupUI(){
    const arr=getSnapshots(),age=backupAgeDays(),badge=$('ta-backup-badge'),select=$('ta-backup-select');
    if(badge){
      const localText=arr.length?'Ultima copia locale: '+new Date(arr[0].created).toLocaleString('it-IT')+' · '+arr.length+' copie conservate.':'Nessuna copia locale ancora creata.';
      const exportText=age===null?'Backup JSON mai esportato da questa versione.':age===0?'Backup JSON esportato oggi.':'Ultimo backup JSON: '+age+(age===1?' giorno fa.':' giorni fa.');
      badge.textContent=localText+' '+exportText+((age===null||age>30)?' ⚠️ Esporta un backup JSON per proteggere i dati fuori dal telefono.':'');
    }
    if(select){
      select.innerHTML=arr.length?arr.map((x,i)=>'<option value="'+i+'">'+esc(new Date(x.created).toLocaleString('it-IT'))+'</option>').join(''):'<option value="">Nessuna copia</option>';
    }
    const warning=$('ta-backup-warning');
    if(warning)warning.style.display=(age===null||age>30)?'block':'none';
  }
  function restoreSnapshot(){
    const arr=getSnapshots();
    if(!arr.length){alert('Non è ancora presente un backup locale.');return;}
    const index=Math.max(0,Math.min(arr.length-1,Number($('ta-backup-select')?.value||0)));
    const chosen=arr[index];
    if(!confirm('Ripristinare la copia del '+new Date(chosen.created).toLocaleString('it-IT')+'? I dati attuali verranno sostituiti.'))return;mascotSay('Sto ripristinando i tuoi dati. Un attimo!','warning');
    try{Object.keys(chosen.data).forEach(k=>localStorage.setItem(k,chosen.data[k]));location.reload();}catch(e){alert('Ripristino non riuscito: memoria disponibile insufficiente.');}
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
    if(ordinary!=null&&night!=null)notes.push('Ore indicate: '+(ordinary+night).toLocaleString('it-IT')+' h (ordinarie + notturne).');
    if(premium!=null)notes.push('Maggiorazioni lette: '+fmtMoney(premium)+'.');
    if(!notes.length)notes.push('Compila almeno netto, competenze e trattenute oppure le ore per eseguire il controllo.');
    $('ta-slip-check-result').textContent=notes.join(' ');
  }

  function addHomeShortcuts(){
    const home=$('view-home');if(!home||$('ta-beta-shortcuts'))return;
    const c=card('ta-beta-shortcuts','⚡ Azioni rapide',
      '<div class="ta-beta-row"><button class="ta-beta-btn" id="ta-quick-add">＋ Registra un turno</button><button class="ta-beta-btn" id="ta-quick-stats">📊 Apri statistiche</button><button class="ta-beta-btn" id="ta-quick-backup">💾 Backup</button></div>');
    const first=home.querySelector('header');first.insertAdjacentElement('afterend',c);
    const warning=card('ta-backup-warning','⚠️ Backup da aggiornare','<p>Non risulta un backup JSON recente. Esportalo e conservalo fuori dal telefono per non perdere turni e buste paga.</p><div class="ta-beta-row" style="margin-top:8px"><button id="ta-warning-export" class="ta-beta-btn">Esporta backup JSON</button></div>');
    warning.classList.add('ta-backup-warning');c.insertAdjacentElement('afterend',warning);
    $('ta-warning-export').onclick=()=>{if(typeof window.exportJSON==='function')window.exportJSON();};
    $('ta-quick-add').onclick=()=>{if(typeof window.switchTab==='function')window.switchTab('calendar');$('shiftDate').value=today();$('shiftForm').scrollIntoView({behavior:'smooth'});};
    $('ta-quick-stats').onclick=()=>window.switchTab('stats');
    $('ta-quick-backup').onclick=()=>{saveSnapshot(true);refreshBackupUI();alert('Copia locale creata. Per sicurezza usa anche “Salva Backup” nelle impostazioni.');};
  }

  function init(){
    addSettings();addSalaryTools();addHomeShortcuts();applyTheme();
    saveSnapshot(false);refreshBackupUI();
    if(typeof window.exportJSON==='function'&&!window.exportJSON.__taBackupWrapped){
      const originalExport=window.exportJSON;
      const wrappedExport=function(){const result=originalExport.apply(this,arguments);localStorage.setItem('ta-last-export',new Date().toISOString());refreshBackupUI();return result;};
      wrappedExport.__taBackupWrapped=true;window.exportJSON=wrappedExport;
    }
    const original=window.saveAndRender;
    if(typeof original==='function'&&!original.__taBetaWrapped){const wrapped=function(){saveSnapshot();const result=original.apply(this,arguments);updateForecast();return result;};wrapped.__taBetaWrapped=true;window.saveAndRender=wrapped;}
    if(typeof window.readPayslip==='function'&&!window.readPayslip.__taBetaWrapped){const originalRead=window.readPayslip;const wrappedRead=function(){const r=originalRead.apply(this,arguments);setTimeout(()=>{const s=$('payslipStatus');if(s)s.textContent+=' · Beta 6.4: controlla i campi riconosciuti con il pulsante “Controlla importi e ore”.';},800);return r;};wrappedRead.__taBetaWrapped=true;window.readPayslip=wrappedRead;}
    updateForecast();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateForecast();});
})();