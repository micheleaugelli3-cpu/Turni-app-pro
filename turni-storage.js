/* TurniApp Pro — accesso sicuro a localStorage (modulo testabile). */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TurniStorage=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
function create(storage){
  const load=(k,f)=>{try{const v=JSON.parse(storage.getItem(k));return v??f;}catch(e){return f;}};
  const save=(k,v)=>storage.setItem(k,JSON.stringify(v));
  const loadArray=(k,f=[])=>{const v=load(k,f);return Array.isArray(v)?v:f;};
  const loadObject=(k,f={})=>{const v=load(k,f);return v&&typeof v==='object'&&!Array.isArray(v)?v:f;};
  const capture=keys=>{const d={};(keys||[]).forEach(k=>{const v=storage.getItem(k);if(v!==null)d[k]=v;});return d;};
  return {load,save,loadArray,loadObject,capture};
}
return {create};
});
