/* TurniApp Pro — lettura campi busta paga (funzioni pure, testabili). */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else{root.TurniPayslip=api;Object.assign(root,api);}})(typeof self!=='undefined'?self:this,function(){
'use strict';
    function parseItalianNumber(v){ if(v==null)return null; const n=Number(String(v).replace(/\./g,'').replace(',','.').replace(/[^0-9.-]/g,'')); return Number.isFinite(n)?n:null; }
    function firstAmountAfter(text, labels){
        for(const label of labels){
            const re=new RegExp(label+'[\\s\\S]{0,100}?([0-9]{1,3}(?:\\.[0-9]{3})*,[0-9]{2}|[0-9]+,[0-9]{2})','i');
            const m=text.match(re); if(m) return parseItalianNumber(m[1]);
        } return null;
    }
    function firstNumberAfter(text, label){ const re=new RegExp(label+'[\\s\\S]{0,500}?([0-9]{1,4}(?:,[0-9]{1,2})?)','i');const m=text.match(re);return m?parseItalianNumber(m[1]):null; }
    function firstDecimalOnMatchingLine(text, pattern){const line=text.split(/\n/).find(x=>pattern.test(x));if(!line)return null;const m=line.match(/([0-9]{1,4},[0-9]{2})/);return m?parseItalianNumber(m[1]):null;}
    function moneyFromLine(text, pattern){const line=text.split(/\n/).find(x=>pattern.test(x));if(!line)return null;const a=[...line.matchAll(/([0-9]{1,3}(?:\.[0-9]{3})*,[0-9]{2}|[0-9]+,[0-9]{2})/g)].map(m=>parseItalianNumber(m[1]));return a.length?a[a.length-1]:null;}
    function rowAmounts(lines, pattern, offset=1){
        const indices=lines.map((x,i)=>pattern.test(x)?i:-1).filter(i=>i>=0); if(!indices.length)return [];
        for(const idx of indices){ for(let j=idx;j<=Math.min(lines.length-1,idx+offset);j++){
            const a=[...lines[j].matchAll(/([0-9]{1,3}(?:\.[0-9]{3})*,[0-9]{2}|[0-9]+,[0-9]{2})/g)].map(m=>parseItalianNumber(m[1]));
            if(a.length)return a;
        }} return [];
    }
    function extractPayslipFields(text){
        const t=text.replace(/\u00a0/g,' ').replace(/\r/g,'\n');
        const lines=t.split(/\n/).map(x=>x.trim()).filter(Boolean);
        const totals=rowAmounts(lines,/TOTALE COMPETENZE/i,2);
        const taxRow=rowAmounts(lines,/^MESE\b/i,1);
        const contribRow=rowAmounts(lines,/TRATTENUTE\s+[0-9]/i,1);
        const gross=totals.length?totals[0]:firstAmountAfter(t,['TOTALE COMPETENZE']);
        const deduct=totals.length>1?totals[1]:firstAmountAfter(t,['TOTALE TRATTENUTE']);
        const net=totals.length?totals[totals.length-1]:firstAmountAfter(t,['NETTO A PAGARE']);
        const taxable=taxRow.length?taxRow[0]:firstAmountAfter(t,['IMPONIBILE LORDO']);
        const irpef=taxRow.length?taxRow[taxRow.length-1]:firstAmountAfter(t,['IMPOSTA NETTA']);
        const contrib=contribRow.length?contribRow[contribRow.length-1]:firstAmountAfter(t,['TOT\\.? CONTRIBUTI','TOTALE CONTRIBUTI']);
        const ordinary=firstNumberAfter(t,'ORE/GIORNI ORDINARI') ?? firstNumberAfter(t,'ORE LAVORATE') ?? firstNumberAfter(t,'ORE LAV\\.');
        const night=firstDecimalOnMatchingLine(t,/MAGG\.?\s*LAV\.?\s*NOTT|MAGG\.?NOTT/i) ?? firstNumberAfter(t,'MAGG\\.?NOTT');
        const premiumLines=t.split(/\n/).filter(x=>/^\s*C\s+\d+\s+\d{4}/i.test(x) && /MAGG\.|MAGGIORAZ|IND\.CANT|LAV\.DOMEN/i.test(x));
        const premiums=premiumLines.map(x=>{const a=[...x.matchAll(/([0-9]{1,3}(?:\.[0-9]{3})*,[0-9]{2}|[0-9]+,[0-9]{2})/g)].map(m=>parseItalianNumber(m[1]));return a.length?a[a.length-1]:0;}).reduce((a,b)=>a+b,0);
        const monthMatch=t.match(/PERIODO RETRIBUZIONE\s*([A-ZÀ-Ù]+)\s*(20\d{2})/i)||t.match(/MESE DI:\s*([A-ZÀ-Ù]+)\s*(20\d{2})/i);
        const months={GENNAIO:'01',FEBBRAIO:'02',MARZO:'03',APRILE:'04',MAGGIO:'05',GIUGNO:'06',LUGLIO:'07',AGOSTO:'08',SETTEMBRE:'09',OTTOBRE:'10',NOVEMBRE:'11',DICEMBRE:'12'};
        const month=monthMatch?(monthMatch[2]+'-'+(months[monthMatch[1].toUpperCase()]||'01')):new Date().toISOString().slice(0,7);
        return {month,gross,deduct,net,taxable,irpef,contrib,ordinary,night,premiums,notes:premiumLines.join('\n')};
    }
return {parseItalianNumber,firstAmountAfter,firstNumberAfter,firstDecimalOnMatchingLine,moneyFromLine,rowAmounts,extractPayslipFields};
});
