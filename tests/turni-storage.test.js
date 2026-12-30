const assert=require('node:assert/strict');
const {create}=require('../turni-storage.js');
const mem=new Map();const fake={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>mem.set(k,String(v))};
const s=create(fake);s.save('a',[1,2]);assert.deepEqual(s.loadArray('a'),[1,2]);
mem.set('bad','{');assert.deepEqual(s.loadArray('bad',[]),[]);assert.deepEqual(s.loadObject('bad',{}),{});
assert.deepEqual(s.capture(['a','missing']),{a:'[1,2]'});
console.log('turni-storage: test superati');
