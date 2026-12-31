// TurniApp Pro — accesso colleghi senza carta e senza email note in anticipo.
// Flusso: collega chiede con nome+email -> Michele approva in /__admin -> codice personale.
// Dati richieste/approvati in KV ACCESS_KV. Michele entra con INVITE_CODES (env).
async function sha(text){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function envCodes(env){return String(env.INVITE_CODES||'').split(',').map(s=>s.trim()).filter(Boolean).map(p=>{const i=p.lastIndexOf(':');return{email:p.slice(0,i).toLowerCase(),code:p.slice(i+1),name:'Michele'};});}
async function allCodes(env){
  let list=envCodes(env);
  if(env.ACCESS_KV){const raw=await env.ACCESS_KV.get('approved');if(raw){try{list=list.concat(JSON.parse(raw));}catch(e){}}}
  return list;
}
async function tokenFor(c,env){return sha(c.email+':'+c.code+':'+(env.ACCESS_SECRET||''));}
async function currentUser(request,env){
  const m=(request.headers.get('Cookie')||'').match(/(?:^|;\s*)ta_access=([a-f0-9]{64})/);if(!m)return null;
  for(const c of await allCodes(env)){if(m[1]===await tokenFor(c,env))return c;}
  return null;
}
const esc=s=>String(s||'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function page(title,body,status=200){
  return new Response(`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{font-family:system-ui,sans-serif;background:linear-gradient(180deg,#e8eef7,#f6f8fc);color:#12233d;margin:0;padding:20px}main{max-width:520px;margin:6vh auto;background:#fff;border-radius:24px;padding:24px;box-shadow:0 16px 40px #0f2a4a22}input,button{width:100%;box-sizing:border-box;padding:14px;border-radius:13px;border:1px solid #cbd5e1;font-size:16px;margin-top:10px}button{background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;border:0;font-weight:700}.ghost{background:#e2e8f0;color:#12233d}.err{color:#dc2626}.ok{color:#15803d}.row{border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-top:10px}.row button{width:auto;padding:9px 14px;margin-right:8px}a{color:#ea580c;font-weight:700}</style></head>
<body><main>${body}</main></body></html>`,{status,headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}});
}
function loginPage(msg='',cls='err'){
  return page('TurniApp Pro · Accesso',`<h1>🔐 TurniApp Pro</h1>
<p>Accesso riservato ai colleghi di Michele.</p>${msg?`<p class="${cls}">${esc(msg)}</p>`:''}
<h3>Hai già il codice?</h3>
<form method="POST" action="/__accesso"><input name="email" type="email" required placeholder="La tua email"><input name="code" type="password" required placeholder="Codice invito" autocomplete="current-password"><button>Entra</button></form>
<h3>Non hai ancora accesso?</h3>
<form method="POST" action="/__richiedi"><input name="name" required placeholder="Il tuo nome"><input name="email" type="email" required placeholder="La tua email"><button class="ghost">Richiedi accesso a Michele</button></form>`,msg&&cls==='err'?401:200);
}
async function kvList(env,key){if(!env.ACCESS_KV)return[];const raw=await env.ACCESS_KV.get(key);try{return raw?JSON.parse(raw):[];}catch(e){return[];}}
async function kvSave(env,key,val){if(env.ACCESS_KV)await env.ACCESS_KV.put(key,JSON.stringify(val));}
function newCode(){const a=new Uint8Array(9);crypto.getRandomValues(a);return btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');}
export default{
  async fetch(request,env){
    const url=new URL(request.url);
    const invite=url.searchParams.get('invito');
    if(invite){
      const email=(url.searchParams.get('email')||'').toLowerCase();
      const found=(await allCodes(env)).find(c=>c.code===invite&&(!email||c.email===email));
      if(found)return new Response(null,{status:302,headers:{location:'/', 'set-cookie':`ta_access=${await tokenFor(found,env)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`}});
      return loginPage('Link di invito non valido o revocato.');
    }
    if(url.pathname==='/__richiedi'&&request.method==='POST'){
      const f=await request.formData();
      const name=String(f.get('name')||'').trim().slice(0,60);
      const email=String(f.get('email')||'').trim().toLowerCase();
      if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return loginPage('Scrivi nome ed email validi.');
      const approved=await kvList(env,'approved');
      if(approved.some(c=>c.email===email))return loginPage('Sei già approvato: entra con il tuo codice, oppure chiedi a Michele di rimandartelo.','ok');
      let pending=await kvList(env,'pending');
      if(!pending.some(p=>p.email===email)){pending.push({name,email,at:new Date().toISOString()});await kvSave(env,'pending',pending);}
      return loginPage('Richiesta inviata a Michele ✅ Appena approva, ti darà il tuo codice personale.','ok');
    }
    if(url.pathname==='/__accesso'&&request.method==='POST'){
      const f=await request.formData();
      const email=String(f.get('email')||'').trim().toLowerCase();
      const code=String(f.get('code')||'').trim();
      const found=(await allCodes(env)).find(c=>c.email===email&&c.code===code);
      if(!found)return loginPage('Email o codice non riconosciuti. Se non hai ancora accesso, richiedilo qui sotto.');
      return new Response(null,{status:303,headers:{location:'/', 'set-cookie':`ta_access=${await tokenFor(found,env)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`}});
    }
    if(url.pathname==='/__esci')return new Response(null,{status:302,headers:{location:'/', 'set-cookie':'ta_access=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax'}});
    const user=await currentUser(request,env);
    const isAdmin=user&&envCodes(env).some(c=>c.email===user.email);
    if(url.pathname==='/__admin'){
      if(!isAdmin)return loginPage('Solo Michele può approvare le richieste. Entra con il tuo codice, Michele.');
      if(request.method==='POST'){
        const f=await request.formData();const action=String(f.get('action')||'');const email=String(f.get('email')||'').toLowerCase();
        let pending=await kvList(env,'pending');let approved=await kvList(env,'approved');
        if(action==='approve'){const p=pending.find(x=>x.email===email);if(p&&!approved.some(c=>c.email===email))approved.push({name:p.name,email,code:newCode()});pending=pending.filter(x=>x.email!==email);}
        if(action==='reject')pending=pending.filter(x=>x.email!==email);
        if(action==='revoke')approved=approved.filter(c=>c.email!==email);
        await kvSave(env,'pending',pending);await kvSave(env,'approved',approved);
        return new Response(null,{status:303,headers:{location:'/__admin'}});
      }
      const pending=await kvList(env,'pending');const approved=await kvList(env,'approved');
      const origin=url.origin;
      return page('TurniApp Pro · Richieste',`<h1>👥 Richieste di accesso</h1>
<h3>In attesa (${pending.length})</h3>${pending.length?pending.map(p=>`<div class="row"><b>${esc(p.name)}</b><br>${esc(p.email)}
<form method="POST"><input type="hidden" name="email" value="${esc(p.email)}"><button name="action" value="approve">✅ Approva</button><button class="ghost" name="action" value="reject">Rifiuta</button></form></div>`).join(''):'<p>Nessuna richiesta in attesa.</p>'}
<h3>Approvati (${approved.length})</h3>${approved.length?approved.map(c=>`<div class="row"><b>${esc(c.name||'')}</b><br>${esc(c.email)}<br>Codice: <b>${esc(c.code)}</b><br><a href="${origin}/?invito=${encodeURIComponent(c.code)}&email=${encodeURIComponent(c.email)}">Link personale da mandargli</a>
<form method="POST"><input type="hidden" name="email" value="${esc(c.email)}"><button class="ghost" name="action" value="revoke">Revoca accesso</button></form></div>`).join(''):'<p>Nessun collega approvato ancora.</p>'}
<p><a href="/">← Torna all'app</a></p>`);
    }
    if(!user)return loginPage();
    return env.ASSETS.fetch(request);
  }
};
