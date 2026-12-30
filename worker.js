// TurniApp Pro — portiere con codice invito personale (senza carta).
// Codici in variabile Cloudflare INVITE_CODES, formato: email:codice,email2:codice2
// Revoca: rimuovi la coppia dalla variabile in dashboard Cloudflare.
async function sha(text){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
function codes(env){
  return String(env.INVITE_CODES||'').split(',').map(s=>s.trim()).filter(Boolean).map(pair=>{
    const i=pair.lastIndexOf(':');return {email:pair.slice(0,i).toLowerCase(),code:pair.slice(i+1)};
  });
}
async function validCookie(request,env){
  const cookie=request.headers.get('Cookie')||'';
  const m=cookie.match(/(?:^|;\s*)ta_access=([a-f0-9]{64})/);if(!m)return false;
  for(const c of codes(env)){if(m[1]===await sha(c.email+':'+c.code+':'+(env.ACCESS_SECRET||'')))return true;}
  return false;
}
function loginPage(error=''){
  return new Response(`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TurniApp Pro · Accesso</title>
<style>body{font-family:system-ui,sans-serif;background:linear-gradient(180deg,#e8eef7,#f6f8fc);color:#12233d;margin:0;padding:20px}main{max-width:460px;margin:8vh auto;background:#fff;border-radius:24px;padding:24px;box-shadow:0 16px 40px #0f2a4a22}input,button{width:100%;box-sizing:border-box;padding:14px;border-radius:13px;border:1px solid #cbd5e1;font-size:16px;margin-top:10px}button{background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;border:0;font-weight:700}.err{color:#dc2626}</style></head>
<body><main><h1>🔐 TurniApp Pro</h1><p>Accesso riservato ai colleghi invitati da Michele. Inserisci la tua email e il codice invito personale.</p>
${error?`<p class="err">${error}</p>`:''}
<form method="POST" action="/__accesso"><input name="email" type="email" required placeholder="La tua email" autocomplete="email"><input name="code" required placeholder="Codice invito" autocomplete="one-time-code"><button>Entra</button></form>
<p>Non hai un codice? Chiedilo a Michele.</p></main></body></html>`,{status:error?401:200,headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}});
}
export default{
  async fetch(request,env){
    const url=new URL(request.url);
    // Link invito personale: ?invito=CODICE&email=...
    const invite=url.searchParams.get('invito');
    if(invite){
      const email=(url.searchParams.get('email')||'').toLowerCase();
      const found=codes(env).find(c=>c.code===invite&&(!email||c.email===email));
      if(found){
        const token=await sha(found.email+':'+found.code+':'+(env.ACCESS_SECRET||''));
        return new Response(null,{status:302,headers:{location:'/', 'set-cookie':`ta_access=${token}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`}});
      }
      return loginPage('Link di invito non valido o revocato.');
    }
    if(url.pathname==='/__accesso'&&request.method==='POST'){
      const form=await request.formData();
      const email=String(form.get('email')||'').trim().toLowerCase();
      const code=String(form.get('code')||'').trim();
      const found=codes(env).find(c=>c.email===email&&c.code===code);
      if(!found)return loginPage('Email o codice non riconosciuti.');
      const token=await sha(found.email+':'+found.code+':'+(env.ACCESS_SECRET||''));
      return new Response(null,{status:303,headers:{location:'/', 'set-cookie':`ta_access=${token}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`}});
    }
    if(url.pathname==='/__esci'){
      return new Response(null,{status:302,headers:{location:'/', 'set-cookie':'ta_access=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax'}});
    }
    if(!(await validCookie(request,env)))return loginPage();
    return env.ASSETS.fetch(request);
  }
};
