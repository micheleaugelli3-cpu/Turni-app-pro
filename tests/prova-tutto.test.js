const assert=require('node:assert/strict');
const Pure=require('../turni-core.js');
assert.equal(Pure.isHoliday('2026-12-25'),true);
assert.equal(Pure.isHoliday('2026-04-06'),true); // Lunedì dell'Angelo 2026
const p=Pure.premium({date:'2026-12-27',type:'Notte',hours:10},10,{threshold:8,overtime:25,sunday:20,holiday:0,night:10,rain:0});
assert.equal(p.base,100);
assert.equal(Math.round(p.extra),35); // 5 straordinario +20 domenica +10 notte
assert.equal(Pure.validateBackup({data:{shifts:'[{"date":"2026-01-01","type":"Giorno","hours":8}]'}}).ok,true);
assert.equal(Pure.validateBackup({shifts:'non-json'}).ok,false);

assert.equal(Pure.validateBackup({}).ok,false);
assert.equal(Pure.validateBackup({shifts:[{date:'2026-02-30',type:'Giorno',hours:8}]}).ok,false);
assert.equal(Pure.validateBackup({shifts:[{id:1,date:'2026-01-01',type:'Giorno',hours:8},{id:1,date:'2026-01-02',type:'Notte',hours:8}]}).ok,false);
const normalized=Pure.normalizeBackup({shifts:[{id:1,date:'2026-01-01',type:'Giorno',hours:8}],hourlyRate:12.5,taPinHash:'ignored'});
assert.equal(normalized.ok,true);assert.equal(normalized.data.hourlyRate,'12.5');assert.equal('taPinHash' in normalized.data,false);
const clamped=Pure.premium({date:'2026-01-05',type:'Giorno',hours:30},10,{threshold:-1,overtime:999,sunday:0,holiday:0,night:0,rain:0});
assert.equal(clamped.base,240);assert.equal(clamped.extra,480);
assert.equal(Pure.validDateKey('2026-04-06'),true);

assert.equal(Pure.validatePayslip({month:'2026-12',gross:2000,deduct:500,net:1500}).ok,true);
assert.equal(Pure.validatePayslip({month:'2026-12',gross:2000,deduct:500,net:1700}).ok,false);
assert.equal(Pure.normalizeBackup({shifts:[], 'ta-user-name':'  Luca  '}).data['ta-user-name'],'Luca');
console.log('prova-tutto: test superati');
