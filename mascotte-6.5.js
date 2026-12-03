/* TurniApp Pro 6.5 — upgrade esclusivo mascotte. Nessuna modifica alle funzioni di lavoro. */
(function(){
  'use strict';
  const rootId='turni-assistant';
  const messages={
    saved:['Turno registrato! Ottimo lavoro! ✨','Un altro turno aggiunto. Sei inarrestabile! 💪','Segnato! Io tengo tutto sotto controllo. 😎'],
    night:['Turno notturno registrato! 🌙 Ti tengo compagnia!','Modalità notturna attivata! Occhi aperti e forza! 🌟'],
    rain:['Turno con pioggia registrato! 🌧️ Che grinta!','Neanche la pioggia ci ferma! ☔'],
    goal:['Obiettivo mensile raggiunto! Grandissimo! 🎉','Ce l’hai fatta! Obiettivo centrato! 🏆','Festeggiamo: hai raggiunto il tuo obiettivo! 🥳'],
    slip:['Busta paga salvata! 📄 Dati al sicuro!','Cedolino registrato! Un altro tassello sistemato. ✅'],
    read:['Ho finito di leggere il cedolino! Dai un’occhiata ai dati. 👀','Lettura completata! Controlliamo insieme che sia tutto corretto. 🔎'],
    idle:['Ehi! Sono qui, pronto a darti una mano! 👋','Tutto tranquillo? Io sono di guardia! 🤖','Un piccolo saluto dal tuo assistente! 😊']
  };
  const style=document.createElement('style');
  style.textContent=`
    #${rootId}.ta-saved .ta-avatar{animation:ta-mascot-jump .55s ease-in-out 2}
    #${rootId}.ta-slip .ta-avatar{animation:ta-mascot-cheer .7s ease-in-out 2}
    #${rootId}.ta-read .ta-avatar{animation:ta-mascot-look .8s ease-in-out 2}
    #${rootId}.ta-idle .ta-avatar{animation:ta-float 3.2s ease-in-out infinite}
    #${rootId}.ta-saved .ta-bubble:after,#${rootId}.ta-slip .ta-bubble:after{content:' ✨';}
    @keyframes ta-mascot-jump{0%,100%{transform:translateY(0) rotate(0)}35%{transform:translateY(-13px) rotate(-7deg)}70%{transform:translateY(0) rotate(7deg)}}
    @keyframes ta-mascot-cheer{0%,100%{transform:scale(1) rotate(0)}30%{transform:scale(1.13) rotate(-8deg)}60%{transform:scale(1.13) rotate(8deg)}}
    @keyframes ta-mascot-look{0%,100%{transform:translateX(0)}30%{transform:translateX(-7px) rotate(-4deg)}70%{transform:translateX(7px) rotate(4deg)}}
    #${rootId}.ta-no-animations .ta-avatar{animation:none!important}
  `;
  document.head.appendChild(style);
  let lastReaction=Date.now();
  function pick(type){const a=messages[type]||messages.idle;return a[Math.floor(Math.random()*a.length)];}
  function setReaction(type){
    const assistant=window.TurniAssistant,root=document.getElementById(rootId);
    if(!assistant||!root)return;
    const original=assistant.react;
    if(typeof original!=='function'||original.__mascotte65)return;
    const wrapped=function(kind){
      const map={saved:'hello',slip:'hello',read:'hello', 'read-done':'hello',idle:'hello'};
      original.call(this,map[kind]||kind);
      const key=kind==='read-done'?'read':kind;
      const bubble=document.getElementById('ta-message');
      if(messages[key]&&bubble)bubble.textContent=pick(key);
      root.classList.remove('ta-saved','ta-slip','ta-read','ta-idle');
      if(!root.classList.contains('ta-no-animations')&&['saved','slip','read','idle'].includes(key)){
        void root.offsetWidth;root.classList.add('ta-'+key);
      }
      lastReaction=Date.now();
    };
    wrapped.__mascotte65=true;
    assistant.react=wrapped;
  }
  function patchPayslip(){
    if(typeof window.savePayslip!=='function'||window.savePayslip.__mascotte65)return;
    const original=window.savePayslip;
    const wrapped=function(){
      const status=document.getElementById('payslipStatus');
      const before=status?status.textContent:'';
      const result=original.apply(this,arguments);
      if(status&&status.textContent.startsWith('Busta paga salvata.')&&status.textContent!==before){
        if(window.TurniAssistant)window.TurniAssistant.react('slip');
      }
      return result;
    };
    wrapped.__mascotte65=true;window.savePayslip=wrapped;
  }
  function init(){
    setReaction();patchPayslip();
    // Saluto discreto durante le pause, senza coprire o spostare la mascotte.
    window.setInterval(function(){
      const root=document.getElementById(rootId);
      if(!root||document.hidden||root.classList.contains('ta-hidden')||Date.now()-lastReaction<70000)return;
      if(window.TurniAssistant)window.TurniAssistant.react('idle');
    },15000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
