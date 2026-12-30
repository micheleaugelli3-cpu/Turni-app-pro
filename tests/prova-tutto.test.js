const assert=require('node:assert/strict');
const Pure=require('../prova-tutto.js');
assert.equal(Pure.isHoliday('2026-12-25'),true);
assert.equal(Pure.isHoliday('2026-04-06'),true); // Lunedì dell'Angelo 2026
const p=Pure.premium({date:'2026-12-27',type:'Notte',hours:10},10,{threshold:8,overtime:25,sunday:20,holiday:0,night:10,rain:0});
assert.equal(p.base,100);
assert.equal(Math.round(p.extra),35); // 5 straordinario +20 domenica +10 notte
assert.equal(Pure.validateBackup({data:{shifts:'[{"date":"2026-01-01"}]'}}).ok,true);
assert.equal(Pure.validateBackup({shifts:'non-json'}).ok,false);
console.log('prova-tutto: test superati');
