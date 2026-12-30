/* TurniApp Pro — Versione di prova completa.
   Livello additivo: non modifica calendario né comandi vocali di Tino. */
(function(){
'use strict';
const Pure={
  dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');},
  parseDate(s){return new Date(String(s)+'T12:00:00');},
  easter(year){const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;return new Date(year,month-1,day);},
  isHoliday(key){const d=Pure.parseDate(key),md=key.slice(5);const fixed=['01-01','01-06','04-25','05-01','06-02','08-15','11-01','12-08','12-25','12-26'];if(fixed.includes(md))return true;const e=Pure.easter(d.getFullYear());e.setDate(e.getDate()+1);return Pure.dateKey(e)===key;},
  premium(shift,rate,cfg){
    const hours=Number(shift.hours||0),base=hours*rate,d=Pure.parseDate(shift.date);let extra=0;const parts=[];
    const add=(label,amount)=>{if(amount>0.004){extra+=amount;parts.push(label+' € '+amount.toFixed(2).replace('.',','));}};
    add('Straordinario',Math.max(0,hours-Number(cfg.threshold||8))*rate*Number(cfg.overtime||0)/100);
    if(d.getDay()===0)add('Domenica',hours*rate*Number(cfg.sunday||0)/100);
    if(Pure.isHoliday(shift.date))add('Festivo',hours*rate*Number(cfg.holiday||0)/100);
    if(shift.type==='Notte')add('Notte extra',hours*rate*Number(cfg.night||0)/100);
    if(shift.type==='Pioggia')add('Pioggia extra',hours*rate*Number(cfg.rain||0)/100);
    return {base,extra,total:base+extra,parts};
  },
  validateBackup(obj){
    if(!obj||typeof obj!=='object'||Array.isArray(obj))return {ok:false,error:'Il file non contiene un oggetto backup valido.'};
    const shifts=obj.shifts||obj.data?.shifts;
    if(shifts!==undefined&&!Array.isArray(shifts)&&typeof shifts!=='string')return {ok:false,error:'Elenco turni non valido.'};
    let count=0;
    try{const arr=typeof shifts==='string'?JSON.parse(shifts):shifts;count=Array.isArray(arr)?arr.length:0;}catch(e){return {ok:false,error:'Turni nel backup non leggibili.'};}
    return {ok:true,shifts:count,keys:Object.keys(obj).length};
  },
  icsDate(key){return String(key).replaceAll('-','');}
};
if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}
if(typeof document==='undefined')return;

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>Pure.dateKey(new Date());
const monthNow=()=>today().slice(0,7);
const selectedMonth=()=>$('filterMonthHome')?.value||monthNow();
const getShifts=()=>{try{return Array.isArray(shifts)?shifts:[];}catch(e){return[];}};
const rate=t=>typeof window.getRate==='function'?Number(window.getRate(t)||0):0;
const load=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??f;}catch(e){return f;}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const planned=()=>load('plannedShifts',[]);
const payslips=()=>load('savedPayslips',[]);
const cfg=()=>Object.assign({threshold:8,overtime:25,sunday:0,holiday:0,night:0,rain:0},load('ta-premium-config',{}));
const monthShifts=m=>getShifts().filter(s=>s.date&&s.date.startsWith(m));
const monthCalc=m=>monthShifts(m).reduce((a,s)=>{const p=Pure.premium(s,rate(s.type),cfg());a.hours+=Number(s.hours||0);a.base+=p.base;a.extra+=p.extra;a.total+=p.total;a.count++;return a;},{hours:0,base:0,extra:0,total:0,count:0});
function say(msg,type){const b=$('ta-message');if(b)b.textContent=msg;if(window.TurniAssistant?.react)window.TurniAssistant.react(type||'hello');}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:type||'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
function capture(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!k.startsWith('ta-beta-snapshots')&&k!=='ta-undo')d[k]=localStorage.getItem(k);}return d;}
function setUndo(label){try{save('ta-undo',{label,created:new Date().toISOString(),data:capture()});}catch(e){}refreshUndo();}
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
.pt-photo{width:92px;height:92px;object-fit:cover;border-radius:12px;border:1px solid #cbd5e1}
body.ta-railway-dark .pt-card,body.ta-dark .pt-card{background:#10243f;color:#e2e8f0;border-color:#24466e}body.ta-railway-dark .pt-result,body.ta-dark .pt-result{background:#08182f;color:#e2e8f0}
body.ta-railway-dark .pt-input,body.ta-dark .pt-input{background:#08182f;color:#f8fafc;border-color:#31567f}body.ta-railway-dark .pt-item,body.ta-dark .pt-item{border-color:#24466e}
body.pt-field button,body.pt-field input,body.pt-field select,body.pt-field textarea{min-height:52px!important;font-size:16px!important}body.pt-field .pt-card,body.pt-field .bg-white{border-width:2px!important}
body.pt-large-text{font-size:18px}body.pt-large-text p,body.pt-large-text label,body.pt-large-text button{font-size:15px!important}
.pt-modal{position:fixed;inset:0;background:#020617b8;z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px}.pt-modal-box{background:#fff;color:#0f172a;border-radius:18px;padding:20px;max-width:520px;width:100%;max-height:85vh;overflow:auto}
.pt-rain{position:fixed;inset:0;pointer-events:none;z-index:9990;background:repeating-linear-gradient(105deg,transparent 0 18px,#7dd3fc55 19px 20px,transparent 21px 38px);animation:ptRain .45s linear infinite}@keyframes ptRain{to{background-position:-40px 80px}}
.pt-accordion{border:1px solid #dbeafe;border-radius:13px;padding:0 12px;margin:9px 0;background:#f8fbff}.pt-accordion summary{cursor:pointer;font-weight:800;font-size:13px;padding:13px 2px;list-style:none}.pt-accordion summary:after{content:'›';float:right;font-size:20px;color:#f97316}.pt-accordion[open] summary:after{transform:rotate(90deg)}.pt-accordion>div{padding-bottom:12px}body.ta-railway-dark .pt-accordion,body.ta-dark .pt-accordion{background:#0d213d;border-color:#24466e}.pt-menu{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:10px 0}.pt-menu button{text-align:left;padding:12px}.pt-particle{position:fixed;z-index:9995;pointer-events:none;font-size:22px;animation:ptFloat 1.15s ease-out forwards}@keyframes ptFloat{to{transform:translate(var(--dx),-92px) rotate(var(--rot)) scale(1.25);opacity:0}}.pt-zzz{position:fixed;z-index:9995;pointer-events:none;font-weight:900;color:#818cf8;animation:ptFloat 2.2s ease-out forwards}
.pt-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;user-select:none}
.pt-head{clip-path:inset(0 10% 50% 10% round 48%);transform-origin:50% 42%;animation:ptHead 3.2s ease-in-out infinite alternate}
.pt-arm-l{clip-path:polygon(0 40%,39% 40%,34% 80%,0 84%);transform-origin:34% 46%;animation:ptArmL 1.7s ease-in-out infinite alternate}
.pt-arm-r{clip-path:polygon(61% 40%,100% 40%,100% 84%,66% 80%);transform-origin:66% 46%;animation:ptArmR 1.7s ease-in-out infinite alternate}
.pt-leg-l{clip-path:polygon(16% 70%,50% 70%,50% 100%,10% 100%);transform-origin:42% 74%;animation:ptLegL 1.15s ease-in-out infinite alternate}
.pt-leg-r{clip-path:polygon(50% 70%,84% 70%,90% 100%,50% 100%);transform-origin:58% 74%;animation:ptLegR 1.15s ease-in-out infinite alternate}
@keyframes ptHead{from{transform:translate(calc(var(--pt-eye-x,0px)*.5),0) rotate(-3deg)}to{transform:translate(calc(var(--pt-eye-x,0px)*.5),-3px) rotate(3deg)}}
@keyframes ptArmL{from{transform:rotate(15deg) translateY(1px)}to{transform:rotate(-20deg) translateY(-4px)}}
@keyframes ptArmR{from{transform:rotate(-15deg) translateY(1px)}to{transform:rotate(20deg) translateY(-4px)}}
@keyframes ptLegL{from{transform:rotate(11deg) translateY(0)}to{transform:rotate(-13deg) translateY(-6px)}}
@keyframes ptLegR{from{transform:rotate(-13deg) translateY(-6px)}to{transform:rotate(11deg) translateY(0)}}
#turni-assistant.ta-speaking .pt-arm-l{animation-duration:.48s}#turni-assistant.ta-speaking .pt-arm-r{animation-duration:.48s}
#turni-assistant.ta-speaking .pt-leg-l,#turni-assistant.ta-speaking .pt-leg-r{animation-duration:.55s}
#turni-assistant.pt-waving .pt-arm-r{animation:ptWave .32s ease-in-out 5 alternate}
@keyframes ptWave{from{transform:rotate(-58deg) translateY(-8px)}to{transform:rotate(34deg) translateY(-2px)}}
.pt-eye{position:absolute;width:4.6%;aspect-ratio:.9;transform:translate(-50%,-50%);pointer-events:none;z-index:4}
.pt-eye:before{content:'';position:absolute;inset:8% 0;background:transparent;border-top:2px solid transparent;border-radius:50%;animation:ptBlink 4.6s infinite}
.pt-eye:after{content:'';position:absolute;left:50%;top:52%;width:66%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 16%,transparent 18%),#172554;transform:translate(calc(-50% + var(--pt-eye-x,0px)),calc(-50% + var(--pt-eye-y,0px)));transition:transform .18s ease-out}
@keyframes ptBlink{0%,91%,100%{transform:scaleY(1)}94%,96%{transform:scaleY(.08)}}
#turni-assistant.ta-no-animations .pt-layer,#turni-assistant.ta-no-animations .pt-eye:before{animation:none!important}
@media(prefers-reduced-motion:reduce){.pt-layer,.pt-eye:before{animation:none!important}}

.pt-limb{position:absolute;z-index:3;pointer-events:none;background:linear-gradient(145deg,var(--pt-limb,#f59e0b),color-mix(in srgb,var(--pt-limb,#f59e0b) 68%,#78350f));border:2px solid #0002;box-shadow:inset 3px 3px 5px #fff7,0 3px 5px #0002}
.pt-limb:after{content:'';position:absolute;left:50%;bottom:-12%;width:118%;aspect-ratio:1;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 35%),var(--pt-hand,#fde68a);border:2px solid #0002}
.pt-arm{top:47%;width:15%;height:31%;border-radius:999px;transform-origin:50% 8%}
.pt-arm-l2{left:7%;animation:ptArmDrawL 1.15s ease-in-out infinite alternate}
.pt-arm-r2{right:7%;animation:ptArmDrawR 1.15s ease-in-out infinite alternate}
.pt-leg{bottom:3%;width:14%;height:23%;border-radius:999px;transform-origin:50% 8%}
.pt-leg-l2{left:29%;animation:ptLegDrawL .82s ease-in-out infinite alternate}
.pt-leg-r2{right:29%;animation:ptLegDrawR .82s ease-in-out infinite alternate}
.pt-leg:after{bottom:-7%;width:145%;aspect-ratio:1.55;background:linear-gradient(#fff,#cbd5e1);border-radius:55% 55% 45% 45%}
@keyframes ptArmDrawL{from{transform:rotate(24deg)}to{transform:rotate(-18deg)}}
@keyframes ptArmDrawR{from{transform:rotate(-24deg)}to{transform:rotate(18deg)}}
@keyframes ptLegDrawL{from{transform:rotate(17deg) translateY(0)}to{transform:rotate(-17deg) translateY(-7px)}}
@keyframes ptLegDrawR{from{transform:rotate(-17deg) translateY(-7px)}to{transform:rotate(17deg) translateY(0)}}
#turni-assistant.pt-waving .pt-arm-r2{animation:ptWaveDraw .3s ease-in-out 6 alternate}
@keyframes ptWaveDraw{from{transform:rotate(-128deg)}to{transform:rotate(-168deg)}}
#turni-assistant.ta-speaking .pt-arm{animation-duration:.42s}#turni-assistant.ta-speaking .pt-leg{animation-duration:.5s}
#turni-assistant.ta-no-animations .pt-limb{animation:none!important}
@media(prefers-reduced-motion:reduce){.pt-limb{animation:none!important}}
.pt-puppet{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;filter:drop-shadow(0 9px 8px #0f172a33)}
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
function addHome(){
  const home=$('view-home');if(!home||$('pt-home'))return;
  const c=card('pt-home','🚂 Prova completa · cruscotto essenziale',
   '<div class="pt-grid"><div class="pt-kpi"><span>Stima con maggiorazioni</span><b id="pt-home-total">—</b></div><div class="pt-kpi"><span>Prossimo turno</span><b id="pt-home-next">—</b></div><div class="pt-kpi"><span>Backup esterno</span><b id="pt-home-backup">—</b></div></div>'+
   '<div class="pt-result" id="pt-proactive"></div><div class="pt-row" style="margin-top:8px"><button class="pt-btn primary" id="pt-speak-month">🔊 Tino racconta il mese</button><button class="pt-btn" id="pt-whats-new">✨ Novità della prova</button><button class="pt-btn" id="pt-reminders">🔔 Promemoria</button></div>'+
   '<h4>Domande suggerite per Tino</h4><div class="pt-row" id="pt-dynamic-questions"></div>');
  const header=home.querySelector('header');header.insertAdjacentElement('afterend',c);
  $('pt-speak-month').onclick=()=>{const text=proactiveText();say(text,'hello');try{const u=new SpeechSynthesisUtterance(text);u.lang='it-IT';speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}};
  $('pt-whats-new').onclick=()=>showWhatsNew(true);
  $('pt-reminders').onclick=enableReminders;
  refreshHome();
}
function refreshHome(){
  if(!$('pt-home'))return;const cur=monthCalc(selectedMonth());
  $('pt-home-total').textContent=money(cur.total);
  const next=planned().filter(x=>x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date))[0];
  $('pt-home-next').textContent=next?Pure.parseDate(next.date).toLocaleDateString('it-IT',{day:'numeric',month:'short'})+' · '+next.type:'Nessuno';
  const last=localStorage.getItem('ta-last-export');$('pt-home-backup').textContent=last?new Date(last).toLocaleDateString('it-IT'):'Mai';
  $('pt-proactive').textContent='🤖 '+proactiveText();
  const qs=['Confronta questo mese con il mese scorso','Qual è il cantiere più frequente?','Quanti giorni consecutivi ho lavorato?','Controlla la busta paga','Quanto potrei guadagnare a fine mese?'];
  $('pt-dynamic-questions').innerHTML=qs.map(q=>'<button class="pt-btn" data-q="'+esc(q)+'">'+esc(q)+'</button>').join('');
  $('pt-dynamic-questions').querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=$('aiInput');if(i){i.value=b.dataset.q;window.sendAIQuery&&window.sendAIQuery();}});
}
async function enableReminders(){
  const next=planned().filter(x=>x.date>=today()).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const text=next?('Prossimo turno: '+next.date+' · '+next.type):'Nessun turno pianificato.';
  localStorage.setItem('ta-reminders','on');
  if('Notification' in window){const p=await Notification.requestPermission();if(p==='granted')new Notification('TurniApp Pro',{body:text+' Controlla anche backup e busta paga.'});}
  alert('Promemoria attivi nell’app. '+text);
}
function showWhatsNew(force){
  if(!force&&localStorage.getItem('ta-whats-new-prova-tutto')==='seen')return;
  const modal=document.createElement('div');modal.className='pt-modal';modal.innerHTML='<div class="pt-modal-box"><h2 style="font-size:20px;font-weight:800">✨ Versione di prova completa</h2><p style="font-size:13px;line-height:1.6;margin:10px 0">Maggiorazioni, grafici, backup esterno, report, ricorrenti, modelli, ricerca, modalità cantiere, Tino proattivo e aggiornamenti PWA. Calendario e comandi vocali restano invariati.</p><button class="pt-btn primary" id="pt-close-news" style="width:100%">Ho capito</button></div>';
  document.body.appendChild(modal);$('pt-close-news').onclick=()=>{localStorage.setItem('ta-whats-new-prova-tutto','seen');modal.remove();};
}

function addStats(){
  const view=$('view-stats');if(!view||$('pt-stats'))return;
  const c=card('pt-stats','📊 Statistiche avanzate di prova',
   '<h4>Ultimi 12 mesi · guadagno con maggiorazioni</h4><div id="pt-chart"></div><h4>Distribuzione e cantieri del mese selezionato</h4><div id="pt-distribution" class="pt-result"></div>'+
   '<h4>Controllo busta paga preciso</h4><div id="pt-payslip-history" class="pt-result"></div><div class="pt-row" style="margin-top:8px"><button class="pt-btn primary" id="pt-pdf">📄 Report mensile PDF</button><button class="pt-btn" id="pt-refresh-stats">Aggiorna grafici</button></div>');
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
  $('pt-payslip-history').innerHTML=slips.length?slips.map(s=>{const est=monthCalc(s.month).total,diff=s.net==null?null:est-Number(s.net);return '<div><b>'+esc(s.month)+'</b> · netto '+(s.net==null?'—':money(s.net))+' · stima turni '+money(est)+(diff===null?'':' · differenza '+(diff>=0?'+':'')+money(diff))+'</div>';}).join(''):'Nessuna busta paga salvata.';
}
function pdfReport(){
  const m=selectedMonth(),list=[...monthShifts(m)].sort((a,b)=>a.date.localeCompare(b.date)),tot=monthCalc(m);
  const rows=list.map(s=>{const p=Pure.premium(s,rate(s.type),cfg());return '<tr><td>'+esc(s.date)+'</td><td>'+esc(s.type)+'</td><td>'+esc(s.cantiere||'')+'</td><td>'+Number(s.hours||0)+'</td><td>'+money(p.base)+'</td><td>'+money(p.extra)+'</td><td>'+money(p.total)+'</td></tr>';}).join('');
  const html='<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Report TurniApp '+m+'</title><style>body{font-family:Arial;padding:28px;color:#0f172a}h1{color:#0b1f3a}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border-bottom:1px solid #cbd5e1;padding:7px;text-align:left}.tot{background:#fff7ed;padding:14px;border-radius:12px}</style></head><body><h1>🚂 TurniApp Pro · Report '+m+'</h1><div class="tot"><b>Ore:</b> '+tot.hours+' · <b>Base:</b> '+money(tot.base)+' · <b>Maggiorazioni:</b> '+money(tot.extra)+' · <b>Totale stimato:</b> '+money(tot.total)+'</div><table><thead><tr><th>Data</th><th>Tipo</th><th>Cantiere</th><th>Ore</th><th>Base</th><th>Magg.</th><th>Totale</th></tr></thead><tbody>'+rows+'</tbody></table><p>Stima personale, non sostituisce la busta paga.</p><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>';
  const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));window.open(url,'_blank');
}

function addHub(){
  const view=$('view-settings');if(!view||$('pt-hub'))return;
  const c=cfg();
  const hub=card('pt-hub','🧪 Versione di prova completa',
  '<p>Tutte le migliorie sono qui, senza toccare calendario e comandi vocali.</p>'+
  '<h4>💶 Maggiorazioni paga configurabili</h4><div class="pt-grid">'+
  [['threshold','Soglia straordinario (h)'],['overtime','Straordinario %'],['sunday','Domenica %'],['holiday','Festivo %'],['night','Notte extra %'],['rain','Pioggia extra %']].map(([k,l])=>'<label>'+l+'<input class="pt-input" style="width:100%" type="number" step="0.5" id="pt-prem-'+k+'" value="'+esc(c[k])+'"></label>').join('')+
  '</div><div class="pt-row" style="margin-top:8px"><button class="pt-btn primary" id="pt-save-premium">Salva maggiorazioni</button></div><div id="pt-premium-detail" class="pt-result"></div>'+

  '<h4>🗓️ Ricorrenti, copia settimana e modelli</h4><div class="pt-grid"><label>Dal<input id="pt-rec-start" type="date" class="pt-input" style="width:100%" value="'+today()+'"></label><label>Settimane<input id="pt-rec-weeks" type="number" min="1" max="12" value="4" class="pt-input" style="width:100%"></label><label>Schema<select id="pt-rec-pattern" class="pt-input" style="width:100%"><option value="weekdays">Lun–Ven</option><option value="weekly">Ogni settimana stesso giorno</option><option value="alternate">Giorni alterni</option><option value="2on2off">2 giorni sì / 2 no</option></select></label><label>Tipo<select id="pt-rec-type" class="pt-input" style="width:100%"><option>Giorno</option><option>Notte</option><option>Pioggia</option></select></label><label>Cantiere/nota<input id="pt-rec-note" class="pt-input" style="width:100%"></label></div><div class="pt-row" style="margin-top:8px"><button class="pt-btn primary" id="pt-rec-generate">Genera pianificati</button><button class="pt-btn" id="pt-copy-week">Copia settimana scorsa</button><button class="pt-btn" id="pt-ics">Esporta .ics</button></div><div class="pt-row" style="margin-top:8px"><input id="pt-template-name" class="pt-input" placeholder="Nome modello"><button class="pt-btn" id="pt-template-save">Salva modello dal form</button><select id="pt-template-list" class="pt-input"></select><button class="pt-btn" id="pt-template-apply">Applica</button><button class="pt-btn" id="pt-template-delete">Elimina</button></div><div id="pt-plan-result" class="pt-result"></div>'+

  '<h4>🔎 Ricerca, filtri e modifica multipla</h4><div class="pt-row"><input id="pt-search" class="pt-input" placeholder="Cerca cantiere, note, data"><select id="pt-search-type" class="pt-input"><option value="">Tutti i tipi</option><option>Giorno</option><option>Notte</option><option>Pioggia</option></select><input id="pt-search-month" type="month" class="pt-input"><button class="pt-btn" id="pt-search-run">Cerca</button></div><div id="pt-search-results" class="pt-list"></div><div class="pt-row" style="margin-top:8px"><input id="pt-bulk-site" class="pt-input" placeholder="Nuovo cantiere"><select id="pt-bulk-type" class="pt-input"><option value="">Tipo invariato</option><option>Giorno</option><option>Notte</option><option>Pioggia</option></select><button class="pt-btn" id="pt-bulk-apply">Applica ai selezionati</button><button class="pt-btn" id="pt-bulk-delete">Elimina selezionati</button><button class="pt-btn" id="pt-undo">↩️ Annulla</button></div>'+


  '<h4>☁️ Backup esterno e controllo integrità</h4><div class="pt-row"><button class="pt-btn primary" id="pt-share-backup">Condividi/salva backup esterno</button><label class="pt-btn">Verifica e importa JSON<input id="pt-import-file" type="file" accept=".json,application/json" hidden></label><label><input type="checkbox" id="pt-backup-reminder"> Promemoria backup mensile</label></div><div id="pt-backup-result" class="pt-result"></div>'+

  '<h4>🦺 Modalità cantiere, tema automatico e accessibilità</h4><div class="pt-row"><button class="pt-btn" id="pt-field">Modalità cantiere</button><button class="pt-btn" id="pt-auto-theme">Tema automatico</button><button class="pt-btn" id="pt-large">Testo grande</button></div><div id="pt-access-result" class="pt-result"></div>'+


  '<h4>🎭 Reazioni mascotte</h4><div class="pt-row"><button class="pt-btn" data-react="hello">Saluto</button><button class="pt-btn" data-react="goal">Celebrazione</button><button class="pt-btn" data-react="night">Notte</button><button class="pt-btn" id="pt-rain">Pioggia</button></div>');
  view.appendChild(hub);
  bindHub();refreshPremium();refreshTemplates();runSearch();refreshUndo();
  $('pt-backup-reminder').checked=localStorage.getItem('ta-backup-reminder')==='on';
}
function refreshPremium(){
  const el=$('pt-premium-detail');if(!el)return;const m=selectedMonth(),tot=monthCalc(m);
  const detail=[...monthShifts(m)].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8).map(s=>{const p=Pure.premium(s,rate(s.type),cfg());return esc(s.date)+' · '+esc(s.type)+' · base '+money(p.base)+' + maggiorazioni '+money(p.extra)+' = <b>'+money(p.total)+'</b>'+(p.parts.length?' ('+esc(p.parts.join(', '))+')':'');}).join('<br>');
  el.innerHTML='<b>'+esc(m)+':</b> base '+money(tot.base)+' + maggiorazioni '+money(tot.extra)+' = <b>'+money(tot.total)+'</b>'+(detail?'<br><br>'+detail:'<br>Nessun turno nel mese.');
}
function addPlanned(items){
  const arr=planned(),keys=new Set(arr.map(x=>x.date+'|'+x.type+'|'+(x.note||'')));let added=0;
  items.forEach(x=>{const k=x.date+'|'+x.type+'|'+(x.note||'');if(!keys.has(k)){arr.push({id:Date.now()+added,...x});keys.add(k);added++;}});
  save('plannedShifts',arr);if(typeof window.renderPlanned==='function')window.renderPlanned();refreshHome();return added;
}
function refreshTemplates(){
  const sel=$('pt-template-list');if(!sel)return;const arr=load('ta-shift-templates',[]);
  sel.innerHTML=arr.length?arr.map((x,i)=>'<option value="'+i+'">'+esc(x.name)+'</option>').join(''):'<option value="">Nessun modello</option>';
}
function runSearch(){
  const box=$('pt-search-results');if(!box)return;const q=($('pt-search')?.value||'').toLowerCase(),type=$('pt-search-type')?.value||'',month=$('pt-search-month')?.value||'';
  const list=[...getShifts()].filter(s=>(!type||s.type===type)&&(!month||s.date.startsWith(month))&&(!q||JSON.stringify(s).toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,80);
  box.innerHTML=list.length?list.map(s=>'<label class="pt-item"><input type="checkbox" class="pt-check" value="'+esc(s.id)+'"><span><b>'+esc(s.date)+'</b> · '+esc(s.type)+' · '+Number(s.hours||0)+'h<br>'+esc(s.cantiere||'Senza cantiere')+(s.notes?' · '+esc(s.notes):'')+'</span></label>').join(''):'<div class="pt-result">Nessun turno trovato.</div>';
}
function selectedIds(){return [...document.querySelectorAll('.pt-check:checked')].map(x=>String(x.value));}
function persistShifts(){localStorage.setItem('shifts',JSON.stringify(getShifts()));if(typeof window.renderApp==='function')window.renderApp();refreshAll();}
function refreshPhotos(){
  const box=$('pt-photos');if(!box)return;const arr=load('ta-shift-photos',[]);
  box.innerHTML=arr.length?arr.map((x,i)=>'<span style="text-align:center;font-size:10px"><img class="pt-photo" src="'+x.data+'" alt="Foto turno '+esc(x.date)+'"><br>'+esc(x.date)+'<br><button class="pt-btn" data-photo="'+i+'">Elimina</button></span>').join(''):'<span class="pt-muted">Nessuna foto salvata.</span>';
  box.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{setUndo('eliminazione foto');const a=load('ta-shift-photos',[]);a.splice(Number(b.dataset.photo),1);save('ta-shift-photos',a);refreshPhotos();});
}
async function hashPin(pin){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('turniapp:'+pin));return [...new Uint8Array(buf)].map(x=>x.toString(16).padStart(2,'0')).join('');}
async function lockScreen(){
  const stored=localStorage.getItem('ta-pin-hash');if(!stored||sessionStorage.getItem('ta-unlocked')==='yes')return;
  const modal=document.createElement('div');modal.className='pt-modal';modal.innerHTML='<div class="pt-modal-box" style="text-align:center"><h2 style="font-size:20px;font-weight:800">🔐 TurniApp Pro</h2><p style="font-size:13px;margin:10px">Inserisci il PIN per continuare.</p><input id="pt-unlock" type="password" inputmode="numeric" class="pt-input" style="width:100%;text-align:center;font-size:20px"><button id="pt-unlock-btn" class="pt-btn primary" style="width:100%;margin-top:10px">Sblocca</button><p id="pt-unlock-error" style="color:#dc2626;font-size:12px"></p></div>';
  document.body.appendChild(modal);
  $('pt-unlock-btn').onclick=async()=>{if(await hashPin($('pt-unlock').value)===stored){sessionStorage.setItem('ta-unlocked','yes');modal.remove();}else $('pt-unlock-error').textContent='PIN non corretto.';};
}
function applyPrefs(){
  document.body.classList.toggle('pt-field',localStorage.getItem('ta-field-mode')==='on');
  document.body.classList.toggle('pt-large-text',localStorage.getItem('ta-large-text')==='on');
  if(localStorage.getItem('ta-auto-theme')==='on'){
    const h=new Date().getHours(),dark=h>=19||h<6;
    document.body.classList.toggle('ta-railway-dark',dark);
    if(!dark)document.body.classList.remove('ta-dark');
  }
}
function bindHub(){
  $('pt-save-premium').onclick=()=>{const c={};['threshold','overtime','sunday','holiday','night','rain'].forEach(k=>c[k]=Number($('pt-prem-'+k).value||0));save('ta-premium-config',c);refreshAll();say('Maggiorazioni aggiornate.','goal');};
  $('pt-rec-generate').onclick=()=>{
    const start=Pure.parseDate($('pt-rec-start').value||today()),weeks=Math.min(12,Math.max(1,Number($('pt-rec-weeks').value||4))),pattern=$('pt-rec-pattern').value,type=$('pt-rec-type').value,note=$('pt-rec-note').value.trim(),items=[];
    for(let i=0;i<weeks*7;i++){const d=new Date(start);d.setDate(d.getDate()+i);let ok=false;
      if(pattern==='weekdays')ok=d.getDay()>=1&&d.getDay()<=5;
      if(pattern==='weekly')ok=i%7===0;
      if(pattern==='alternate')ok=i%2===0;
      if(pattern==='2on2off')ok=i%4<2;
      if(ok)items.push({date:Pure.dateKey(d),type,note});
    }
    setUndo('generazione turni pianificati');const n=addPlanned(items);$('pt-plan-result').textContent='Aggiunti '+n+' turni pianificati; duplicati saltati.';
  };
  $('pt-copy-week').onclick=()=>{
    const now=new Date(),day=(now.getDay()+6)%7,monday=new Date(now);monday.setDate(now.getDate()-day);
    const prevStart=new Date(monday);prevStart.setDate(monday.getDate()-7);
    const items=planned().filter(x=>{const d=Pure.parseDate(x.date);return d>=prevStart&&d<monday;}).map(x=>{const d=Pure.parseDate(x.date);d.setDate(d.getDate()+7);return {date:Pure.dateKey(d),type:x.type,note:x.note||''};});
    setUndo('copia settimana pianificata');$('pt-plan-result').textContent=items.length?'Copiati '+addPlanned(items)+' turni alla settimana corrente.':'Nessun turno pianificato nella settimana scorsa.';
  };
  $('pt-ics').onclick=()=>{
    const events=planned().map(x=>'BEGIN:VEVENT\r\nUID:'+x.id+'@turniapp-pro\r\nDTSTAMP:'+Pure.icsDate(today())+'T120000Z\r\nDTSTART;VALUE=DATE:'+Pure.icsDate(x.date)+'\r\nSUMMARY:Turno '+x.type+(x.note?' - '+String(x.note).replace(/[,;]/g,' '):'')+'\r\nEND:VEVENT').join('\r\n');
    download('turni-pianificati.ics','BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//TurniApp Pro//Prova//IT\r\n'+events+'\r\nEND:VCALENDAR','text/calendar');
  };
  $('pt-template-save').onclick=()=>{
    const name=$('pt-template-name').value.trim()||'Modello '+(load('ta-shift-templates',[]).length+1);
    const arr=load('ta-shift-templates',[]);arr.push({name,type:$('shiftType')?.value||'Giorno',hours:$('shiftHours')?.value||8,cantiere:$('shiftCantiere')?.value||'',notes:$('shiftNotes')?.value||''});save('ta-shift-templates',arr);refreshTemplates();$('pt-plan-result').textContent='Modello “'+name+'” salvato.';
  };
  $('pt-template-apply').onclick=()=>{const t=load('ta-shift-templates',[])[Number($('pt-template-list').value)];if(!t)return;if($('shiftType'))$('shiftType').value=t.type;if($('shiftHours'))$('shiftHours').value=t.hours;if($('shiftCantiere'))$('shiftCantiere').value=t.cantiere;if($('shiftNotes'))$('shiftNotes').value=t.notes;$('pt-plan-result').textContent='Modello applicato al modulo turno.';};
  $('pt-template-delete').onclick=()=>{const arr=load('ta-shift-templates',[]);arr.splice(Number($('pt-template-list').value),1);save('ta-shift-templates',arr);refreshTemplates();};
  $('pt-search-run').onclick=runSearch;$('pt-search').oninput=runSearch;
  $('pt-bulk-apply').onclick=()=>{const ids=selectedIds();if(!ids.length)return alert('Seleziona almeno un turno.');setUndo('modifica multipla');getShifts().forEach(s=>{if(ids.includes(String(s.id))){if($('pt-bulk-site').value.trim())s.cantiere=$('pt-bulk-site').value.trim();if($('pt-bulk-type').value)s.type=$('pt-bulk-type').value;}});persistShifts();};
  $('pt-bulk-delete').onclick=()=>{const ids=selectedIds();if(!ids.length)return alert('Seleziona almeno un turno.');if(!confirm('Eliminare '+ids.length+' turni selezionati?'))return;setUndo('eliminazione multipla');const arr=getShifts();for(let i=arr.length-1;i>=0;i--)if(ids.includes(String(arr[i].id)))arr.splice(i,1);persistShifts();};
  $('pt-undo').onclick=()=>{const u=load('ta-undo',null);if(!u)return;if(!confirm('Annullare: '+u.label+'?'))return;Object.entries(u.data).forEach(([k,v])=>localStorage.setItem(k,v));localStorage.removeItem('ta-undo');location.reload();};
  $('pt-share-backup').onclick=async()=>{
    const payload={app:'TurniApp Pro',version:'prova-completa',exportedAt:new Date().toISOString(),data:capture()};
    const text=JSON.stringify(payload,null,2),file=new File([text],'turniapp-backup-'+today()+'.json',{type:'application/json'});
    try{if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({title:'Backup TurniApp Pro',files:[file]});else download(file.name,text,'application/json');
      localStorage.setItem('ta-last-export',new Date().toISOString());$('pt-backup-result').textContent='Backup esterno preparato. Conservalo in Drive, Files o un’altra posizione sicura.';refreshHome();
    }catch(e){$('pt-backup-result').textContent='Condivisione annullata o non disponibile.';}
  };
  $('pt-backup-reminder').onchange=e=>localStorage.setItem('ta-backup-reminder',e.target.checked?'on':'off');
  $('pt-import-file').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{const obj=JSON.parse(await file.text()),check=Pure.validateBackup(obj);
      if(!check.ok){$('pt-backup-result').textContent='❌ Backup non valido: '+check.error;return;}
      $('pt-backup-result').textContent='✅ Backup valido: '+check.keys+' sezioni, '+check.shifts+' turni rilevati.';
      if(!confirm('Backup valido. Ripristinarlo sostituendo i dati attuali? Potrai annullare dopo il riavvio.'))return;
      setUndo('importazione backup');const data=obj.data&&typeof obj.data==='object'?obj.data:obj;
      Object.entries(data).forEach(([k,v])=>{if(typeof v==='string')localStorage.setItem(k,v);else if(['shifts','plannedShifts','savedPayslips'].includes(k))localStorage.setItem(k,JSON.stringify(v));});
      location.reload();
    }catch(err){$('pt-backup-result').textContent='❌ File JSON non leggibile.';}
  };
  const toggle=(key,label)=>{const on=localStorage.getItem(key)==='on';localStorage.setItem(key,on?'off':'on');applyPrefs();$('pt-access-result').textContent=label+': '+(!on?'attiva':'disattiva')+'.';};
  $('pt-field').onclick=()=>toggle('ta-field-mode','Modalità cantiere');
  $('pt-auto-theme').onclick=()=>toggle('ta-auto-theme','Tema automatico');
  $('pt-large').onclick=()=>toggle('ta-large-text','Testo grande');
  document.querySelectorAll('[data-react]').forEach(b=>b.onclick=()=>{if(window.TurniMascotDynamics){const a=window.TurniMascotDynamics.actions;if(b.dataset.react==='goal')a.celebrate();else if(b.dataset.react==='night')a.sleep();else a.wave();}say(b.dataset.react==='goal'?'Grande lavoro, Michele! 🎉':b.dataset.react==='night'?'Turno notturno: riposa appena puoi. 🌙':'Ciao Michele! 👋',b.dataset.react);});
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
  const home=$('pt-home');
  if(home&&!home.dataset.organized){
    home.dataset.organized='yes';
    const proactive=$('pt-proactive');
    if(proactive){
      const details=document.createElement('details');details.className='pt-accordion';
      details.innerHTML='<summary>🤖 Consiglio di Tino e domande rapide</summary><div></div>';
      proactive.parentNode.insertBefore(details,proactive);
      const body=details.querySelector('div');body.appendChild(proactive);
      const row=home.querySelector('.pt-row');if(row)body.appendChild(row);
      const qTitle=[...home.querySelectorAll('h4')].find(x=>x.textContent.includes('Domande suggerite'));
      if(qTitle)body.appendChild(qTitle);
      const questions=$('pt-dynamic-questions');if(questions)body.appendChild(questions);
    }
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
  const enabled=()=>!reduced&&!host.classList.contains('ta-no-animations')&&localStorage.getItem('ta-animations')!=='0';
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

  const eyeMap={tino:[43,57,34],capocantiere:[43,57,30],tecnico:[43,57,29],tecnica:[43,57,29],cagnolino:[44,58,38],gattino:[44,58,37],volpe:[43,57,39],leone:[43,57,40],panda:[43,57,36],dinosauro:[48,62,33],astronauta:[43,57,28],supereroe:[43,57,26],mago:[44,58,33],pompiere:[43,57,28],esploratore:[43,57,29],ranocchio:[40,60,46],pinguino:[43,57,34],orsetto:[43,57,39],gufo:[42,58,34],alieno:[41,59,40],riccio:[38,63,52]};
  const slugList=['tino','capocantiere','tecnico','tecnica','cagnolino','gattino','volpe','leone','panda','dinosauro','astronauta','supereroe','mago','pompiere','esploratore','ranocchio','pinguino','orsetto','gufo','alieno','riccio'];
  let puppet={x:0,y:0,waveUntil:0};
  function articulate(){
    const st=stage(),base=img();if(!st||!base||st.dataset.ptArticulated)return;
    st.dataset.ptArticulated='yes';
    const slug=slugList[Number(localStorage.getItem('ta-character')||0)]||'tino';
    const eyes=eyeMap[slug]||[43,57,34];const seated=['riccio','ranocchio','pinguino','orsetto','panda','gattino','cagnolino'].includes(slug);const shoulderY=seated?.63:.49,hipY=seated?.80:.74,armIn=seated?.46:.40,armOut=seated?.54:.60;
    const canvas=document.createElement('canvas');canvas.className='pt-puppet';
    canvas.width=268;canvas.height=352;st.insertBefore(canvas,st.querySelector('.ta-mascot-mouth'));
    const ctx=canvas.getContext('2d');const source=new Image();let ready=false;
    source.onload=()=>{ready=true;base.style.opacity='0';};source.src=base.src;
    const W=canvas.width,H=canvas.height,COLS=18,ROWS=24;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
    function rotate(px,py,cx,cy,ang,w){
      const c=Math.cos(ang*w),sn=Math.sin(ang*w),dx=px-cx,dy=py-cy;
      return [cx+dx*c-dy*sn,cy+dx*sn+dy*c];
    }
    function warp(nx,ny,t){
      let x=nx,y=ny;
      const speaking=host.classList.contains('ta-speaking');
      const speed=speaking?2.4:1, amp=speaking?1.45:1;
      const swing=Math.sin(t*0.0042*speed), swing2=Math.sin(t*0.0042*speed+Math.PI);
      // Head: gentle tilt around neck, follows gaze a little
      let w=smooth(.52,.34,ny);
      [x,y]=rotate(x,y,.5,.5,(Math.sin(t*.0016)*.085+puppet.x*.06)*w,1);
      // Arms: original side pixels rotate around shoulders
      const waving=t<puppet.waveUntil;
      w=smooth(armIn,.16,nx)*smooth(shoulderY-.12,shoulderY,ny)*smooth(.97,.82,ny);
      [x,y]=rotate(x,y,.34,shoulderY,swing*.42*amp,w);
      w=smooth(armOut,.84,nx)*smooth(shoulderY-.12,shoulderY,ny)*smooth(.97,.82,ny);
      const rightAng=waving?(-.88+Math.sin(t*.018)*.34):swing2*.42*amp;
      [x,y]=rotate(x,y,.66,shoulderY,rightAng,w);
      // Legs/feet: lower halves alternate around hips
      w=smooth(.52,.30,nx)*smooth(hipY-.10,hipY+.04,ny);
      [x,y]=rotate(x,y,.42,hipY,swing2*.34*amp,w);
      w=smooth(.48,.70,nx)*smooth(hipY-.10,hipY+.04,ny);
      [x,y]=rotate(x,y,.58,hipY,swing*.34*amp,w);
      // Eyes: move original eye pixels toward pointer + blink squash
      const gazeX=puppet.x||Math.sin(t*.00085)*.8,gazeY=puppet.y||Math.cos(t*.0011)*.55;const blinkPhase=(t%3400)/3400;
      const blink=(blinkPhase>.90&&blinkPhase<.955)?Math.sin((blinkPhase-.90)/.055*Math.PI):0;
      [eyes[0]/100,eyes[1]/100].forEach(ex=>{
        const ey=(2.4+eyes[2]*.952)/100;
        const dx=x-ex,dy=y-ey,d=Math.sqrt(dx*dx+dy*dy);
        const ew=Math.exp(-(d*d)/(.075*.075));
        x+=gazeX*.026*ew;y+=gazeY*.020*ew;
        y=ey+(y-ey)*(1-.82*blink*ew);
      });
      return [x*W,y*H];
    }
    function tri(sx,sy,dx,dy){
      const den=(sy[1]-sy[2])*(sx[0]-sx[2])+(sx[2]-sx[1])*(sy[0]-sy[2]);
      if(!den)return;
      const a=((dy[0]-dy[2])*(sy[1]-sy[2])+(dy[2]-dy[1])*(sy[0]-sy[2]))/den;
      const b=((dy[1]-dy[2])*(sx[2]-sx[0])+(dy[2]-dy[1])*(sx[0]-sx[2]))/den;
      const c=dy[2]-a*sx[2]-b*sy[2];
      const d=((dy[0]-dy[2])*(sx[1]-sx[2])+(dy[2]-dy[1])*(sx[0]-sx[2]))/den;
      // Solve affine properly via linear system
      const m11=sx[0]-sx[2],m12=sy[0]-sy[2],m21=sx[1]-sx[2],m22=sy[1]-sy[2];
      const det=m11*m22-m12*m21;if(!det)return;
      const A=((dx[0]-dx[2])*m22-(dx[1]-dx[2])*m12)/det;
      const B=((dx[1]-dx[2])*m11-(dx[0]-dx[2])*m21)/det;
      const C=((dy[0]-dy[2])*m22-(dy[1]-dy[2])*m12)/det;
      const D=((dy[1]-dy[2])*m11-(dy[0]-dy[2])*m21)/det;
      ctx.save();ctx.beginPath();ctx.moveTo(dx[0],dy[0]);ctx.lineTo(dx[1],dy[1]);ctx.lineTo(dx[2],dy[2]);ctx.closePath();ctx.clip();
      ctx.transform(A,C,B,D,dx[2]-A*sx[2]-B*sy[2],dy[2]-C*sx[2]-D*sy[2]);
      ctx.drawImage(source,0,0,W,H);ctx.restore();
    }
    let last=0;
    function frame(t){
      requestAnimationFrame(frame);
      if(!ready||document.hidden||t-last<33)return;last=t;
      if(reduced||localStorage.getItem('ta-animations')==='0'||host.classList.contains('ta-no-animations')){
        ctx.clearRect(0,0,W,H);ctx.drawImage(source,0,0,W,H);return;
      }
      const pts=[];
      for(let r=0;r<=ROWS;r++){pts.push([]);for(let c=0;c<=COLS;c++)pts[r].push(warp(c/COLS,r/ROWS,t));}
      ctx.clearRect(0,0,W,H);
      for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
        const sx=[c/COLS*W,(c+1)/COLS*W,c/COLS*W],sy=[r/ROWS*H,r/ROWS*H,(r+1)/ROWS*H];
        tri(sx,sy,[pts[r][c][0],pts[r][c+1][0],pts[r+1][c][0]],[pts[r][c][1],pts[r][c+1][1],pts[r+1][c][1]]);
        const sx2=[(c+1)/COLS*W,(c+1)/COLS*W,c/COLS*W],sy2=[r/ROWS*H,(r+1)/ROWS*H,(r+1)/ROWS*H];
        tri(sx2,sy2,[pts[r][c+1][0],pts[r+1][c+1][0],pts[r+1][c][0]],[pts[r][c+1][1],pts[r+1][c+1][1],pts[r+1][c][1]]);
      }
    }
    requestAnimationFrame(frame);
  }
  articulate();
  new MutationObserver(()=>setTimeout(articulate,30)).observe(avatar,{childList:true});
  const actions={
    wave(){puppet.waveUntil=performance.now()+1800;host.classList.add('pt-waving');setTimeout(()=>host.classList.remove('pt-waving'),1700);animate([{transform:'rotate(0)'},{transform:'rotate(-7deg) translateY(-5px)'},{transform:'rotate(7deg) translateY(-8px)'},{transform:'rotate(-5deg)'},{transform:'rotate(0)'}],950);particles(['👋','✨'],5);},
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
    const st=stage();if(st){st.style.setProperty('--pt-eye-x',(dx*1.25).toFixed(1)+'px');st.style.setProperty('--pt-eye-y',(dy*0.95).toFixed(1)+'px');puppet.x=dx;puppet.y=dy;}
    el.style.transition='transform .28s ease-out';
    el.style.transform='translate('+(dx*7).toFixed(1)+'px,'+(dy*4).toFixed(1)+'px) rotate('+(dx*4).toFixed(1)+'deg)';
  },{passive:true});
  let taps=0,tapTimer=null,startX=null;
  avatar.addEventListener('pointerdown',e=>{startX=e.clientX;},{passive:true});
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
      else{actions.hop();particles(['💛','✨'],6);say(['Eccomi! 👋','Pronto per il prossimo turno! 🚂','Bel lavoro, Michele! 💪','Tocca due volte per farmi girare! ⭐'][Math.floor(Math.random()*4)],'hello');}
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
function updateBanner(){
  if(!('serviceWorker' in navigator))return;
  navigator.serviceWorker.getRegistration().then(reg=>{if(!reg)return;reg.addEventListener('updatefound',()=>{
    const banner=document.createElement('div');banner.className='pt-banner';banner.innerHTML='✨ Nuova versione disponibile. <button class="pt-btn primary" id="pt-update-now">Aggiorna ora</button>';document.body.prepend(banner);
    $('pt-update-now').onclick=()=>location.reload();
  });reg.update().catch(()=>{});}).catch(()=>{});
}
function refreshAll(){hideXpAndGoal();refreshHome();refreshStats();refreshPremium();runSearch();}
function init(){
  addStats();addHub();organizeUI();dynamicMascots();applyPrefs();hideXpAndGoal();showWhatsNew(false);updateBanner();
  const last=[...getShifts()].sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];
  if(last?.type==='Pioggia')say('Ultimo turno sotto la pioggia: spero tu ti sia asciugato! 🌧️','rain');
  if(localStorage.getItem('ta-backup-reminder')==='on'){
    const lastExport=localStorage.getItem('ta-last-export'),age=lastExport?(Date.now()-new Date(lastExport))/86400000:999;
    if(age>30)setTimeout(()=>say('È passato più di un mese dall’ultimo backup esterno.','warning'),1200);
  }
  document.addEventListener('change',e=>{if(e.target.id==='filterMonthHome')setTimeout(refreshAll,50);});
  setInterval(applyPrefs,60000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.TurniProvaCompleta={Pure,refreshAll,proactiveText};
})();
