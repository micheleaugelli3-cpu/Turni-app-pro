/* TurniApp Pro — nucleo puro condiviso: date, maggiorazioni, backup, buste paga. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TurniCore=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
const Pure={
  dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');},
  parseDate(s){return new Date(String(s)+'T12:00:00');},
  easter(year){const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;return new Date(year,month-1,day);},
  isHoliday(key){const d=Pure.parseDate(key),md=key.slice(5);const fixed=['01-01','01-06','04-25','05-01','06-02','08-15','11-01','12-08','12-25','12-26'];if(fixed.includes(md))return true;const e=Pure.easter(d.getFullYear());e.setDate(e.getDate()+1);return Pure.dateKey(e)===key;},
  premium(shift,rate,cfg){
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));const hours=clamp(shift.hours,0,24),safeRate=Math.max(0,Number(rate)||0),base=hours*safeRate,d=Pure.parseDate(shift.date);cfg={threshold:clamp(cfg.threshold,0,24),overtime:clamp(cfg.overtime,0,200),sunday:clamp(cfg.sunday,0,200),holiday:clamp(cfg.holiday,0,200),night:clamp(cfg.night,0,200),rain:clamp(cfg.rain,0,200)};let extra=0;const parts=[];
    const add=(label,amount)=>{if(amount>0.004){extra+=amount;parts.push(label+' € '+amount.toFixed(2).replace('.',','));}};
    add('Straordinario',Math.max(0,hours-cfg.threshold)*safeRate*cfg.overtime/100);
    if(d.getDay()===0)add('Domenica',hours*safeRate*cfg.sunday/100);
    if(Pure.isHoliday(shift.date))add('Festivo',hours*safeRate*cfg.holiday/100);
    if(shift.type==='Notte')add('Notte extra',hours*safeRate*cfg.night/100);
    if(shift.type==='Pioggia')add('Pioggia extra',hours*safeRate*cfg.rain/100);
    return {base,extra,total:base+extra,parts};
  },
  backupKeys:['shifts','plannedShifts','savedPayslips','savedDocuments','hourlyRate','nightHourlyRate','rainHourlyRate','ta-premium-config','ta-shift-templates','ta-theme','ta-accent','ta-character','ta-animations','ta-movement','ta-visible','ta-field-mode','ta-large-text','ta-auto-theme','ta-backup-reminder','ta-last-export','ta-user-name'],
  validDateKey(v){return /^\d{4}-\d{2}-\d{2}$/.test(String(v||''))&&Pure.dateKey(Pure.parseDate(v))===v;},
  normalizeBackup(obj){
    if(!obj||typeof obj!=='object'||Array.isArray(obj))return {ok:false,error:'Il file non contiene un oggetto backup valido.'};
    const raw=(obj.data&&typeof obj.data==='object'&&!Array.isArray(obj.data))?obj.data:obj;
    const data={};let recognized=0;
    for(const key of Pure.backupKeys){
      if(!(key in raw))continue;recognized++;
      let v=raw[key];
      if(['shifts','plannedShifts','savedPayslips','savedDocuments','ta-shift-templates'].includes(key)){
        if(typeof v==='string'){try{v=JSON.parse(v);}catch(e){return {ok:false,error:'Sezione '+key+' non leggibile.'};}}
        if(!Array.isArray(v))return {ok:false,error:'Sezione '+key+' non valida.'};
        if(key==='shifts'){
          const ids=new Set();
          for(const x of v){
            if(!x||typeof x!=='object'||!Pure.validDateKey(x.date)||!['Giorno','Notte','Pioggia'].includes(x.type)||!(Number(x.hours)>0&&Number(x.hours)<=24))return {ok:false,error:'Un turno nel backup non è valido.'};
            if(x.id!=null){if(ids.has(String(x.id)))return {ok:false,error:'ID turno duplicato nel backup.'};ids.add(String(x.id));}
          }
        }
        if(key==='plannedShifts')for(const x of v)if(!x||!Pure.validDateKey(x.date)||!['Giorno','Notte','Pioggia'].includes(x.type))return {ok:false,error:'Un turno pianificato nel backup non è valido.'};
        if(key==='savedPayslips')for(const x of v)if(!x||!/^\d{4}-\d{2}$/.test(String(x.month||'')))return {ok:false,error:'Una busta paga nel backup non è valida.'};
        data[key]=JSON.stringify(v);
      }else if(['hourlyRate','nightHourlyRate','rainHourlyRate'].includes(key)){
        const n=Number(v);if(!Number.isFinite(n)||n<0||n>1000)return {ok:false,error:'Tariffa non valida nel backup.'};data[key]=String(n);
      }else if(key==='ta-user-name'){
        if(typeof v!=='string')return {ok:false,error:'Nome non valido nel backup.'};data[key]=v.trim().slice(0,40);
      }else{
        if(typeof v!=='string')return {ok:false,error:'Valore '+key+' non valido.'};data[key]=v;
      }
    }
    if(!recognized||!('shifts' in data))return {ok:false,error:'Backup senza turni o sezioni riconosciute.'};
    return {ok:true,data,keys:Object.keys(data).length,shifts:JSON.parse(data.shifts).length};
  },
  validateBackup(obj){const r=Pure.normalizeBackup(obj);return r.ok?{ok:true,shifts:r.shifts,keys:r.keys}:r;},
  validatePayslip(d){
    const warnings=[];const num=v=>v==null||v===''?null:Number(v);
    const gross=num(d.gross),deduct=num(d.deduct),net=num(d.net);
    if(gross===null)warnings.push('competenze lorde mancanti');
    if(net===null)warnings.push('netto mancante');
    if(gross!==null&&deduct!==null&&net!==null&&Math.abs((gross-deduct)-net)>1)warnings.push('lordo meno trattenute non coincide col netto');
    if(net!==null&&gross!==null&&net>gross)warnings.push('netto maggiore del lordo');
    if(!/^\d{4}-\d{2}$/.test(String(d.month||'')))warnings.push('mese non riconosciuto');
    return {ok:warnings.length===0,warnings};
  },
  icsDate(key){return String(key).replaceAll('-','');}
};
return Pure;
});
