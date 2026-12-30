/* TurniApp Pro — pianificazione, documenti, buste paga UI e statistiche. */
    // TurniApp Pro 6.0 - moduli aggiuntivi, compatibili con i dati della 5.0
    const loadArray = (key) => { try { const v=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(v)?v:[]; } catch(e){ return []; } };
    let plannedShifts = loadArray('plannedShifts');
    let savedDocuments = loadArray('savedDocuments');
    function money(n){ return '€ '+Number(n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2}); }
    function selectedMonth(){ return document.getElementById('filterMonthHome').value || new Date().toISOString().slice(0,7); }
    function switchTab(tab){
        ['home','calendar','stats','settings'].forEach(t=>{
            const v=document.getElementById('view-'+t), b=document.getElementById('nav-btn-'+t);
            if(v) v.classList.toggle('hidden',t!==tab);
            if(b) b.className='flex flex-col items-center '+(t===tab?'text-indigo-600':'text-slate-400');
        });
        if(tab==='stats'){ renderStats(); renderPayslips(); }
        if(tab==='settings'){ renderPlanned(); renderDocuments(); }
        if(tab==='calendar') renderApp();
        window.scrollTo({top:0,behavior:'smooth'});
    }
    function renderStats(){
        const month=selectedMonth(), current=shifts.filter(x=>x.date && x.date.startsWith(month));
        const total=current.reduce((a,x)=>a+Number(x.hours||0)*getRate(x.type),0);
        const yearSel=document.getElementById('statsYear'), year=new Date().getFullYear();
        if(!yearSel.options.length){ for(let y=year-3;y<=year+1;y++){let o=document.createElement('option');o.value=y;o.textContent=y;if(y===year)o.selected=true;yearSel.appendChild(o);} }
        const y=Number(yearSel.value||year), ys=shifts.filter(x=>x.date&&x.date.startsWith(String(y)));
        const yHours=ys.reduce((a,x)=>a+Number(x.hours||0),0), yMoney=ys.reduce((a,x)=>a+Number(x.hours||0)*getRate(x.type),0);
        document.getElementById('yearHours').textContent=yHours.toLocaleString('it-IT')+' h';
        document.getElementById('yearEarnings').textContent=money(yMoney);
        const months=Array.from({length:12},(_,i)=>{const key=`${y}-${String(i+1).padStart(2,'0')}`;return {name:new Date(y,i,1).toLocaleDateString('it-IT',{month:'short'}),value:ys.filter(x=>x.date.startsWith(key)).reduce((a,x)=>a+Number(x.hours||0)*getRate(x.type),0)};});
        const max=Math.max(1,...months.map(m=>m.value));
        document.getElementById('yearChart').innerHTML=months.map(m=>`<div class="flex items-center gap-2 text-xs"><span class="w-8 text-slate-500">${m.name}</span><div class="flex-1 h-3 bg-slate-100 rounded overflow-hidden"><div class="h-full bg-indigo-500 rounded" style="width:${m.value/max*100}%"></div></div><span class="w-20 text-right font-medium">${money(m.value)}</span></div>`).join('');
        const types=['Giorno','Notte','Pioggia'];
        document.getElementById('typeStats').innerHTML=types.map(t=>{const a=ys.filter(x=>x.type===t),h=a.reduce((z,x)=>z+Number(x.hours||0),0);return `<div class="flex justify-between"><span>${t}: ${a.length} turni</span><b>${h} h · ${money(h*getRate(t))}</b></div>`}).join('');
    }
    function printMonthlyReport(){
        const m=selectedMonth(), rows=shifts.filter(x=>x.date&&x.date.startsWith(m)).sort((a,b)=>a.date.localeCompare(b.date));
        const hours=rows.reduce((a,x)=>a+Number(x.hours||0),0);
        const w=window.open('','_blank'); if(!w){alert('Consenti i popup per generare il report.');return;}
        const body=rows.map(x=>`<tr><td>${escapeHTML(x.date)}</td><td>${escapeHTML(x.type)}</td><td>${Number(x.hours)}</td><td>${escapeHTML(x.cantiere||'')}</td><td>${escapeHTML(x.notes||'')}</td></tr>`).join('');
        w.document.write(`<!doctype html><html lang="it"><meta charset="utf-8"><title>Report Turni ${m}</title><style>body{font:14px Arial;padding:24px;color:#222}h1{font-size:22px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ccc;padding:7px;text-align:left}th{background:#eee}.sum{margin-top:18px;font-weight:bold}</style><h1>TurniApp Pro - Report ${m}</h1><p>Riepilogo dei turni registrati</p><table><thead><tr><th>Data</th><th>Tipo</th><th>Ore</th><th>Cantiere</th><th>Note</th></tr></thead><tbody>${body}</tbody></table><p class="sum">Turni: ${rows.length} · Ore totali: ${hours}</p><script>window.onload=()=>window.print()<\/script></html>`);w.document.close();
    }
    function savePlannedShift(){
        const date=document.getElementById('planDate').value,type=document.getElementById('planType').value,note=document.getElementById('planNote').value.trim();
        if(!date){alert('Seleziona una data.');return;}
        plannedShifts.push({id:Date.now(),date,type,note});localStorage.setItem('plannedShifts',JSON.stringify(plannedShifts));document.getElementById('planNote').value='';renderPlanned();
    }
    function deletePlanned(id){plannedShifts=plannedShifts.filter(x=>x.id!==id);localStorage.setItem('plannedShifts',JSON.stringify(plannedShifts));renderPlanned();}
    window.syncPlannedShifts=function(arr){plannedShifts=Array.isArray(arr)?arr:[];localStorage.setItem('plannedShifts',JSON.stringify(plannedShifts));renderPlanned();};
    function promotePlanned(id){const p=plannedShifts.find(x=>x.id===id);if(!p)return;document.getElementById('shiftDate').value=p.date;document.getElementById('shiftType').value=p.type;document.getElementById('shiftCantiere').value=p.note||'';switchTab('calendar');}
    function renderPlanned(){
        const el=document.getElementById('plannedList');if(!el)return;
        el.innerHTML=plannedShifts.sort((a,b)=>a.date.localeCompare(b.date)).map(p=>`<div class="flex items-center justify-between border rounded-lg p-2"><span><b>${escapeHTML(p.date)}</b> · ${escapeHTML(p.type)} ${escapeHTML(p.note||'')}</span><span class="flex gap-2"><button onclick="promotePlanned(${p.id})" class="text-indigo-600">Usa</button><button onclick="deletePlanned(${p.id})" class="text-red-600">✕</button></span></div>`).join('')||'<p class="text-slate-400">Nessun turno pianificato.</p>';
    }
    async function requestNotifications(){
        if(!('Notification' in window)){alert('Notifiche non supportate da questo browser.');return;}
        const permission=await Notification.requestPermission();alert(permission==='granted'?'Notifiche abilitate. Usa “Verifica promemoria” per controllare i turni imminenti.':'Permesso notifiche non concesso.');
    }
    function notifyUpcoming(){
        if(!('Notification' in window)||Notification.permission!=='granted'){alert('Prima attiva le notifiche.');return;}
        const today=new Date();today.setHours(0,0,0,0);const tomorrow=new Date(today);tomorrow.setDate(today.getDate()+1);
        const upcoming=plannedShifts.filter(p=>{const d=new Date(p.date+'T00:00:00');return d.getTime()===tomorrow.getTime();});
        if(!upcoming.length){alert('Nessun turno pianificato per domani.');return;}
        upcoming.forEach(p=>new Notification('TurniApp Pro · Turno domani',{body:`${p.type}${p.note?' · '+p.note:''}`})); 
    }
    function saveDocument(){
        const f=document.getElementById('docInput').files[0];if(!f)return alert('Scegli prima un file.');
        if(f.size>1500000)return alert('File troppo grande: massimo 1,5 MB per documento.');
        const reader=new FileReader();reader.onload=()=>{savedDocuments.push({id:Date.now(),name:f.name,type:f.type,data:reader.result,date:new Date().toLocaleDateString('it-IT')});try{localStorage.setItem('savedDocuments',JSON.stringify(savedDocuments));renderDocuments();document.getElementById('docInput').value='';}catch(e){alert('Memoria del browser piena. Esporta o rimuovi alcuni documenti.');}};reader.readAsDataURL(f);
    }
    function renderDocuments(){
        const el=document.getElementById('documentList');if(!el)return;
        el.innerHTML=savedDocuments.map(d=>`<div class="flex items-center justify-between border rounded-lg p-2 gap-2"><a class="text-indigo-700 underline min-w-0 truncate" href="${d.data}" target="_blank" rel="noopener">${escapeHTML(d.name)}</a><button onclick="deleteDocument(${d.id})" class="text-red-600">Elimina</button></div>`).join('')||'<p class="text-slate-400">Nessun documento salvato.</p>';
    }
    function deleteDocument(id){if(!confirm('Eliminare questo documento?'))return;savedDocuments=savedDocuments.filter(d=>d.id!==id);localStorage.setItem('savedDocuments',JSON.stringify(savedDocuments));renderDocuments();}
    let savedPayslips = loadArray('savedPayslips');
    // Campi busta paga: modulo turni-payslip.js (funzioni pure testate).
    function withTimeout(promise,ms,message){return Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error(message)),ms))]);}
    async function readPayslip(file){
        if(!file)return;if(window.TurniAssistant)TurniAssistant.react('reading');const status=document.getElementById('payslipStatus');const review=document.getElementById('payslipReview');review.classList.add('hidden');status.textContent='Lettura del documento in corso…';
        try{
            let text='';
            if(file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')){
                if(!window.pdfjsLib)throw new Error('Lettore PDF non caricato. Controlla la connessione e riprova.');
                pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                const data=await file.arrayBuffer(),pdf=await withTimeout(pdfjsLib.getDocument({data}).promise,45000,'Tempo scaduto aprendo il PDF. Riprova con connessione stabile o carica una foto nitida.');
                for(let i=1;i<=pdf.numPages;i++){
                    const page=await pdf.getPage(i),content=await page.getTextContent();
                    const grouped={};
                    content.items.forEach(item=>{const y=Math.round(item.transform?.[5]||0);(grouped[y]||(grouped[y]=[])).push(item);});
                    let pageText=Object.keys(grouped).sort((a,b)=>Number(b)-Number(a)).map(y=>grouped[y].sort((a,b)=>(a.transform?.[4]||0)-(b.transform?.[4]||0)).map(x=>x.str).join(' ')).join('\n');
                    if(pageText.replace(/\s/g,'').length<35){
                        if(!window.Tesseract)throw new Error('OCR non disponibile per questo PDF scannerizzato.');
                        const vp=page.getViewport({scale:1.7}),canvas=document.createElement('canvas');canvas.width=vp.width;canvas.height=vp.height;await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
                        const result=await withTimeout(Tesseract.recognize(canvas,'ita+eng'),90000,'Tempo scaduto durante OCR. Riprova o carica una foto nitida.');pageText=result.data.text;
                    }
                    text+='\n'+pageText;
                    status.textContent=`Lettura pagina ${i} di ${pdf.numPages}…`;
                }
            }else if(file.type.startsWith('image/')){
                if(!window.Tesseract)throw new Error('Motore OCR non caricato. Controlla la connessione e riprova.');
                const result=await withTimeout(Tesseract.recognize(file,'ita+eng',{logger:m=>{if(m.status==='recognizing text')status.textContent='Riconoscimento testo '+Math.round((m.progress||0)*100)+'%…';}}),90000,'Tempo scaduto durante OCR. Riprova con una foto più nitida.');text=result.data.text;
            }else throw new Error('Formato non supportato. Carica PDF, JPG o PNG.');
            const d=extractPayslipFields(text);document.getElementById('psMonth').value=d.month;
            const map={psNet:d.net,psGross:d.gross,psDeduct:d.deduct,psTaxable:d.taxable,psIrpef:d.irpef,psContrib:d.contrib,psOrdinary:d.ordinary,psNight:d.night,psPremium:d.premiums};
            Object.entries(map).forEach(([id,v])=>document.getElementById(id).value=v==null?'':Number(v.toFixed(2)));
            document.getElementById('psNotes').value=d.notes||'Nessuna voce di maggiorazione riconosciuta automaticamente.';
            review.classList.remove('hidden');status.textContent='Lettura completata: controlla e correggi i campi evidenziati prima di salvare.';if(window.TurniAssistant)TurniAssistant.react('read-done');
        }catch(e){status.textContent='Non sono riuscito a leggere il documento: '+e.message;}
    }
    function savePayslip(){
        const val=id=>{const x=document.getElementById(id).value;return x===''?null:Number(x);};
        const rec={id:Date.now(),month:document.getElementById('psMonth').value||new Date().toISOString().slice(0,7),net:val('psNet'),gross:val('psGross'),deduct:val('psDeduct'),taxable:val('psTaxable'),irpef:val('psIrpef'),contrib:val('psContrib'),ordinary:val('psOrdinary'),night:val('psNight'),premiums:val('psPremium'),notes:document.getElementById('psNotes').value};
        const hasValues=[rec.net,rec.gross,rec.deduct,rec.taxable,rec.irpef,rec.contrib,rec.ordinary,rec.night,rec.premiums].some(v=>v!==null) || Boolean(rec.notes.trim());
        if(!hasValues)return alert('Non ci sono dati da salvare. Inserisci almeno un importo, un numero di ore o una nota.');
        savedPayslips=savedPayslips.filter(x=>x.month!==rec.month);savedPayslips.push(rec);
        try{localStorage.setItem('savedPayslips',JSON.stringify(savedPayslips));renderPayslips();document.getElementById('payslipStatus').textContent='Busta paga salvata. Puoi correggere o sostituire il mese caricando di nuovo il cedolino.';}
        catch(e){alert('Memoria piena. Esporta il backup e libera spazio.');}
    }
    function renderPayslips(){const el=document.getElementById('payslipList');if(!el)return;el.innerHTML=savedPayslips.sort((a,b)=>b.month.localeCompare(a.month)).map(x=>`<div class="border rounded-lg p-2 space-y-1"><div class="flex justify-between"><b>${escapeHTML(x.month)}</b><b>${x.net==null?'Netto non letto':money(x.net)}</b></div><div class="text-slate-500">Competenze ${x.gross==null?'—':money(x.gross)} · Trattenute ${x.deduct==null?'—':money(x.deduct)} · IRPEF ${x.irpef==null?'—':money(x.irpef)}</div><button onclick="deletePayslip(${x.id})" class="text-red-600">Elimina</button></div>`).join('')||'<p class="text-slate-400">Nessuna busta paga salvata.</p>';}
    function deletePayslip(id){if(!confirm('Eliminare questa busta paga?'))return;savedPayslips=savedPayslips.filter(x=>x.id!==id);localStorage.setItem('savedPayslips',JSON.stringify(savedPayslips));renderPayslips();}


    // TurniApp Pro 6.2 — confronto mensile turni / cedolino.
    function comparisonForMonth(month){
        const monthShifts = shifts.filter(s => s.date && s.date.startsWith(month));
        const workedHours = monthShifts.reduce((a,s) => a + Number(s.hours || 0), 0);
        const estimated = monthShifts.reduce((a,s) => a + Number(s.hours || 0) * getRate(s.type), 0);
        const slip = savedPayslips.find(p => p.month === month) || null;
        const hasSlipHours = slip && (slip.ordinary != null || slip.night != null);
        const slipHours = hasSlipHours ? Number(slip.ordinary || 0) + Number(slip.night || 0) : null;
        return {month, monthShifts, workedHours, estimated, slip, slipHours,
            hourDelta: slipHours == null ? null : workedHours - slipHours,
            netDelta: slip && slip.net != null ? estimated - Number(slip.net) : null};
    }
    function renderPayComparison(){
        const select = document.getElementById('comparisonMonth');
        const summary = document.getElementById('comparisonSummary');
        const warnings = document.getElementById('comparisonWarnings');
        if(!select || !summary || !warnings) return;
        const months = [...new Set([...shifts.map(s => s.date && s.date.slice(0,7)),
            ...savedPayslips.map(p => p.month)].filter(Boolean))].sort().reverse();
        const previous = select.value;
        select.innerHTML = months.map(m => `<option value="${escapeHTML(m)}">${escapeHTML(m)}</option>`).join('');
        if(months.includes(previous)) select.value = previous;
        else if(months.includes(selectedMonth())) select.value = selectedMonth();
        if(!select.value){
            summary.innerHTML = '<p class="col-span-2 text-slate-500">Registra un turno o salva una busta paga per iniziare.</p>';
            warnings.innerHTML = ''; return;
        }
        const d = comparisonForMonth(select.value), p = d.slip;
        const fh = v => v == null ? 'Non disponibile' : Number(v).toLocaleString('it-IT',{maximumFractionDigits:2})+' h';
        const fe = v => v == null ? 'Non disponibile' : money(v);
        const card = (label,value) => `<div class="bg-slate-50 rounded-lg p-3"><div class="text-[11px] text-slate-500">${label}</div><b>${value}</b></div>`;
        summary.innerHTML = card('Ore dai turni',fh(d.workedHours)) +
            card('Ore da busta paga',fh(d.slipHours)) +
            card('Guadagno stimato',fe(d.estimated)) +
            card('Netto pagato',fe(p ? p.net : null));
        const notes = [];
        if(!p) notes.push('🟠 Nessuna busta paga salvata per questo mese.');
        else if(d.slipHours == null) notes.push('🟠 Ore del cedolino non disponibili: controlla e inserisci le ore ordinarie/notturne nella scheda busta paga.');
        else if(Math.abs(d.hourDelta) > 0.01) notes.push(`🔴 Differenza ore: ${d.hourDelta > 0 ? '+' : ''}${d.hourDelta.toLocaleString('it-IT',{maximumFractionDigits:2})} h (turni meno cedolino). Verifica il periodo e le voci.`);
        else notes.push('🟢 Le ore confrontabili coincidono.');
        if(p && p.net != null) notes.push(`ℹ️ Differenza stima turni - netto: ${money(d.netDelta)}. Non indica da sola un errore di paga.`);
        warnings.innerHTML = notes.map(n=>`<p>${n}</p>`).join('');
    }
    function printComparisonReport(){
        const month = document.getElementById('comparisonMonth')?.value;
        if(!month) return alert('Non ci sono mesi da confrontare.');
        const d = comparisonForMonth(month);
        const fmt = v => v == null ? 'Non disponibile' : Number(v).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
        const rows = d.monthShifts.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(s =>
            `<tr><td>${escapeHTML(s.date)}</td><td>${escapeHTML(s.type || '')}</td><td>${fmt(Number(s.hours||0))}</td><td>${escapeHTML(s.cantiere || '—')}</td></tr>`).join('');
        const w = window.open('', '_blank');
        if(!w) return alert('Consenti le finestre popup per generare il report.');
        const slipHours = d.slipHours == null ? 'Non disponibili' : fmt(d.slipHours)+' h';
        w.document.open();
        w.document.write(`<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Report ore ${escapeHTML(month)}</title>
        <style>body{font:14px Arial,sans-serif;margin:28px;color:#222}h1{font-size:21px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #bbb;padding:7px;text-align:left}th{background:#eee}.box{padding:10px;border:1px solid #bbb;margin:8px 0}small{color:#555}@media print{button{display:none}}</style></head><body>
        <h1>TurniApp Pro — Report ore lavorate</h1><p>Mese: <b>${escapeHTML(month)}</b></p>
        <div class="box">Ore registrate dai turni: <b>${fmt(d.workedHours)} h</b><br>Ore da cedolino (ordinarie + notturne): <b>${slipHours}</b><br>Differenza ore: <b>${d.hourDelta==null?'Non calcolabile':fmt(d.hourDelta)+' h'}</b></div>
        <h2>Turni registrati</h2><table><thead><tr><th>Data</th><th>Tipo turno</th><th>Ore</th><th>Cantiere / Luogo</th></tr></thead><tbody>${rows||'<tr><td colspan="4">Nessun turno registrato</td></tr>'}</tbody></table>
        <p><small>Report riepilogativo delle ore. Verificare che il periodo e le voci orarie del cedolino siano confrontabili con i turni registrati.</small></p>
        <button onclick="window.print()">Stampa / Salva come PDF</button><script>window.onload=()=>window.print()<\/script></body></html>`);
        w.document.close();
    }
    const renderStats62 = renderStats;
    renderStats = function(){ renderStats62(); renderPayComparison(); };

    // Migrazione e salvataggio automatico locale: gli export rimangono disponibili anche offline.
    const originalSaveAndRender=saveAndRender;
    saveAndRender=function(){originalSaveAndRender();if(!document.getElementById('view-stats').classList.contains('hidden'))renderStats();};
    document.getElementById('planDate').value=new Date().toISOString().slice(0,10);
    renderApp();
