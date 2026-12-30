/* TurniApp Pro — assistente e mascotte (logica invariata, solo separata). */
    // Assistente virtuale 6.3: 21 personaggi a corpo intero, reazioni e animazioni locali.
    (function(){
      // Stato indipendente e persistente dell'assistente mascotte.
      let visible = localStorage.getItem('ta-visible') !== '0'; // Rispetta la preferenza salvata.
      let selected = Math.max(0, Math.min(20, Number(localStorage.getItem('ta-character') || 0)));
      let animations = localStorage.getItem('ta-animations') !== '0';
      let movement = localStorage.getItem('ta-movement') !== '0';
      const messages = {
        hello:['Ciao! Sono qui per aiutarti! 👋','Eccomi, pronto per un nuovo turno!'],
        goal:['Obiettivo raggiunto! Grande lavoro! 🎉'],
        night:['Turno di notte: forza, ci sono! 🌙'],
        rain:['Piove? Non ci ferma nessuno! 🌧️'],
        warning:['Attenzione, controlliamo insieme! ⚠️']
      };
      const characters=[
        ['🤖','Tino','#2563eb','robot','⚡'],['👷','Capocantiere','#d97706','human','⛑️'],['👨‍🔧','Tecnico','#1d4ed8','human','🔧'],['👩‍🔧','Tecnica','#0f766e','human','🛠️'],
        ['🐶','Cagnolino','#b77943','animal','🦴'],['🐱','Gattino','#94a3b8','animal','🔔'],['🦊','Volpe','#ea580c','animal','🍂'],['🦁','Leone','#ca8a04','animal','👑'],
        ['🐼','Panda','#334155','animal','🎋'],['🦖','Dinosauro','#16a34a','dino','🦕'],['🧑‍🚀','Astronauta','#64748b','human','🚀'],['🦸','Supereroe','#dc2626','hero','⭐'],
        ['🧙','Mago','#7c3aed','human','✨'],['🧑‍🚒','Pompiere','#ea580c','human','🚒'],['🧭','Esploratore','#92400e','human','🧭'],['🐸','Ranocchio','#65a30d','animal','🍀'],
        ['🐧','Pinguino','#0e7490','animal','❄️'],['🐻','Orsetto','#a16207','animal','🍯'],['🦉','Gufo','#78350f','animal','📚'],['👾','Alieno','#7c3aed','alien','💫'],['🦔','Riccio','#b45309','animal','🍂']
      ];
      // Avatar 3D WebGL: modello robotico articolato, con animazioni in tempo reale.
      // Tino 3D: materiali premium, volto espressivo e rig facciale.
      function renderClassicCharacter(){
        const el=document.getElementById('ta-avatar');if(!el)return;
        const ch=characters[selected]||characters[0],name=ch[1],color=ch[2];
        const animals=['Cagnolino','Gattino','Volpe','Leone','Panda','Dinosauro','Ranocchio','Pinguino','Orsetto','Gufo','Riccio'];
        const animal=animals.includes(name),robot=name==='Robot',alien=name==='Alieno',dino=name==='Dinosauro';
        const fur=animal?(name==='Panda'?'#f8fafc':name==='Pinguino'?'#dbeafe':name==='Ranocchio'?'#8bd13f':name==='Volpe'?'#fb923c':name==='Leone'?'#f5bd32':name==='Dinosauro'?'#67c96b':name==='Gattino'?'#cbd5e1':name==='Cagnolino'?'#c58a55':name==='Orsetto'?'#b77943':'#a8a29e'):'#f2c7a5';
        const suit=robot?'#71869b':name==='Capocantiere'?'#f5a623':name==='Pompiere'?'#e34242':name==='Astronauta'?'#e7edf5':name==='Mago'?'#7852c9':name==='Supereroe'?'#3278dc':animal?fur:color;
        const dark=['Panda','Pinguino','Gufo'].includes(name)?'#334155':'#354052';
        const ears=['Cagnolino','Gattino','Volpe','Orsetto','Panda','Leone','Ranocchio'].includes(name);
        const earFill=name==='Panda'?'#202938':name==='Leone'?'#e9a51c':name==='Volpe'?'#f97316':fur;
        const face=robot||alien?'#23334b':fur;
        const eye=robot||alien?'#9cf4ff':'#263449';
        const tail=['Cagnolino','Gattino','Volpe','Leone','Dinosauro','Orsetto'].includes(name)
          ?'<path d="M62 88 Q83 83 79 101 Q75 110 67 103" fill="none" stroke="'+fur+'" stroke-width="10" stroke-linecap="round"/><path d="M76 98 Q80 100 77 105" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>':'';
        const earsSvg=ears?'<path d="M29 37 Q19 10 35 17 L44 31 M57 31 Q67 10 77 20 L67 40" fill="'+earFill+'" stroke="#354052" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 28 L35 34 M70 29 L65 35" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>':'';
        const head=name==='Dinosauro'
          ?'<path d="M28 49 Q18 26 35 16 Q55 5 69 25 L78 39 L70 58 L40 61Z" fill="url(#taHead)" stroke="#354052" stroke-width="2.5"/><path d="M34 17 L39 7 L45 17 L51 5 L57 18" fill="'+fur+'" stroke="#354052" stroke-width="2"/>'
          :'<ellipse cx="48" cy="39" rx="'+(name==='Pinguino'?22:23)+'" ry="'+(name==='Pinguino'?25:24)+'" fill="url(#taHead)" stroke="#354052" stroke-width="2.5"/>';
        const muzzle=animal?'<ellipse cx="48" cy="48" rx="12" ry="8" fill="#fff1df" stroke="#d7bba4" stroke-width="1"/><path d="M45 45 Q48 42 51 45" stroke="#6b4b45" stroke-width="2" fill="none"/>':'';
        const eyes=robot?'<rect x="30" y="29" width="36" height="19" rx="9" fill="#1e293b" stroke="#a5d9ef" stroke-width="2"/><ellipse cx="40" cy="38" rx="3.5" ry="4" fill="#8df3ff"/><ellipse cx="56" cy="38" rx="3.5" ry="4" fill="#8df3ff"/>'
          :alien?'<ellipse cx="48" cy="39" rx="18" ry="22" fill="#26356c"/><ellipse cx="40" cy="38" rx="5" ry="8" fill="#b9ffdf"/><ellipse cx="56" cy="38" rx="5" ry="8" fill="#b9ffdf"/>'
          :'<ellipse cx="39" cy="39" rx="3" ry="4" fill="'+eye+'"/><ellipse cx="57" cy="39" rx="3" ry="4" fill="'+eye+'"/><circle cx="40" cy="38" r="1" fill="#fff"/><circle cx="58" cy="38" r="1" fill="#fff"/><path d="M42 53 Q48 58 54 53" fill="none" stroke="#a65355" stroke-width="2.4" stroke-linecap="round"/>';
        const headwear=name==='Capocantiere'?'<path d="M24 28 Q27 10 48 10 Q68 10 72 28Z" fill="#ffd33d" stroke="#8c651d" stroke-width="2.5"/><path d="M20 29 H76" stroke="#e9a91f" stroke-width="6" stroke-linecap="round"/><path d="M34 18 Q48 12 62 18" stroke="#fff5b4" stroke-width="3" fill="none"/>'
          :name==='Astronauta'?'<path d="M22 42 Q17 4 48 5 Q79 4 74 42" fill="#dbe8f3" stroke="#8b9aaa" stroke-width="5"/><path d="M28 34 Q48 15 68 34" fill="none" stroke="#8bd8f3" stroke-width="6"/><path d="M30 26 Q48 13 65 26" stroke="#fff" stroke-width="3" fill="none"/>'
          :name==='Mago'?'<path d="M24 29 L48 0 L72 29Z" fill="#6842bb" stroke="#35275d" stroke-width="2.5"/><path d="M21 30 H75" stroke="#f4cf58" stroke-width="5" stroke-linecap="round"/><path d="M48 9 L51 16 L58 17 L52 22 L54 29 L48 25 L42 29 L44 22 L38 17 L45 16Z" fill="#ffe58a"/>'
          :name==='Pompiere'?'<path d="M25 29 Q29 9 48 10 Q67 9 71 29Z" fill="#e54848" stroke="#8e2929" stroke-width="2.5"/><path d="M26 27 H70" stroke="#ffc65b" stroke-width="4"/>'
          :name==='Esploratore'?'<path d="M25 29 Q29 11 48 12 Q67 11 71 29Z" fill="#b77b35" stroke="#70451f" stroke-width="2.5"/><path d="M20 30 H76" stroke="#8d5b29" stroke-width="5" stroke-linecap="round"/>'
          :name==='Supereroe'?'<path d="M30 24 Q48 8 66 24 L72 39 Q48 31 24 39Z" fill="#df3f48" stroke="#87313d" stroke-width="2"/>'
          :(name==='Tecnico'||name==='Tecnica')?'<path d="M27 27 Q48 8 69 27" stroke="'+color+'" stroke-width="8" fill="none" stroke-linecap="round"/>'
          :name==='Leone'?'<circle cx="48" cy="39" r="28" fill="none" stroke="#d88a19" stroke-width="9"/>':'';
        const arms='<g class="ta-arm ta-back"><path d="M33 72 Q18 78 19 99" stroke="url(#taSuit)" stroke-width="13" stroke-linecap="round"/><ellipse cx="19" cy="101" rx="7" ry="8" fill="url(#taSkin)" stroke="#354052" stroke-width="1.5"/></g><g class="ta-arm"><path d="M63 72 Q78 78 77 99" stroke="url(#taSuit)" stroke-width="13" stroke-linecap="round"/><ellipse cx="77" cy="101" rx="7" ry="8" fill="url(#taSkin)" stroke="#354052" stroke-width="1.5"/></g>';
        const legs='<g class="ta-leg ta-back"><path d="M40 104 L36 125" stroke="url(#taSuit)" stroke-width="13" stroke-linecap="round"/><ellipse cx="32" cy="127" rx="11" ry="6" fill="#354052"/><path d="M25 125 Q32 121 39 125" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/></g><g class="ta-leg"><path d="M56 104 L60 125" stroke="url(#taSuit)" stroke-width="13" stroke-linecap="round"/><ellipse cx="64" cy="127" rx="11" ry="6" fill="#354052"/><path d="M57 125 Q64 121 71 125" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/></g>';
        const belly=animal?'<ellipse cx="48" cy="88" rx="13" ry="17" fill="#fff0d9" opacity=".92"/>':'';
        const chest=name==='Capocantiere'?'<path d="M38 71 L48 79 L58 71 L61 103 L35 103Z" fill="#ffe08a" opacity=".8"/>'
          :name==='Astronauta'?'<rect x="40" y="79" width="16" height="15" rx="3" fill="#55b9e8" stroke="#536779" stroke-width="1.5"/><circle cx="48" cy="86" r="3" fill="#e5fbff"/>'
          :name==='Supereroe'?'<path d="M33 70 L48 79 L63 70 L70 106 L26 106Z" fill="#e54848" opacity=".95"/>'
          :name==='Gufo'?'<path d="M34 77 L48 67 L62 77 L58 101 L38 101Z" fill="#c18a42"/>':'';
        const accessory=name==='Tecnico'?'<path d="M57 74 L71 83 L64 91 L52 82Z" fill="#94a3b8" stroke="#354052" stroke-width="2"/>'
          :name==='Tecnica'?'<path d="M57 74 L71 83 L64 91 L52 82Z" fill="#5eead4" stroke="#354052" stroke-width="2"/>'
          :name==='Astronauta'?'<rect x="61" y="77" width="12" height="19" rx="3" fill="#39bce9" stroke="#536779" stroke-width="2"/>'
          :name==='Robot'?'<circle cx="48" cy="86" r="5" fill="#a5f3fc" stroke="#35516a" stroke-width="2"/>':'';
        el.innerHTML='<svg class="ta-fullbody" viewBox="0 0 96 138" role="img" aria-label="'+name+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="taSuit" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".22" stop-color="'+suit+'"/><stop offset="1" stop-color="#263449" stop-opacity=".48"/></linearGradient><radialGradient id="taHead" cx="30%" cy="22%" r="80%"><stop stop-color="#fff" stop-opacity=".78"/><stop offset=".28" stop-color="'+face+'"/><stop offset="1" stop-color="'+face+'"/></radialGradient><radialGradient id="taSkin" cx="30%" cy="25%"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".35" stop-color="'+fur+'"/><stop offset="1" stop-color="'+fur+'"/></radialGradient><linearGradient id="taGloss" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+tail+'<ellipse cx="48" cy="132" rx="28" ry="4.5" fill="#0f172a" opacity=".16"/>'+legs+arms+'<path d="M29 67 Q48 57 67 67 L68 106 Q48 114 28 106Z" fill="url(#taSuit)" stroke="#354052" stroke-width="2.5"/><path d="M34 72 Q48 65 62 72" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>'+belly+chest+accessory+earsSvg+head+headwear+eyes+muzzle+'<path d="M32 25 Q39 12 54 15" stroke="url(#taGloss)" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="39" cy="63" rx="8" ry="3" fill="#fff" opacity=".22"/></svg>';
        el.style.backgroundImage='none';el.style.backgroundColor='transparent';el.setAttribute('role','img');el.setAttribute('aria-label',name);el.title=name;
      }
      // Mascotte premium in stile Cartoon 3D morbido, con modello 3D come riserva.
      function renderCharacter3D(){
        const el=document.getElementById('ta-avatar');if(!el)return;
        const ch=characters[selected]||characters[0],name=ch[1];
        el.setAttribute('role','img');el.setAttribute('aria-label',name+' in 3D');el.title=name+' - mascotte 3D';
        el.style.background='transparent';
        if(!window.THREE){el.textContent=ch[0];return;}
        const T=window.THREE;
        let avatar=window.__tino3D;
        if(!avatar){
          const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
          renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(252,332,false);
          renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';renderer.domElement.style.maxWidth='100%';renderer.domElement.style.display='block';
          renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
          renderer.domElement.setAttribute('aria-hidden','true');el.innerHTML='';el.appendChild(renderer.domElement);
          const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,252/332,.1,40);
          camera.position.set(0,1.52,7.35);camera.lookAt(0,1.42,0);
          scene.add(new T.HemisphereLight(0xffffff,0x8aa0b8,2.35));
          const key=new T.DirectionalLight(0xfff1df,2.55);key.position.set(-3,5,5);scene.add(key);
          const fill=new T.DirectionalLight(0xd9efff,1.15);fill.position.set(3,2,4);scene.add(fill);
          const rim=new T.DirectionalLight(0xb9d7ff,1.35);rim.position.set(3,2,-3);scene.add(rim);
          const root=new T.Group();scene.add(root);
          avatar=window.__tino3D={renderer,scene,camera,root,build:null};
          let startTime=performance.now(),lastBlink=0,blinkUntil=0,parts={};
          const mat=(color,metalness=0,roughness=.58,opacity=1)=>new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:.22,clearcoatRoughness:.55,transparent:opacity<1,opacity});
          const sphere=(p,m,pos,scale,geo)=>{const o=new T.Mesh(geo||new T.SphereGeometry(1,32,24),m);o.position.set(...pos);o.scale.set(...scale);p.add(o);return o;};
          const capsule=(p,m,r,len,pos)=>{const o=new T.Mesh(new T.CapsuleGeometry(r,len,6,16),m);o.position.set(...pos);p.add(o);return o;};
          const cone=(p,m,r,h,pos,rot=0)=>{const o=new T.Mesh(new T.ConeGeometry(r,h,32),m);o.position.set(...pos);o.rotation.z=rot;p.add(o);return o;};
          const tube=(p,pts,r,m)=>{const c=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));const o=new T.Mesh(new T.TubeGeometry(c,24,r,8,false),m);p.add(o);return o;};
          const box=(p,m,pos,scale)=>{const o=new T.Mesh(new T.BoxGeometry(1,1,1),m);o.position.set(...pos);o.scale.set(...scale);p.add(o);return o;};
          const cylinder=(p,m,rTop,rBottom,h,pos,rot=[0,0,0])=>{const o=new T.Mesh(new T.CylinderGeometry(rTop,rBottom,h,36),m);o.position.set(...pos);o.rotation.set(...rot);p.add(o);return o;};
          const torus=(p,m,pos,r,tubeR,rot=[0,0,0],arc=Math.PI*2)=>{const o=new T.Mesh(new T.TorusGeometry(r,tubeR,14,40,arc),m);o.position.set(...pos);o.rotation.set(...rot);p.add(o);return o;};
          const star=(p,m,pos,size)=>{const shape=new T.Shape();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?size*.45:size,x=Math.cos(a)*r,y=Math.sin(a)*r;i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();const o=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2}),m);o.position.set(...pos);p.add(o);return o;};
          function build(index){
            root.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material)x.material.dispose?.();});
            root.clear();
            const data=characters[index]||characters[0],n=data[1],accentColor=data[2];
            const animalNames=['Cagnolino','Gattino','Volpe','Leone','Panda','Dinosauro','Ranocchio','Pinguino','Orsetto','Gufo'];
            const animal=animalNames.includes(n),robot=n==='Tino',alien=n==='Alieno',dino=n==='Dinosauro';
            const penguin=n==='Pinguino',panda=n==='Panda',lion=n==='Leone',owl=n==='Gufo',frog=n==='Ranocchio';
            const furColor={Cagnolino:'#c98d5b',Gattino:'#b8c2cf',Volpe:'#ef8438',Leone:'#eab54d',Panda:'#f7f5ef',Dinosauro:'#69bd68',Ranocchio:'#79c94f',Pinguino:'#31435f',Orsetto:'#a9774e',Gufo:'#a87945'}[n]||'#f2c7a5';
            const fur=mat(furColor,0,.62),cream=mat('#fff3df',0,.66),white=mat('#ffffff',0,.5);
            const skin=mat(n==='Tecnica'?'#eebd96':'#f2c7a5',0,.62),pink=mat('#f7a8b8',0,.7,.58);
            const dark=mat('#263449',.05,.48),black=mat('#172033',.05,.42),accent=mat(robot?'#4f46e5':accentColor,.04,.5);
            const navy=mat('#263d63',0,.58),orange=mat('#f97316',0,.56),yellow=mat('#facc15',0,.48);
            const silver=mat('#dbe4ee',.35,.32),gold=mat('#f6c453',.25,.36),brown=mat('#7c4a2d',0,.62);
            const red=mat('#e54848',0,.54),teal=mat('#0f9b8e',0,.56),purple=mat('#7c3aed',0,.56);
            const outfitColor={Capocantiere:'#2b4a73',Tecnico:'#2563eb',Tecnica:'#0f766e',Astronauta:'#eef2f7',Supereroe:'#3278dc',Mago:'#6842bb',Pompiere:'#35445c',Esploratore:'#8a6a3b',Alieno:'#5b5bd6'}[n];
            const bodyMat=robot?mat('#f7f8ff',.08,.42):animal?fur:mat(outfitColor||accentColor,0,.58);
            const legMat=robot?accent:panda||penguin?dark:animal?fur:mat({Capocantiere:'#263d63',Tecnico:'#1e4f9c',Tecnica:'#0b5f59',Astronauta:'#e2e8f0',Supereroe:'#2456b8',Mago:'#56339e',Pompiere:'#263449',Esploratore:'#6b4f2a',Alieno:'#4848b8'}[n]||'#39475a',0,.6);
            const armMat=robot?white:panda?dark:animal?fur:bodyMat;
            const handMat=robot?accent:animal?fur:n==='Supereroe'?red:skin;
            const shoeMat=robot?accent:penguin?orange:frog?fur:animal?cream:mat({Capocantiere:'#4b3427',Tecnico:'#334155',Tecnica:'#334155',Astronauta:'#cbd5e1',Supereroe:'#d93b43',Mago:'#4c2d82',Pompiere:'#1f2937',Esploratore:'#5b3a22',Alieno:'#3730a3'}[n]||'#334155',0,.55);

            // Code e zaini stanno dietro il corpo, così restano leggibili senza coprire il volto.
            if(['Cagnolino','Gattino','Volpe','Leone','Orsetto','Dinosauro'].includes(n)){
              const tailMat=n==='Volpe'?fur:n==='Leone'?mat('#d99a32',0,.62):fur;
              tube(root,[[.38,.82,-.3],[.78,.72,-.34],[.94,1.02,-.3]],n==='Volpe'?.2:dino?.17:.1,tailMat);
              if(n==='Volpe')sphere(root,cream,[.95,1.08,-.28],[.2,.24,.18]);
              if(n==='Leone')sphere(root,brown,[.96,1.06,-.28],[.18,.22,.17]);
              if(n==='Gattino')sphere(root,mat('#7d8a99',0,.62),[.94,1.02,-.28],[.12,.14,.11]);
            }
            if(panda||n==='Orsetto')sphere(root,cream,[0,.82,-.42],[.22,.22,.16]);
            if(n==='Supereroe'){
              sphere(root,red,[0,1.12,-.43],[.68,.82,.09]);
              cone(root,red,.48,.72,[0,.38,-.43],Math.PI);
            }
            if(n==='Astronauta'||n==='Esploratore'){
              box(root,n==='Astronauta'?silver:mat('#7a5a34',0,.62),[0,1.28,-.52],[.78,.92,.28]);
              sphere(root,n==='Astronauta'?mat('#7dd3fc',.1,.35):mat('#a16207',0,.6),[-.24,1.55,-.68],[.13,.22,.06]);
              sphere(root,n==='Astronauta'?red:teal,[.24,1.55,-.68],[.13,.22,.06]);
            }

            const legs=[],arms=[];
            for(const side of [-1,1]){
              const leg=new T.Group();leg.position.set(side*.24,.64,0);root.add(leg);legs.push(leg);
              capsule(leg,legMat,.16,.34,[0,-.27,0]);
              sphere(leg,shoeMat,[0,-.58,.1],[.24,.14,.34]);
              if(animal&&!penguin&&!frog)sphere(leg,cream,[0,-.55,.36],[.16,.09,.08]);
              if(frog){for(let i=-1;i<2;i++)sphere(leg,fur,[i*.13,-.62,.38],[.075,.06,.1]);}
              const arm=new T.Group();arm.position.set(side*.54,1.62,0);root.add(arm);arms.push(arm);
              sphere(arm,armMat,[side*.02,-.05,0],[.2,.2,.19]);
              if(penguin||owl){
                const wing=sphere(arm,fur,[side*.14,-.38,.02],[.17,.42,.1]);wing.rotation.z=side*.22;
              }else{
                const sleeve=capsule(arm,armMat,.15,.38,[side*.1,-.34,0]);sleeve.rotation.z=side*.18;
                sphere(arm,handMat,[side*.18,-.66,.05],[.16,.16,.15]);
                if(robot)sphere(arm,accent,[side*.13,-.52,.1],[.16,.07,.14]);
              }
            }

            const torso=new T.Group();torso.position.set(0,1.2,0);root.add(torso);
            sphere(torso,bodyMat,[0,0,0],[.6,.66,.42]);
            if(animal)sphere(torso,cream,[0,-.08,.36],[.38,.48,.1]);
            if(n==='Dinosauro'){for(let i=0;i<3;i++)sphere(torso,mat('#e7f0bd',0,.62),[0,.24-i*.28,.45],[.3,.09,.035]);}
            if(n==='Gufo'){for(let i=0;i<9;i++)sphere(torso,brown,[(i%3-1)*.17,.22-Math.floor(i/3)*.24,.47],[.035,.055,.018]);}
            if(robot){
              sphere(torso,accent,[0,-.02,.39],[.4,.36,.09]);
              sphere(torso,white,[0,-.02,.47],[.27,.27,.045]);
              torus(torso,accent,[0,-.02,.525],.19,.025);
              tube(torso,[[0,-.02,.545],[0,.1,.545]],.018,dark);
              tube(torso,[[0,-.02,.545],[.09,-.02,.545]],.018,dark);
              sphere(torso,gold,[0,-.02,.555],[.035,.035,.02]);
              for(let i=0;i<4;i++){const a=i*Math.PI/2;sphere(torso,accent,[Math.sin(a)*.19,-.02+Math.cos(a)*.19,.54],[.018,.018,.012]);}
            }
            if(n==='Capocantiere'){
              for(const side of [-1,1]){
                sphere(torso,orange,[side*.29,-.02,.36],[.29,.5,.09]);
                sphere(torso,silver,[side*.29,.16,.455],[.25,.045,.025]);
                sphere(torso,silver,[side*.29,-.2,.455],[.25,.045,.025]);
              }
              box(torso,dark,[.36,.3,.48],[.16,.24,.07]);
              capsule(torso,dark,.018,.22,[.43,.55,.48]);
              sphere(torso,red,[.36,.34,.53],[.035,.035,.02]);
            }
            if(n==='Tecnico'||n==='Tecnica'){
              sphere(torso,n==='Tecnico'?mat('#38bdf8',0,.58):mat('#fb923c',0,.58),[0,.34,.35],[.42,.3,.09]);
              sphere(torso,bodyMat,[0,-.16,.4],[.38,.42,.08]);
              for(const side of [-1,1]){box(torso,bodyMat,[side*.24,.34,.43],[.13,.42,.05]);sphere(torso,gold,[side*.24,.14,.49],[.045,.045,.025]);}
              sphere(torso,brown,[0,-.48,.39],[.5,.09,.07]);
              box(torso,gold,[0,-.48,.47],[.16,.1,.035]);
            }
            if(n==='Astronauta'){
              box(torso,silver,[0,.08,.43],[.48,.42,.09]);
              sphere(torso,mat('#38bdf8',.1,.35),[-.12,.16,.5],[.09,.09,.025]);
              sphere(torso,red,[.12,.16,.5],[.07,.07,.025]);
              sphere(torso,teal,[0,-.08,.5],[.16,.06,.025]);
              for(const side of [-1,1])sphere(torso,red,[side*.48,.38,.3],[.13,.07,.08]);
            }
            if(n==='Supereroe'){
              sphere(torso,gold,[0,.16,.43],[.25,.25,.055]);
              star(torso,red,[0,.16,.5],.16);
              sphere(torso,gold,[0,-.48,.4],[.5,.09,.07]);
            }
            if(n==='Mago'){
              cone(torso,purple,.58,.95,[0,-.18,.08],Math.PI);
              sphere(torso,gold,[0,-.34,.43],[.42,.07,.06]);
              star(torso,gold,[-.24,.2,.46],.09);star(torso,gold,[.27,-.02,.46],.07);
            }
            if(n==='Pompiere'){
              sphere(torso,yellow,[0,.18,.43],[.52,.07,.045]);
              sphere(torso,yellow,[0,-.22,.43],[.52,.07,.045]);
              sphere(torso,silver,[0,.38,.45],[.11,.13,.035]);
              sphere(torso,red,[0,.38,.49],[.055,.07,.02]);
            }
            if(n==='Esploratore'){
              sphere(torso,mat('#a98a5b',0,.62),[0,-.05,.38],[.46,.48,.08]);
              for(const side of [-1,1])box(torso,mat('#7a5a34',0,.62),[side*.24,-.28,.47],[.24,.2,.045]);
              torus(torso,teal,[0,.48,.28],.28,.07,[Math.PI/2.5,0,0]);
            }
            if(alien){
              sphere(torso,mat('#a5b4fc',0,.5),[0,.05,.39],[.34,.4,.08]);
              sphere(torso,mat('#67e8f9',.1,.3),[0,.12,.48],[.13,.13,.03]);
              star(torso,white,[0,-.22,.48],.09);
            }
            if(n==='Gattino'){
              torus(torso,red,[0,.52,.22],.3,.045,[Math.PI/2.4,0,0]);
              sphere(torso,gold,[0,.28,.48],[.08,.08,.04]);
            }

            // Accessori nelle mani: piccoli, morbidi e riconoscibili anche a dimensione app.
            if(n==='Tecnico'){
              const wrench=new T.Group();wrench.position.set(.2,-.72,.16);wrench.rotation.z=-.55;arms[1].add(wrench);
              capsule(wrench,silver,.045,.34,[0,0,0]);torus(wrench,silver,[0,.25,0],.1,.04,[0,0,0],Math.PI*1.45);
            }
            if(n==='Tecnica'){
              const driver=new T.Group();driver.position.set(.2,-.72,.16);driver.rotation.z=-.5;arms[1].add(driver);
              capsule(driver,red,.07,.18,[0,-.08,0]);capsule(driver,silver,.025,.3,[0,.18,0]);
            }
            if(n==='Mago'){
              const wand=new T.Group();wand.position.set(.2,-.72,.16);wand.rotation.z=-.65;arms[1].add(wand);
              capsule(wand,brown,.035,.48,[0,0,0]);star(wand,gold,[0,.34,.03],.14);
            }
            if(n==='Esploratore'){
              const compass=new T.Group();compass.position.set(.2,-.72,.18);arms[1].add(compass);
              cylinder(compass,gold,.14,.14,.05,[0,0,0],[Math.PI/2,0,0]);
              cylinder(compass,white,.105,.105,.056,[0,0,.004],[Math.PI/2,0,0]);
              tube(compass,[[0,0,.04],[.055,.07,.04]],.012,red);
            }

            const head=new T.Group();head.position.set(0,2.3,0);root.add(head);
            sphere(head,mat('#eebd96',0,.62),[0,-.58,0],[.2,.18,.18]); // collo morbido
            if(lion){
              for(let i=0;i<16;i++){
                const a=i/16*Math.PI*2;
                sphere(head,mat(i%2?'#c97a24':'#e09a32',0,.66),[Math.cos(a)*.64,Math.sin(a)*.62,-.1],[.24,.24,.2]);
              }
            }
            const headMat=robot?white:animal?fur:alien?mat('#8ee6c3',0,.58):skin;
            const headScale=alien?[.76,.68,.56]:dino?[.7,.58,.56]:[.68,.62,.54];
            sphere(head,headMat,[0,0,0],headScale);
            if(panda){for(const side of [-1,1])sphere(head,dark,[side*.26,.1,.46],[.19,.24,.07]);}
            if(penguin)sphere(head,white,[0,-.04,.43],[.46,.48,.13]);
            if(owl){for(const side of [-1,1])sphere(head,cream,[side*.24,.07,.44],[.28,.34,.08]);}
            if(n==='Volpe'){for(const side of [-1,1])sphere(head,cream,[side*.34,-.22,.42],[.3,.3,.1]);}
            if(n==='Cagnolino')sphere(head,mat('#8a5a38',0,.64),[-.3,.12,.45],[.24,.28,.07]);

            // Orecchie e tratti distintivi degli animali.
            if(n==='Cagnolino'){for(const side of [-1,1]){const ear=capsule(head,brown,.17,.42,[side*.62,.08,0]);ear.rotation.z=side*.28;}}
            if(['Gattino','Volpe'].includes(n)){
              for(const side of [-1,1]){
                cone(head,fur,.24,.52,[side*.43,.58,0],side*.16);
                cone(head,pink,.12,.3,[side*.43,.55,.12],side*.16);
                if(n==='Volpe')cone(head,dark,.13,.24,[side*.5,.78,0],side*.16);
              }
            }
            if(['Orsetto','Panda','Leone'].includes(n)){
              for(const side of [-1,1]){
                sphere(head,panda?dark:fur,[side*.48,.5,0],[.2,.2,.16]);
                sphere(head,panda?dark:pink,[side*.48,.5,.13],[.1,.1,.05]);
              }
            }
            if(dino){for(let i=0;i<4;i++)cone(head,mat('#3f9e57',0,.6),.15,.34,[-.42+i*.28,.52,-.04]);}
            if(alien){
              for(const side of [-1,1]){
                const ear=sphere(head,headMat,[side*.72,.05,0],[.28,.13,.15]);ear.rotation.z=side*.35;
                capsule(head,purple,.025,.24,[side*.25,.72,0]);
                sphere(head,mat('#67e8f9',.1,.3),[side*.25,.9,0],[.075,.075,.075]);
              }
            }
            if(robot){
              for(const side of [-1,1]){
                cylinder(head,accent,.17,.17,.12,[side*.68,.02,0],[0,0,Math.PI/2]);
                sphere(head,mat('#a5b4fc',.1,.4),[side*.75,.02,0],[.07,.11,.11]);
              }
              capsule(head,accent,.035,.22,[0,.7,0]);
              sphere(head,gold,[0,.88,0],[.1,.1,.1]);
            }
            if(frog){for(const side of [-1,1])sphere(head,fur,[side*.3,.42,.12],[.22,.22,.2]);}
            if(owl){for(const side of [-1,1])cone(head,brown,.13,.34,[side*.45,.58,0],side*.25);}

            // Capelli umani, sotto cappelli e caschi.
            if(['Capocantiere','Tecnico','Pompiere','Esploratore'].includes(n)){
              sphere(head,brown,[0,.38,-.08],[.62,.34,.5]);
              for(const side of [-1,1])sphere(head,skin,[side*.66,-.02,0],[.1,.14,.1]);
            }
            if(n==='Tecnica'){
              sphere(head,mat('#3b2a24',0,.66),[0,.34,-.12],[.66,.42,.54]);
              sphere(head,mat('#3b2a24',0,.66),[.48,.58,-.18],[.24,.24,.22]);
              capsule(head,mat('#3b2a24',0,.66),.14,.42,[.58,.18,-.2]);
              for(const side of [-1,1])sphere(head,skin,[side*.66,-.02,0],[.1,.14,.1]);
            }
            if(n==='Supereroe')sphere(head,brown,[0,.42,-.06],[.62,.3,.5]);

            const eyes=[],pupils=[];
            const eyeY=frog?.46:.08,eyeX=frog?.3:alien?.27:.23,eyeZ=.52;
            const irisColor=robot?'#2563eb':alien?'#0891b2':n==='Gattino'?'#16a34a':n==='Gufo'?'#d97706':'#5b3a29';
            for(const side of [-1,1]){
              const eyeGroup=new T.Group();eyeGroup.position.set(side*eyeX,eyeY,eyeZ);head.add(eyeGroup);eyes.push(eyeGroup);
              sphere(eyeGroup,white,[0,0,0],[.13,.16,.045]);
              sphere(eyeGroup,mat(irisColor,0,.35),[0,0,.04],[.082,.108,.03]);
              const pupil=new T.Group();pupil.position.set(0,0,.075);eyeGroup.add(pupil);pupils.push(pupil);
              sphere(pupil,black,[0,0,0],[.042,.062,.02]);
              sphere(pupil,white,[-.018,.032,.025],[.018,.018,.01]);
              sphere(pupil,white,[.025,-.035,.025],[.01,.01,.008]);
            }
            if(alien)eyes.forEach(e=>{e.scale.x=1.28;e.scale.y=1.42;});
            if(!animal&&!robot&&!alien){
              for(const side of [-1,1])tube(head,[[side*.12,.31,.55],[side*.23,.35,.57],[side*.34,.31,.55]],.018,brown);
              sphere(head,mat('#e8a982',0,.62),[0,-.08,.56],[.055,.07,.04]);
            }
            if(n==='Supereroe'){
              sphere(head,red,[0,.1,.47],[.52,.2,.09]);
              eyes.forEach(e=>{e.position.z=.59;});
            }

            // Musi, becchi e nasi.
            if(['Cagnolino','Gattino','Volpe','Leone','Orsetto','Panda'].includes(n)){
              sphere(head,cream,[0,-.24,.48],[.27,.18,.1]);
              sphere(head,n==='Gattino'?pink:dark,[0,-.16,.59],[.075,.055,.04]);
            }
            if(n==='Cagnolino')sphere(head,pink,[0,-.39,.56],[.09,.12,.035]);
            if(n==='Gattino'){
              for(const side of [-1,1])for(let i=0;i<3;i++)tube(head,[[side*.18,-.2+i*.05,.58],[side*.52,-.16+i*.07,.52]],.006,silver);
              for(let i=-1;i<2;i++)tube(head,[[i*.13,.48,.5],[i*.16,.34,.55]],.018,mat('#7d8a99',0,.62));
            }
            if(penguin||owl){
              const beak=cone(head,orange,.13,.28,[0,-.2,.58]);beak.rotation.x=Math.PI/2;
            }
            if(dino){
              sphere(head,mat('#8fd07a',0,.62),[0,-.24,.48],[.4,.24,.16]);
              for(const side of [-1,1])sphere(head,dark,[side*.14,-.13,.64],[.035,.025,.02]);
              for(let i=-2;i<3;i++){const tooth=cone(head,white,.035,.11,[i*.11,-.42,.6],Math.PI);tooth.rotation.x=.12;}
            }
            if(frog)sphere(head,cream,[0,-.28,.46],[.38,.2,.09]);

            // Guance e sorriso cartoon.
            for(const side of [-1,1])sphere(head,pink,[side*.42,-.18,.5],[.11,.07,.025]);
            const mouth=sphere(head,mat('#8a4b4f',0,.55),[0,-.3,.56],[.07,.025,.018]);
            tube(head,[[-.13,-.27,.56],[-.06,-.34,.58],[0,-.36,.59],[.06,-.34,.58],[.13,-.27,.56]],.014,mat('#8a4b4f',0,.55));

            // Cappelli, caschi e dettagli finali sopra la testa.
            if(n==='Capocantiere'||n==='Pompiere'){
              const helmet=n==='Capocantiere'?yellow:red;
              sphere(head,helmet,[0,.42,0],[.72,.38,.62]);
              cylinder(head,helmet,.78,.82,.08,[0,.32,0]);
              sphere(head,n==='Capocantiere'?mat('#fde047',0,.45):yellow,[0,.66,0],[.18,.16,.5]);
              if(n==='Pompiere')sphere(head,gold,[0,.48,.58],[.11,.13,.035]);
            }
            if(n==='Astronauta'){
              const glass=mat('#bae6fd',.05,.12,.2);glass.depthWrite=false;
              const helmet=sphere(head,glass,[0,.02,.03],[.84,.78,.7]);helmet.renderOrder=5;
              torus(head,silver,[0,-.52,.08],.52,.07,[Math.PI/2.25,0,0]);
              sphere(head,red,[.62,.35,.35],[.09,.09,.06]);
            }
            if(n==='Mago'){
              cylinder(head,purple,.72,.76,.07,[0,.38,0]);
              cone(head,purple,.5,.95,[0,.88,0],-.08);
              sphere(head,purple,[.12,1.34,0],[.16,.14,.14]);
              torus(head,gold,[0,.48,0],.5,.055,[Math.PI/2,0,0]);
              star(head,gold,[-.2,.82,.42],.12);star(head,gold,[.24,.62,.45],.09);
              sphere(head,white,[0,-.52,.36],[.42,.48,.18]);
              cone(head,white,.34,.72,[0,-.82,.34],Math.PI);
              mouth.position.z=.62;
            }
            if(n==='Esploratore'){
              sphere(head,mat('#a98a5b',0,.62),[0,.42,0],[.68,.34,.58]);
              cylinder(head,mat('#8a6a3b',0,.62),.8,.84,.07,[0,.34,0]);
              torus(head,brown,[0,.42,0],.62,.045,[Math.PI/2,0,0]);
            }
            if(n==='Tecnico'||n==='Tecnica'){
              const cap=n==='Tecnico'?navy:teal;
              sphere(head,cap,[0,.48,-.04],[.64,.28,.54]);
              sphere(head,cap,[0,.4,.48],[.48,.06,.24]);
            }
            if(dino){for(let i=0;i<5;i++)cone(torso,mat('#3f9e57',0,.6),.13,.3,[-.4+i*.2,.48,-.18]);}

            const shadow=new T.Mesh(new T.CircleGeometry(.84,40),new T.MeshBasicMaterial({color:'#14263c',transparent:true,opacity:.14}));
            shadow.rotation.x=-Math.PI/2;shadow.position.y=-.02;shadow.scale.set(1,.36,1);root.add(shadow);
            parts={head,torso,arms,legs,eyes,pupils,mouth,root};
            root.scale.setScalar(n==='Dinosauro'?1.01:.99);
          }
          avatar.build=build;
          function animate(now){
            if(!document.body.contains(el)){renderer.dispose();return;}
            const t=(now-startTime)/1000,host=document.getElementById('turni-assistant');
            const speaking=!!host?.classList.contains('ta-speaking'),listening=!!host?.classList.contains('ta-listening');
            if(parts.root){
              // Movimento morbido e continuo: il modello resta identico, cambia solo la recitazione.
              const breath=Math.sin(t*2.05),sway=Math.sin(t*.72);
              parts.root.position.y=.045+breath*.045;
              parts.root.rotation.y=sway*.085+(listening?-.035:0);
              parts.torso.rotation.z=Math.sin(t*1.1)*.022;
              const listenTilt=listening?-.12:0;
              const speakNod=speaking?Math.sin(t*5.2)*.025:0;
              parts.head.rotation.z=listenTilt+Math.sin(t*.82)*.027;
              parts.head.rotation.x=speakNod+(listening?-.025:0);
              parts.head.rotation.y=Math.sin(t*1.05)*.038+(speaking?Math.sin(t*2.7)*.018:0);
              const gesture=speaking?(Math.sin(t*5.4)*.11):0;
              parts.arms[0].rotation.z=.075+Math.sin(t*1.65)*.055+(listening?-.06:0);
              parts.arms[1].rotation.z=-.075-Math.sin(t*1.65+1.2)*.055-gesture;
              parts.arms[0].rotation.x=speaking?-.08-Math.max(0,Math.sin(t*5.4))*.12:0;
              parts.arms[1].rotation.x=speaking?-.08-Math.max(0,Math.sin(t*5.4+1))*.12:0;
              if(t-lastBlink>3.0+Math.abs(Math.sin(t*.31))*2.2){lastBlink=t;blinkUntil=t+.19;}
              const blink=Math.max(0,1-Math.abs(t-(blinkUntil-.095))/.095);
              const eyeOpen=listening?1.13:1;
              parts.eyes.forEach(e=>{e.scale.y=eyeOpen*(1-.88*blink);});
              // Sguardo con piccoli spostamenti, senza scatti.
              const lookX=Math.sin(t*.53)*.018+Math.sin(t*1.37)*.006;
              const lookY=Math.sin(t*.41)*.009+(listening?.008:0);
              parts.pupils.forEach((p,i)=>{
                p.position.x=.01+lookX+(i===0?-.002:.002);
                p.position.y=-.005+lookY;
              });
              // Bocca animata solo durante la voce; a riposo mantiene la forma originale.
              parts.mouth.scale.y=speaking?.025+.075*(.5+.5*Math.sin(t*15.5)):.025;
              parts.mouth.scale.x=speaking? .07+.012*Math.sin(t*15.5):.07;
            }
            renderer.render(scene,camera);requestAnimationFrame(animate);
          }
          avatar.animate=animate;requestAnimationFrame(animate);
        }
        if(!el.contains(avatar.renderer.domElement)){el.innerHTML='';el.appendChild(avatar.renderer.domElement);}
        avatar.build(selected);
      }

      const mascotSlugs=['tino','capocantiere','tecnico','tecnica','cagnolino','gattino','volpe','leone','panda','dinosauro','astronauta','supereroe','mago','pompiere','esploratore','ranocchio','pinguino','orsetto','gufo','alieno','riccio'];
      // Coordinate calibrate sul canvas 512x640 di ogni mascotte: [centro x %, centro y %, larghezza %].
      const mascotMouths={
        tino:[49.7,44.8,11],capocantiere:[49.8,39.8,9],tecnico:[49.2,39.2,9],tecnica:[50,39.2,9],cagnolino:[52,48.5,10],
        gattino:[51,47.5,8],volpe:[49,49,8],leone:[50.4,52,10],panda:[50.5,47,8],dinosauro:[55,44,12],
        astronauta:[50,37.1,9],supereroe:[50.1,34.8,9],mago:[52,43.5,8],pompiere:[49.6,37.1,9],esploratore:[49.7,38.3,10],
        ranocchio:[49.8,58,18],pinguino:[49.9,44.5,9],orsetto:[50,50.5,10],gufo:[50.1,44.8,8],alieno:[50.2,54,10],riccio:[52.5,62,10]
      };
      let mascotBlinkTimer=null;
      function scheduleMascotBlink(){
        if(mascotBlinkTimer)return;
        mascotBlinkTimer=setTimeout(()=>{
          mascotBlinkTimer=null;
          const stage=document.querySelector('#ta-avatar .ta-mascot-stage');
          if(stage&&animations&&!document.hidden){stage.classList.add('ta-blinking');setTimeout(()=>stage.classList.remove('ta-blinking'),175);}
          scheduleMascotBlink();
        },2800+Math.random()*3400);
      }
      function pulseMascotMouth(){
        const mouth=document.querySelector('#ta-avatar .ta-mascot-mouth');
        if(!mouth||!animations||typeof mouth.animate!=='function')return;
        mouth.animate([
          {opacity:1,transform:'translate(-50%,-50%) scale(1,1.12)'},
          {opacity:.45,transform:'translate(-50%,-50%) scale(.78,.4)'}
        ],{duration:190,easing:'ease-out'});
      }
      function renderCharacter(){
        const el=document.getElementById('ta-avatar');if(!el)return;
        const ch=characters[selected]||characters[0],name=ch[1],slug=mascotSlugs[selected]||mascotSlugs[0];
        el.setAttribute('role','img');el.setAttribute('aria-label',name);el.title=name;
        el.style.background='transparent';el.style.animation='none';
        const stage=document.createElement('div');stage.className='ta-mascot-stage';
        const img=document.createElement('img');
        img.className='ta-mascot-img';img.alt=name;img.draggable=false;
        img.src='./mascotte-cartoon/'+slug+'.svg?v=3';
        img.onerror=()=>{stage.remove();renderCharacter3D();};
        const mouth=document.createElement('span');mouth.className='ta-mascot-mouth';mouth.setAttribute('aria-hidden','true');
        const pos=mascotMouths[slug]||[50,30,9];
        mouth.style.left=pos[0]+'%';
        mouth.style.top=(2.4+pos[1]*.952).toFixed(2)+'%';
        mouth.style.width=pos[2]+'%';
        stage.appendChild(img);stage.appendChild(mouth);
        el.innerHTML='';el.appendChild(stage);
        el.onpointermove=event=>{
          if(!animations)return;
          const r=el.getBoundingClientRect(),dx=((event.clientX-r.left)/Math.max(r.width,1)-.5)*2;
          stage.style.setProperty('--look-x',(dx*2.2).toFixed(2)+'px');
          stage.style.setProperty('--look-rot',(dx*1.4).toFixed(2)+'deg');
        };
        el.onpointerleave=()=>{stage.style.setProperty('--look-x','0px');stage.style.setProperty('--look-rot','0deg');};
        el.onclick=()=>{
          if(!animations)return;
          stage.classList.remove('ta-tapped');void stage.offsetWidth;stage.classList.add('ta-tapped');
          setTimeout(()=>stage.classList.remove('ta-tapped'),580);
        };
        scheduleMascotBlink();
      }
      // Tino vocale: riconoscimento e sintesi del browser, senza fingere un collegamento IA remoto.
      function tinoSpeak(text){
        const assistant=document.getElementById('turni-assistant'); if(assistant){assistant.classList.add('ta-speaking');assistant.classList.remove('ta-listening');}
        const box=document.getElementById('ta-message'); if(box) box.textContent=text;
        if('speechSynthesis' in window){ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang='it-IT'; u.rate=1; u.onboundary=pulseMascotMouth; u.onend=u.onerror=()=>{const a=document.getElementById('turni-assistant');if(a)a.classList.remove('ta-speaking');}; speechSynthesis.speak(u); } else if(assistant){assistant.classList.remove('ta-speaking');}
      }
      let pendingVoiceAction = null;
      function localISODate(offsetDays=0){
        const d=new Date(); d.setDate(d.getDate()+offsetDays);
        return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      }
      function dateLabel(iso){return new Date(iso+'T00:00:00').toLocaleDateString('it-IT');}
      function voiceDate(text){
        if(/\bieri\b/.test(text)) return localISODate(-1);
        if(/\b(domani)\b/.test(text)) return localISODate(1);
        if(/\b(dopodomani)\b/.test(text)) return localISODate(2);
        if(/\b(oggi)\b/.test(text)) return localISODate();
        const dm=text.match(/\b(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}))?\b/);
        if(dm){
          const y=dm[3]?Number(dm[3]):new Date().getFullYear(),m=Number(dm[2]),d=Number(dm[1]);
          const check=new Date(y,m-1,d);
          if(check.getFullYear()!==y||check.getMonth()!==m-1||check.getDate()!==d) return null;
          return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
        }
        const days=['domenica','lunedì','lunedi','martedì','martedi','mercoledì','mercoledi','giovedì','giovedi','venerdì','venerdi','sabato'];
        const found=days.findIndex(x=>text.includes(x));
        if(found>=0){
          const map=[0,1,1,2,2,3,3,4,4,5,5,6];
          const target=map[found],now=new Date(),delta=(target-now.getDay()+7)%7||7;
          return localISODate(delta);
        }
        return localISODate();
      }
      function parseVoiceShift(q){
        const text=q.toLowerCase();
        if(!/(aggiungi|registra|segna|inserisci|crea|ho fatto|ho lavorato).{0,55}(turno|ore|ora)|turno.{0,30}(aggiungi|registra|segna|inserisci)/.test(text)) return null;
        const hm=text.match(/(\d+(?:[,.]\d+)?)\s*(?:ore|ora|h)\b/);
        const hours=hm?Number(hm[1].replace(',','.')):8;
        if(!Number.isFinite(hours)||hours<0.5||hours>24) return {error:'Le ore devono essere comprese tra 0,5 e 24.'};
        let type='Giorno';
        if(/\b(notturno|notturna|notte)\b/.test(text)) type='Notte';
        else if(/\b(pioggia)\b/.test(text)) type='Pioggia';
        else if(/\b(giorno|diurno|diurna)\b/.test(text)) type='Giorno';
        const date=voiceDate(text);
        if(!date) return {error:'Non ho riconosciuto una data valida. Ripeti giorno e mese.'};
        let cantiere='';
        const cm=text.match(/\bcantiere\s+(.+)$/);
        if(cm) cantiere=cm[1].replace(/\b\d+(?:[,.]\d+)?\s*(?:ore|ora|h)\b.*$/,'')
          .replace(/\b(turno|diurno|diurna|notturno|notturna|notte|giorno|pioggia|oggi|ieri|domani|ho fatto|ho lavorato)\b/gi,'')
          .replace(/[,.!?]+$/,'').trim();
        return {kind:'add',shift:{date,type,hours,cantiere,notes:''}};
      }
      function stageVoiceAction(action,question){pendingVoiceAction=action;tinoSpeak(question+' Di’ sì per confermare oppure no per annullare.');}
      function voiceConfirm(){
        if(!pendingVoiceAction) return;
        const action=pendingVoiceAction; pendingVoiceAction=null;
        if(action.kind==='add'){
          const s=action.shift;
          shifts.push({id:Date.now(),date:s.date,type:s.type,hours:s.hours,cantiere:s.cantiere,notes:s.notes});
          syncMonth(s.date.slice(0,7)); saveAndRender();
          if(window.TurniAssistant) TurniAssistant.react(s.type==='Notte'?'night':s.type==='Pioggia'?'rain':'hello');
          tinoSpeak('Fatto! Ho registrato '+s.hours+' ore di turno '+s.type.toLowerCase()+' per il '+dateLabel(s.date)+(s.cantiere?' al cantiere '+s.cantiere:'')+'.');
        } else if(action.kind==='delete'){
          shifts=shifts.filter(s=>s.id!==action.shift.id);
          saveAndRender(); tinoSpeak('Fatto, ho eliminato il turno del '+dateLabel(action.shift.date)+'.');
        } else if(action.kind==='move'){
          const s=shifts.find(x=>x.id===action.shift.id);
          if(!s){tinoSpeak('Non trovo più quel turno. Non ho modificato nulla.');return;}
          s.date=action.to; syncMonth(action.to.slice(0,7)); saveAndRender();
          tinoSpeak('Fatto! Ho spostato il turno al '+dateLabel(action.to)+'.');
        }
      }
      function findVoiceShift(date){
        return shifts.filter(s=>s.date===date);
      }
      function parseVoiceCommand(q){
        const text=String(q||'').toLowerCase().trim();
        const now=new Date();
        const monthNames=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
        const monthIndex=monthNames.findIndex(m=>new RegExp('\\b'+m+'\\b').test(text));
        let periodStart=null,periodEnd=null,periodLabel='';
        const yearMatch=text.match(/\b(20\d{2})\b/);
        const requestedYear=yearMatch?Number(yearMatch[1]):now.getFullYear();
        if(/\b(questo mese|questo mese|nel mese corrente|mese corrente)\b/.test(text)||(/\b(mese|mensile)\b/.test(text)&&monthIndex<0&&!/\banno\b/.test(text))){
          periodStart=new Date(now.getFullYear(),now.getMonth(),1);
          periodEnd=new Date(now.getFullYear(),now.getMonth()+1,1);
          periodLabel=monthNames[now.getMonth()]+' '+now.getFullYear();
        } else if(monthIndex>=0){
          periodStart=new Date(requestedYear,monthIndex,1);
          periodEnd=new Date(requestedYear,monthIndex+1,1);
          periodLabel=monthNames[monthIndex]+' '+requestedYear;
        } else if(/\b(quest'anno|questo anno|anno corrente|annuali|nell'anno)\b/.test(text)||/\bore\b.*\banno\b/.test(text)){
          periodStart=new Date(requestedYear,0,1);
          periodEnd=new Date(requestedYear+1,0,1);
          periodLabel=String(requestedYear);
        } else if(/\b(questa settimana|settimana corrente|questa settimana)\b/.test(text)){
          const day=(now.getDay()+6)%7;
          periodStart=new Date(now);periodStart.setDate(now.getDate()-day);periodStart.setHours(0,0,0,0);
          periodEnd=new Date(periodStart);periodEnd.setDate(periodStart.getDate()+7);
          periodLabel='questa settimana';
        } else if(/\b(settimana scorsa|la settimana scorsa|settimana passata)\b/.test(text)){
          const day=(now.getDay()+6)%7;
          periodStart=new Date(now);periodStart.setDate(now.getDate()-day-7);periodStart.setHours(0,0,0,0);
          periodEnd=new Date(periodStart);periodEnd.setDate(periodStart.getDate()+7);
          periodLabel='la settimana scorsa';
        } else if(/\b(oggi|nella giornata di oggi)\b/.test(text)){
          periodStart=new Date(now.getFullYear(),now.getMonth(),now.getDate());
          periodEnd=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
          periodLabel='oggi';
        } else if(/\b(ieri|nella giornata di ieri)\b/.test(text)){
          periodStart=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);
          periodEnd=new Date(now.getFullYear(),now.getMonth(),now.getDate());
          periodLabel='ieri';
        }

        if(/\b(cancella|elimina|rimuovi)\b/.test(text)){
          const date=voiceDate(text),matches=findVoiceShift(date);
          if(matches.length===0) return {answer:'Non trovo turni registrati per '+dateLabel(date)+'.'};
          if(matches.length>1) return {answer:'Per '+dateLabel(date)+' ci sono '+matches.length+' turni. Per sicurezza seleziona il turno dal calendario.'};
          return {action:{kind:'delete',shift:matches[0]},question:'Vuoi eliminare il turno del '+dateLabel(date)+' ('+matches[0].hours+' ore, '+matches[0].type+')?'};
        }
        if(/\b(sposta|rimanda|trasferisci)\b/.test(text)){
          const source=/\bieri\b/.test(text)?localISODate(-1):/\boggi\b/.test(text)?localISODate():localISODate(1);
          const matches=findVoiceShift(source),to=voiceDate(text.replace(/\b(domani|oggi|ieri)\b/g,''));
          if(matches.length===0) return {answer:'Non trovo un turno da spostare per '+dateLabel(source)+'.'};
          if(matches.length>1) return {answer:'Ci sono più turni in quella data. Per sicurezza scegli quello dal calendario.'};
          if(to===source) return {answer:'Dimmi anche a quale giorno vuoi spostarlo, per esempio a venerdì.'};
          return {action:{kind:'move',shift:matches[0],to},question:'Vuoi spostare il turno del '+dateLabel(source)+' al '+dateLabel(to)+'?'};
        }

        const asksHours=/\b(quante|quanta|quanto|totale|totali|riepilogo|bilancio)\b/.test(text)&&/\b(ore|ora|lavorat|turni|notturn|giorno|pioggia)\b/.test(text);
        const asksShifts=/\b(quanti|quante|numero|conteggio)\b/.test(text)&&/\b(turni|giorni|notti)\b/.test(text);
        const asksSite=/\b(cantiere|cantieri|luogo)\b/.test(text);
        const asksStats=asksHours||asksShifts||asksSite;
        if(asksStats){
          let selected=shifts.filter(s=>{
            const d=new Date(String(s.date||'')+'T00:00:00');
            return !Number.isNaN(d.getTime())&&(!periodStart||(d>=periodStart&&d<periodEnd));
          });
          let siteMatch=text.match(/\b(?:cantiere|nel cantiere|del cantiere|sul cantiere)\s+(.+?)(?:\s+(?:questo mese|quest'anno|questa settimana|settimana scorsa|nel mese|a gennaio|a febbraio|a marzo|ad aprile|a maggio|a giugno|a luglio|ad agosto|a settembre|a ottobre|a novembre|a dicembre))?$/i);
          let siteName=siteMatch?siteMatch[1].replace(/[?.!,]+$/,'').trim():'';
          if(siteName&&siteName!=='tutti'){
            const needle=siteName.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
            selected=selected.filter(s=>String(s.cantiere||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(needle.toLowerCase()));
            if(!selected.length) return {answer:'Non trovo turni per il cantiere '+siteName+(periodLabel?' in '+periodLabel:'')+'.'};
          }
          let typeFilter=null;
          if(/\b(notturn|notte|notti)\b/.test(text)) typeFilter='Notte';
          else if(/\b(pioggia)\b/.test(text)) typeFilter='Pioggia';
          else if(/\b(diurn|giorno|giorni)\b/.test(text)) typeFilter='Giorno';
          if(typeFilter) selected=selected.filter(s=>String(s.type||'').toLowerCase()===typeFilter.toLowerCase());
          const total=selected.reduce((sum,s)=>sum+Number(s.hours||0),0);
          const count=selected.length;
          const scope=periodLabel?' '+periodLabel:'';
          const siteText=siteName?' al cantiere '+siteName:'';
          const typeText=typeFilter==='Notte'?' notturni':typeFilter==='Pioggia'?' di pioggia':typeFilter==='Giorno'?' diurni':'';
          if(asksSite&&!asksHours&&!asksShifts){
            const sites=[...new Set(shifts.map(s=>String(s.cantiere||'').trim()).filter(Boolean))];
            if(!sites.length) return {answer:'Non risultano cantieri associati ai turni registrati.'};
            const summary=sites.map(name=>{const rows=shifts.filter(s=>String(s.cantiere||'').trim().toLowerCase()===name.toLowerCase());return name+': '+rows.reduce((a,s)=>a+Number(s.hours||0),0)+' ore ('+rows.length+' turni)';});
            return {answer:'Ecco il riepilogo dei cantieri: '+summary.join('; ')+'.'};
          }
          if(asksShifts&&!asksHours) return {answer:'Hai registrato '+count+' turni'+typeText+scope+siteText+'.'};
          if(count===0) return {answer:'Non risultano turni registrati'+typeText+scope+siteText+'.'};
          return {answer:'Hai lavorato '+total.toLocaleString('it-IT',{maximumFractionDigits:2})+' ore in '+count+' turni'+typeText+scope+siteText+'.'};
        }
        return null;
      }
      async function tinoAskAI(heard){
        const endpoint=String(window.TINO_AI_ENDPOINT||'').trim();
        if(!endpoint) return '';
        try{
          const recent=shifts.slice(-120).map(s=>({date:s.date,hours:s.hours,type:s.type,cantiere:s.cantiere||''}));
          const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:heard,shifts:recent})});
          const data=await res.json();
          if(!res.ok) return data.error||'In questo momento non riesco a raggiungere il mio cervello IA.';
          return data.answer||'Non ho ricevuto una risposta. Riproviamo?';
        }catch(err){
          return 'Non riesco a collegarmi al mio server IA. Controlliamo l’indirizzo e la connessione.';
        }
      }
      function tinoListen(){
        const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
        if(!SR){tinoSpeak('Il riconoscimento vocale non è disponibile in questo browser. Puoi comunque scrivermi dalla chat.');return;}
        const r=new SR(); r.lang='it-IT'; r.interimResults=false; r.maxAlternatives=1;
        const assistant=document.getElementById('turni-assistant');if(assistant)assistant.classList.add('ta-listening');tinoSpeak('Ti ascolto! Dimmi pure.');
        r.onresult=async e=>{
          const assistant=document.getElementById('turni-assistant');if(assistant)assistant.classList.remove('ta-listening');
          const heard=e.results[0][0].transcript,q=heard.toLowerCase().trim();
          if(pendingVoiceAction){
            if(/\b(sì|si|confermo|salva|va bene|esatto|ok)\b/.test(q)){voiceConfirm();return;}
            if(/\b(no|annulla|cancella|lascia stare)\b/.test(q)){pendingVoiceAction=null;tinoSpeak('Va bene, annullato. Non ho modificato il calendario.');return;}
            tinoSpeak('Ho un’operazione in attesa. Di’ sì per confermare oppure no per annullare.');return;
          }
          const parsed=parseVoiceShift(q);
          if(parsed){
            if(parsed.error){tinoSpeak(parsed.error);return;}
            const s=parsed.shift;
            stageVoiceAction({kind:'add',shift:s},'Ho capito: '+s.hours+' ore, turno '+s.type.toLowerCase()+', data '+dateLabel(s.date)+(s.cantiere?', cantiere '+s.cantiere:'')+'. Vuoi registrarlo?');return;
          }
          const command=parseVoiceCommand(q);
          if(command){
            if(command.answer){tinoSpeak(command.answer);return;}
            stageVoiceAction(command.action,command.question);return;
          }
          tinoSpeak('Un momento, ci penso...');
          const answer=await tinoAskAI(heard);
          tinoSpeak(answer);
        };
        r.onerror=()=>{const assistant=document.getElementById('turni-assistant');if(assistant)assistant.classList.remove('ta-listening');tinoSpeak('Non sono riuscito a sentirti. Riproviamo?');};
        r.start();
      }
      window.TinoVoice={listen:tinoListen,speak:tinoSpeak};
      function apply(){const root=document.getElementById('turni-assistant'),show=document.getElementById('ta-show');if(!root||!show)return;root.classList.toggle('ta-hidden',!visible);root.style.setProperty('display',visible?'flex':'none','important');root.style.setProperty('visibility',visible?'visible':'hidden','important');root.style.setProperty('opacity',visible?'1':'0','important');root.classList.toggle('ta-roaming',visible&&movement&&animations);root.classList.toggle('ta-no-animations',!animations);show.style.display=visible?'none':'block';const moveBtn=document.getElementById('ta-movement-toggle');if(moveBtn)moveBtn.textContent='Movimento: '+(movement?'ON':'OFF');renderCharacter();const sel=document.getElementById('ta-character');if(sel)sel.value=String(selected);const anim=document.getElementById('ta-animation-toggle');if(anim)anim.textContent='Animazioni: '+(animations?'ON':'OFF');const avatar=root.querySelector('.ta-avatar');if(avatar)avatar.style.animation=animations?'ta-float 2.4s ease-in-out infinite':'none';}
      function react(type){const root=document.getElementById('turni-assistant');if(!root)return;const a=messages[type]||['Sono qui se ti serve una mano!'];document.getElementById('ta-message').textContent=a[Math.floor(Math.random()*a.length)];root.classList.remove('ta-celebrate','ta-night','ta-rain','ta-warning');if(animations){const c=type==='goal'?'ta-celebrate':type==='night'?'ta-night':type==='rain'?'ta-rain':type==='warning'?'ta-warning':'';if(c){void root.offsetWidth;root.classList.add(c);}}}
      function toggle(){visible=!visible;localStorage.setItem('ta-visible',visible?'1':'0');apply();}
      function choose(v){selected=Math.max(0,Math.min(20,Number(v)||0));localStorage.setItem('ta-character',String(selected));apply();react('hello');}
      function toggleAnimations(){animations=!animations;localStorage.setItem('ta-animations',animations?'1':'0');apply();}
      function toggleMovement(){movement=!movement;localStorage.setItem('ta-movement',movement?'1':'0');apply();}
      window.TurniAssistant={toggle,choose,toggleAnimations,toggleMovement,react,characters};
      function init(){const sel=document.getElementById('ta-character');if(sel){sel.innerHTML=characters.map((c,i)=>'<option value="'+i+'">'+c[0]+' '+c[1]+'</option>').join('');sel.value=String(selected);}apply();}
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
    })();
    