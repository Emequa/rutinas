'use strict';
/* ---------- utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const kg=w=>w==null?'–':String(w).replace('.',',');
const redondea=n=>Math.round(n*100)/100;
const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fecha=(d,anyo=true)=>new Date(d+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'short',...(anyo?{year:'numeric'}:{})});
const I={
 atras:'<path d="M15 4l-8 8 8 8"/>',sig:'<path d="M9 4l8 8-8 8"/>',mas:'<path d="M12 4v16M4 12h16"/>',menos:'<path d="M4 12h16"/>',ok:'<path d="M4 12.5l5.5 5.5L20 6.5"/>',
 rut:'<path d="M4 5h8M4 12h12M4 19h16" stroke-width="4"/>',ej:'<path d="M2 12h20M6 6v12M18 6v12M3.5 9v6M20.500 9v6"/>',prog:'<path d="M3 19h6v-6h6V6h6"/>',
 aj:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
 asa:'<path d="M4 9h16M4 15h16"/>',x:'<path d="M5 5l14 14M19 5L5 19"/>',video:'<path d="M7 4l13 8-13 8z"/>',pausa:'<path d="M5 4h5v16H5zM14 4h5v16h-5z"/>',play:'<path d="M6 3l15 9-15 9z"/>'};
const ico=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- datos ---------- */
const CLAVE='rutinas.v1',LIB=new Map(EJ.map(e=>[e.id,e]));
const MUSC=['Pecho','Hombro','Tríceps','Dorsal','Espalda media','Trapecio','Lumbar','Bíceps','Antebrazo','Cuádriceps','Isquios','Glúteo','Aductores','Abductores','Gemelo','Abdomen','Cuello'];
const COLS=['lima','azul','tinta','blanco'],COLN={lima:'Lima',azul:'Azul',tinta:'Negro',blanco:'Blanco'};
const item=(ex,n=3,r=10,o={})=>({u:uid(),ex,mode:'f',n,r,w:null,sets:[],step:2.5,un:'r',...o});
function ejemplo(){
  const p=(ex,rs)=>item(ex,rs.length,rs[0],{mode:'p',sets:rs.map(r=>({r,w:null}))});
  return{v:1,rut:[
   {id:uid(),name:'Push',col:'lima',items:[p('Barbell_Bench_Press_-_Medium_Grip',[12,10,8,8]),item('Incline_Dumbbell_Press'),item('Seated_Dumbbell_Press'),item('Side_Lateral_Raise',4,12),item('Triceps_Pushdown_-_Rope_Attachment',3,12),item('Triceps_Overhead_Extension_with_Rope',3,12)]},
   {id:uid(),name:'Pull',col:'azul',items:[item('Wide-Grip_Lat_Pulldown',4,10),p('Bent_Over_Barbell_Row',[12,10,8,8]),item('Seated_Cable_Rows'),item('Face_Pull',3,12),item('Barbell_Curl'),item('Hammer_Curls',3,12)]},
   {id:uid(),name:'Leg',col:'tinta',items:[p('Barbell_Squat',[12,10,8,8]),item('Leg_Press'),item('Romanian_Deadlift'),item('Leg_Extensions',3,12),item('Lying_Leg_Curls',3,12),item('Standing_Calf_Raises',4,12)]}],
   mios:[],extra:{},log:{},done:{},copia:null}
}
let S;
try{S=JSON.parse(localStorage.getItem(CLAVE))}catch(e){}
if(!S||!Array.isArray(S.rut))S=ejemplo();
function guarda(){try{localStorage.setItem(CLAVE,JSON.stringify(S))}catch(e){toast('No se ha podido guardar: el iPhone no deja espacio')}}
const EX=id=>S.mios.find(e=>e.id===id)||LIB.get(id)||{id,es:'Ejercicio borrado',en:'',m:'',s:[],q:'',t:[],roto:1};
const nom=e=>e.es||e.en;
const rutina=id=>S.rut.find(r=>r.id===id);
const topW=i=>i.mode==='p'?i.sets.reduce((a,s)=>s.w!=null&&(a==null||s.w>a)?s.w:a,null):i.w;

/* fotos propias: IndexedDB, con copia en memoria */
const FOTOS={};let DB=null;
const abre=()=>new Promise(r=>{try{const q=indexedDB.open('rutinas',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>{DB=q.result;const s=DB.transaction('f').objectStore('f'),c=s.openCursor();c.onsuccess=()=>{const k=c.result;if(k){FOTOS[k.key]=k.value;k.continue()}else r()};c.onerror=()=>r()};q.onerror=()=>r()}catch(e){r()}});
const ponFotos=(id,arr)=>new Promise((ok,mal)=>{if(arr&&arr.length)FOTOS[id]=arr;else delete FOTOS[id];if(!DB)return mal();const t=DB.transaction('f','readwrite'),s=t.objectStore('f');arr&&arr.length?s.put(arr,id):s.delete(id);t.oncomplete=ok;t.onerror=t.onabort=mal});
function imgs(e){
  if(FOTOS[e.id])return{l:FOTOS[e.id],b:0};
  if(!LIB.has(e.id))return{l:[],b:0};
  return{l:[0,1].map(k=>window.IMGS?IMGS[e.id+'-'+k]:`img/${e.id}-${k}.webp`).filter(Boolean),b:1};
}
function mini(e){const f=imgs(e),u=f.l[1]||f.l[0];return`<span class="mini">${u?`<img src="${esc(u)}" alt="" loading="lazy" class="${f.b?'bib':''}">`:ico('ej')}</span>`}

/* registro automático del peso */
function anota(r,i){
  const w=topW(i),d=hoy();let g=S.log[i.u];
  if(!g){if(w==null)return;g=S.log[i.u]={ex:i.ex,r:r.name,p:[]}}
  g.r=r.name;const p=g.p,u=p[p.length-1];
  if(u&&u.d===d)p.pop();
  const a=p[p.length-1];
  if(w!=null&&(!a||a.w!==w))p.push({d,w});
  if(!p.length)delete S.log[i.u];
}
/* marcas de la sesión: caducan solas a las 6 horas */
function hechos(r){const d=S.done[r.id];return d&&Date.now()-d.t<216e5?d.ids:{}}
function marca(r,u){const h={...hechos(r)};h[u]?delete h[u]:h[u]=1;S.done[r.id]={t:Date.now(),ids:h};guarda();return!!h[u]}

/* ---------- avisos ---------- */
let tt,tToast=0;
function toast(txt,btn,fn){tToast=Date.now();const t=$('#toast');t.innerHTML=`<span>${esc(txt)}</span>${btn?`<button>${esc(btn)}</button>`:''}`;t.classList.add('ve');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('ve'),btn?6000:2600);if(btn)$('button',t).onclick=()=>{t.classList.remove('ve');fn()}}
function conDeshacer(txt,fn){const a=JSON.stringify(S);fn();guarda();toast(txt,'Deshacer',()=>{S=JSON.parse(a);guarda();pinta()})}
function pregunta(tit,txt,ok,malo){return new Promise(r=>{const d=$('#dlg');d.innerHTML=`<h2>${esc(tit)}</h2><p>${esc(txt)}</p><button class="boton ${malo?'malo':'pri'}" value="1">${esc(ok)}</button><button class="boton" value="">Cancelar</button>`;let v=false;$$('button',d).forEach(b=>b.onclick=()=>{v=!!b.value;d.close()});d.onclose=()=>r(v);d.showModal()})}

/* ---------- navegación ---------- */
let cur=history.state?.n||0,mismo=false,ultimo=null;
const ir=h=>{location.hash=h},cambia=h=>{if(location.hash===('#'+h))return pinta();mismo=true;location.replace('#'+h)};
const altura={};
const tabs=a=>`<nav class="tabs">${[['/','rut','Rutinas'],['/ej','ej','Ejercicios'],['/prog','prog','Progreso'],['/aj','aj','Ajustes']].map(t=>`<a href="#${t[0]}" ${a===t[0]?'aria-current="page"':''}>${ico(t[1])}${t[2]}</a>`).join('')}</nav>`;
const volver=(h,cl='ico')=>`<button class="${cl}" data-a="volver" data-h="${esc(h)}" aria-label="Volver">${ico('atras')}</button>`;
function pinta(){
  const h=location.hash.slice(1)||'/';const[,a,b,c]=h.split('/').map(decodeURIComponent);const app=$('#app');
  if(ultimo!==null&&ultimo!==h){altura[ultimo]=scrollY}
  const nuevo=ultimo!==h;ultimo=h;soltar();
  const V={'':vInicio,r:vRutina,ed:vEditar,i:vItem,ej:vLib,add:vLib,e:vFicha,f:vForm,prog:vProg,p:vProgDet,aj:vAjustes}[a]||vInicio;
  if(V!==vForm)borrador=null;
  app.innerHTML=V(b,c)||'';
  if(app.dataset.v){delete app.dataset.v}
  despues();
  if(nuevo)scrollTo(0,['','r','ej','add','prog'].includes(a)?altura[h]||0:0);
}
addEventListener('hashchange',()=>{const n=history.state?.n;if(n==null){if(!mismo)cur++;history.replaceState({n:cur},'')}else cur=n;mismo=false;if(Date.now()-tToast>400)$('#toast').classList.remove('ve');pinta()});

/* ---------- pantallas ---------- */
const enCasa=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const esIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent);
function vInicio(){
  return`<h1 hidden>Rutinas</h1>${esIOS()&&!enCasa()&&!window.IMGS?`<div class="aviso"><b>Instálala antes de meter tus pesos.</b> En Safari, toca Compartir y luego «Añadir a pantalla de inicio». La app instalada guarda sus datos aparte.</div>`:''}
  <div class="bloques">${S.rut.map(r=>{const h=hechos(r),n=r.items.filter(i=>h[i.u]).length;
    return`<a class="bloque f-${r.col}" href="#/r/${r.id}"><span class="nombre ${r.name.length>8?'largo':''}">${esc(r.name)}</span><span class="pie"><span>${r.items.length===1?'1 ejercicio':r.items.length+' ejercicios'}</span>${n?`<span class="tramos" role="img" aria-label="${n} de ${r.items.length} hechos">${r.items.map(i=>`<i class="${h[i.u]?'si':''}"></i>`).join('')}</span>`:''}</span></a>`}).join('')}</div>
  <button class="nueva" data-a="nuevaRutina">Crear rutina ${ico('mas')}</button>${tabs('/')}`;
}
function cargaTxt(i){
  const u=i.un==='s'?' s':'';
  if(i.mode==='p'){const ws=i.sets.map(s=>s.w).filter(w=>w!=null),a=Math.min(...ws),b=Math.max(...ws);
    return`${i.sets.map(s=>s.r).join(' / ')}${u}${ws.length?` <span class="kg">${a===b?kg(a):kg(a)+' a '+kg(b)} kg</span>`:''}`}
  return`${i.n} × ${i.r}${u}${i.w!=null?` <span class="kg">${kg(i.w)} kg</span>`:''}`;
}
function vRutina(id){
  const r=rutina(id);if(!r)return vInicio();const h=hechos(r),n=r.items.filter(i=>h[i.u]).length;
  return`<header class="cab f-${r.col}" ${r.col==='blanco'?'style="border-bottom:1px solid"':''}><div class="fila">${volver('/')}<a class="texto" href="#/ed/${r.id}">Editar</a></div><h1 style="font-size:${r.name.length>8?34:52}px">${esc(r.name)}</h1><p id="cuenta" style="margin-top:8px;font-weight:550">${cuenta(r)}</p></header>
  ${r.items.length?`<ul class="lista">${r.items.map(i=>{const e=EX(i.ex);return`<li class="${h[i.u]?'ok':''}"><a class="fila-ej" href="#/i/${r.id}/${i.u}">${mini(e)}<span class="t"><b>${esc(nom(e))}</b>${e.es&&e.en?`<span class="en" lang="en">${esc(e.en)}</span>`:''}<span class="carga num">${cargaTxt(i)}</span></span></a><button class="marca" role="checkbox" aria-checked="${!!h[i.u]}" aria-label="Hecho: ${esc(nom(e))}" data-a="marca" data-r="${r.id}" data-u="${i.u}"><span>${ico('ok')}</span></button></li>`}).join('')}</ul>`:`<div class="vacio"><p>Esta rutina todavía no tiene ejercicios.</p></div>`}
  <a class="nueva" href="#/add/${r.id}">Añadir ejercicio ${ico('mas')}</a>${tabs('/')}`;
}
const cuenta=r=>{const h=hechos(r),n=r.items.filter(i=>h[i.u]).length;return n?(n===r.items.length?'Rutina completada':`${n} de ${r.items.length} hechos`):(r.items.length===1?'1 ejercicio':r.items.length+' ejercicios')};

function vEditar(id){
  const r=rutina(id);if(!r)return vInicio();
  return`<header class="cab"><div class="fila">${volver('/r/'+id)}<button class="texto" data-a="volver" data-h="/r/${id}" style="color:var(--azul)">Listo</button></div>
  <label class="campo" style="margin:0"><span>Nombre de la rutina</span><input id="rn" value="${esc(r.name)}" maxlength="40" data-r="${id}" autocomplete="off" enterkeyhint="done"></label></header>
  <ul class="lista editar" id="orden" data-r="${id}" style="border-top:1px solid var(--linea)">${r.items.map(i=>{const e=EX(i.ex);return`<li data-u="${i.u}"><button class="asa" aria-label="Mover ${esc(nom(e))}. Usa las flechas arriba y abajo">${ico('asa')}</button><div class="fila-ej"><span class="t"><b>${esc(nom(e))}</b><span class="en num">${cargaTxt(i)}</span></span></div><button class="borra" data-a="quitaItem" data-r="${id}" data-u="${i.u}" aria-label="Quitar ${esc(nom(e))}">${ico('x')}</button></li>`}).join('')}</ul>
  <a class="nueva" href="#/add/${id}">Añadir ejercicio ${ico('mas')}</a>
  <section class="sec"><h2>Color</h2><div class="colores">${COLS.map(c=>`<button class="f-${c}" data-a="color" data-r="${id}" data-c="${c}" aria-label="${COLN[c]}" aria-pressed="${r.col===c}">${r.col===c?ico('ok'):''}</button>`).join('')}</div></section>
  <section class="sec">${S.rut[0]!==r?`<button class="boton" data-a="subeRut" data-r="${id}">Subir una posición en la lista</button>`:''}<button class="boton" data-a="duplica" data-r="${id}">Duplicar rutina</button><button class="boton malo" data-a="borraRut" data-r="${id}">Borrar rutina</button></section>${tabs('/')}`;
}

/* ficha común */
function bloqueFotos(e,h){const f=imgs(e);
  return`<div class="fotos ${f.l.length>1?'dos':''}">${volver(h,'volver')}${f.l.length?f.l.map((u,k)=>`<img src="${esc(u)}" class="${f.b?'bib':''}" alt="${k?'Posición final':'Posición inicial'}">`).join(''):`<div class="sinfoto">${esc(e.m||'Sin foto')}</div>`}${f.l.length>1?`<button class="estado" data-a="pausa" aria-label="Pausar o reanudar el movimiento">${ico('pausa')}</button>`:''}</div>`}
function bloqueInfo(e){const x=S.extra[e.id]||{},n=x.notas||e.notas,u=x.url||e.url;
  const y='https://www.youtube.com/results?search_query='+encodeURIComponent(e.es?'cómo hacer '+e.es+' técnica':(e.en||'')+' technique');
  return`${n?`<section class="sec"><h2>Mis notas</h2><p class="nota">${esc(n)}</p></section>`:''}
  ${e.t&&e.t.length?`<section class="sec"><h2>${LIB.has(e.id)&&!e.es?'Técnica (en inglés)':'Técnica'}</h2><ol class="pasos" ${LIB.has(e.id)&&!e.es?'lang="en"':''}>${e.t.map(t=>`<li>${esc(t)}</li>`).join('')}</ol></section>`:''}
  <section class="sec"><a class="boton" href="${esc(u||y)}" target="_blank" rel="noopener">${ico('video')}${u?'Ver mi vídeo':'Buscar vídeo en YouTube'}</a>
  ${e.roto?'':`<a class="boton" href="#/f/${encodeURIComponent(e.id)}">${LIB.has(e.id)?'Añadir mi foto, vídeo o notas':'Editar ejercicio'}</a>`}</section>`}
const bloqueTit=e=>`<div class="titulo"><h1>${esc(nom(e))}</h1><p class="sub">${e.es&&e.en?`<span lang="en">${esc(e.en)}</span><br>`:''}${esc([e.m,...(e.s||[])].filter(Boolean).join(', '))}${e.q?`. ${esc(e.q)}`:''}</p></div>`;

function vItem(rid,u){
  const r=rutina(rid),k=r?r.items.findIndex(i=>i.u===u):-1;if(k<0)return vInicio();
  const i=r.items[k],e=EX(i.ex),h=!!hechos(r)[u];
  return`${bloqueFotos(e,'/r/'+rid)}${bloqueTit(e)}<div id="carga" data-r="${rid}" data-u="${u}">${carga(i)}</div>${bloqueInfo(e)}
  <div class="accion"><button class="lado" data-a="otro" data-h="/i/${rid}/${r.items[k-1]?.u}" ${k?'':'disabled'} aria-label="Ejercicio anterior">${ico('atras')}</button><button class="central ${h?'hecho':''}" data-a="marcaFicha" data-r="${rid}" data-u="${u}" aria-pressed="${h}">${h?ico('ok')+'Hecho':'Marcar como hecho'}</button><button class="lado" data-a="otro" data-h="/i/${rid}/${r.items[k+1]?.u}" ${r.items[k+1]?'':'disabled'} aria-label="Ejercicio siguiente">${ico('sig')}</button></div>`;
}
const inW=(v,at,lab)=>`<input class="num" inputmode="decimal" enterkeyhint="done" autocomplete="off" placeholder="–" value="${v==null?'':kg(v)}" ${at} aria-label="${lab}">`;
function carga(i){
  const un=i.un==='s'?'segundos':'repeticiones',P=i.mode==='p',mx=topW(i)||0;
  const pasos=[.5,1,1.25,2,2.5,5,10];
  return`<div class="modo"><button data-a="modo" data-m="f" aria-pressed="${!P}">Peso fijo</button><button data-a="modo" data-m="p" aria-pressed="${P}">Pirámide</button></div>
  ${P?`<div class="todas"><span>Toda la pirámide</span><div><button class="pm" data-p="todas" data-d="-1" aria-label="Bajar todos los pesos">${ico('menos')}</button><button class="pm" data-p="todas" data-d="1" aria-label="Subir todos los pesos">${ico('mas')}</button></div></div>
  <ol class="escalera f-blanco">${i.sets.map((s,k)=>`<li class="escalon"><label class="rep"><input class="num" inputmode="numeric" enterkeyhint="done" value="${s.r}" data-n="r${k}" aria-label="${un} de la serie ${k+1}"><span>${i.un==='s'?'s':'×'}</span></label><div class="pista"><label class="barra f-azul" style="width:${s.w!=null&&mx?Math.max(38,s.w/mx*100):38}%">${inW(s.w,`data-n="w${k}"`,`Peso de la serie ${k+1} en kilos`)}<span>kg</span></label></div><button class="pm" data-p="${k}" data-d="-1" aria-label="Bajar peso de la serie ${k+1}">${ico('menos')}</button><button class="pm" data-p="${k}" data-d="1" aria-label="Subir peso de la serie ${k+1}">${ico('mas')}</button></li>`).join('')}</ol>
  <div class="series"><button data-a="menosSerie" ${i.sets.length<2?'disabled':''}>Quitar serie</button><button data-a="masSerie" ${i.sets.length>11?'disabled':''}>Añadir serie</button></div>`
  :`<div class="peso f-azul"><button data-p="w" data-d="-1" aria-label="Bajar peso">${ico('menos')}</button><label>${inW(i.w,'data-n="w"','Peso en kilos')}<span>kg</span></label><button data-p="w" data-d="1" aria-label="Subir peso">${ico('mas')}</button></div>
  <div class="dosis"><div><button class="pm" data-p="n" data-d="-1" aria-label="Quitar una serie">${ico('menos')}</button><span class="v"><b class="num">${i.n}</b>${i.n===1?'serie':'series'}</span><button class="pm" data-p="n" data-d="1" aria-label="Añadir una serie">${ico('mas')}</button></div><div><button class="pm" data-p="r" data-d="-1" aria-label="Menos ${un}">${ico('menos')}</button><span class="v"><b class="num">${i.r}</b>${i.un==='s'?'segundos':'reps'}</span><button class="pm" data-p="r" data-d="1" aria-label="Más ${un}">${ico('mas')}</button></div></div>`}
  <div class="ajuste"><label for="paso">Cada toque suma o resta</label><select id="paso" data-c="step">${pasos.map(p=>`<option value="${p}" ${p===i.step?'selected':''}>${kg(p)} kg</option>`).join('')}</select></div>
  <div class="ajuste"><label for="un">Contar en</label><select id="un" data-c="un"><option value="r">Repeticiones</option><option value="s" ${i.un==='s'?'selected':''}>Segundos</option></select></div>`;
}
function itemActual(){const c=$('#carga');if(!c)return[];const r=rutina(c.dataset.r);return[r,r.items.find(i=>i.u===c.dataset.u)]}
function refresca(){const[,i]=itemActual();if(i)$('#carga').innerHTML=carga(i)}
/* actualiza los valores sin rehacer los botones, para no cortar una pulsación larga */
function sincroniza(){const[,i]=itemActual();if(!i)return;const c=$('#carga'),t=document.createElement('div');t.innerHTML=carga(i);
  [['[data-n]',(a,b)=>a.value=b.getAttribute('value')],['.barra',(a,b)=>a.style.width=b.style.width],['.v',(a,b)=>a.innerHTML=b.innerHTML]].forEach(([q,f])=>{const n=$$(q,t);$$(q,c).forEach((x,k)=>n[k]&&f(x,n[k]))})}
function paso(p,d){
  const[r,i]=itemActual();if(!i)return;const suma=w=>Math.max(0,redondea((w??0)+d*i.step));
  if(p==='w'){if(i.w==null&&d<0)return;i.w=suma(i.w)}
  else if(p==='n')i.n=Math.min(12,Math.max(1,i.n+d));
  else if(p==='r'){const q=i.un==='s'?5:1;i.r=Math.min(600,Math.max(1,i.un==='s'?Math.max(5,i.r+d*q):i.r+d))}
  else if(p==='todas'){if(i.sets.every(s=>s.w==null)){toast('Escribe primero el peso de cada serie');return}i.sets.forEach(s=>{if(s.w!=null)s.w=suma(s.w)})}
  else{const s=i.sets[+p];if(s.w==null&&d<0)return;s.w=suma(s.w)}
  if(p!=='n'&&p!=='r')anota(r,i);guarda();sincroniza();
}

/* biblioteca */
let filtro={q:'',m:''},visto=30,obs;
const soltar=()=>{obs&&obs.disconnect()};
const TODOS=()=>[...S.mios,...EJ];
const indice=new Map();
const txt=e=>{if(!LIB.has(e.id))return norm([e.es,e.m].join(' '));if(!indice.has(e.id))indice.set(e.id,norm([e.es,e.en,e.m,e.q].join(' ')));return indice.get(e.id)};
function busca(){const q=norm(filtro.q).split(/\s+/).filter(Boolean);return TODOS().filter(e=>(!filtro.m||(filtro.m==='mios'?!LIB.has(e.id):e.m===filtro.m))&&q.every(t=>txt(e).includes(t)))}
let destino=null;
function vLib(rid){
  destino=rid?rutina(rid):null;visto=30;
  return`${destino?`<header class="cab f-${destino.col}"><div class="fila" style="margin-bottom:6px">${volver('/r/'+rid)}<button class="texto" data-a="volver" data-h="/r/${rid}">Listo</button></div><h1 style="font-size:26px">Añadir a ${esc(destino.name)}</h1></header>`:`<header class="cab"><h1>Ejercicios</h1></header>`}
  <div class="busca"><input id="q" type="search" placeholder="Buscar en español o inglés" value="${esc(filtro.q)}" autocomplete="off" autocorrect="off" enterkeyhint="search" aria-label="Buscar ejercicio"><div class="chips">${[['','Todos'],['mios','Mis ejercicios'],...MUSC.map(m=>[m,m])].map(([v,t])=>`<button data-a="chip" data-v="${v}" aria-pressed="${filtro.m===v}">${t}</button>`).join('')}</div></div>
  <div id="res">${resultados()}</div>${tabs(destino?'/':'/ej')}`;
}
function resultados(){
  const l=busca(),q=filtro.q.trim(),crear=`<a class="nueva" href="#/f/nuevo${destino?'/'+destino.id:''}">${q?`Crear «${esc(q)}»`:'Crear ejercicio propio'} ${ico('mas')}</a>`;
  if(!l.length)return`<div class="vacio"><p>${q?`No hay ningún ejercicio que coincida con «${esc(q)}»${filtro.m?' en este filtro':''}.`:'Todavía no has creado ningún ejercicio. Úsalo para las máquinas que no estén en la biblioteca.'}</p></div>${crear}`;
  return`<ul class="lista">${l.slice(0,visto).map(e=>{const p=destino&&destino.items.some(i=>i.ex===e.id);
   return`<li><a class="fila-ej" href="#/e/${encodeURIComponent(e.id)}">${mini(e)}<span class="t"><b>${esc(nom(e))}</b>${e.es&&e.en?`<span class="en" lang="en">${esc(e.en)}</span>`:''}<span class="en">${esc([e.m,e.q].filter(Boolean).join(', '))}</span></span></a>${destino?`<button class="mas ${p?'puesto':''}" data-a="mete" data-e="${esc(e.id)}" aria-label="${p?'Ya está en la rutina. Añadir otra vez':'Añadir'} ${esc(nom(e))}">${ico(p?'ok':'mas')}</button>`:''}</li>`}).join('')}</ul>${l.length>visto?'<div id="fin" style="height:80px"></div>':crear}`;
}
function centinela(){const f=$('#fin');if(!f)return;soltar();obs=new IntersectionObserver(x=>{if(x[0].isIntersecting){visto+=30;$('#res').innerHTML=resultados();centinela()}},{rootMargin:'600px'});obs.observe(f)}
function vFicha(id){const e=EX(id);return`${bloqueFotos(e,'/ej')}${bloqueTit(e)}<section class="sec"><h2>Añadir a una rutina</h2>${S.rut.map(r=>`<button class="boton" data-a="meteEn" data-r="${r.id}" data-e="${esc(id)}">${esc(r.name)}</button>`).join('')||'<p>Todavía no tienes rutinas.</p>'}</section>${bloqueInfo(e)}${tabs('/ej')}`}
function nuevoItem(ex){const s=ex==='Plank'||ex==='Side_Bridge';return item(ex,3,s?30:10,s?{un:'s'}:{})}

/* formulario de ejercicio */
let borrador=null;
function vForm(id,rid){
  const nuevo=id==='nuevo',e=nuevo?null:EX(id),bib=e&&LIB.has(e.id),x=bib?S.extra[id]||{}:e||{};
  if(!borrador)borrador={id,rid,bib,fotos:[...(FOTOS[id]||[])],name:nuevo?filtro.q.trim():nom(e),m:nuevo?(MUSC.includes(filtro.m)?filtro.m:''):e.m,url:x.url||'',notas:x.notas||''};
  const b=borrador,h=nuevo?(rid?'/add/'+rid:'/ej'):'/e/'+encodeURIComponent(id);
  return`<header class="cab"><div class="fila">${volver(h)}</div><h1 style="font-size:28px">${nuevo?'Crear ejercicio':bib?esc(b.name):'Editar ejercicio'}</h1></header><form class="sec" id="form" novalidate>
  ${bib?'':`<label class="campo"><span>Nombre</span><input name="name" value="${esc(b.name)}" maxlength="60" autocomplete="off" aria-describedby="en"><p class="err" id="en" hidden>Escribe un nombre para poder guardarlo.</p></label>`}
  <p style="font-weight:600;margin-bottom:6px">${bib?'Mis fotos (sustituyen a las de la biblioteca)':'Fotos'}</p><div class="huecos" id="huecos">${huecos()}</div>
  <label class="campo"><span>Enlace a un vídeo</span><input name="url" type="url" inputmode="url" value="${esc(b.url)}" placeholder="YouTube, Instagram, TikTok" autocapitalize="off" autocomplete="off"><p class="err" id="eu" hidden>Este enlace no es válido. Cópialo entero desde la app del vídeo.</p></label>
  ${bib?'':`<label class="campo"><span>Músculo principal</span><select name="m"><option value="">Sin indicar</option>${MUSC.map(m=>`<option ${m===b.m?'selected':''}>${m}</option>`).join('')}</select></label>`}
  <label class="campo"><span>Notas</span><textarea name="notas" maxlength="600" placeholder="Asiento en el 4, agarre estrecho">${esc(b.notas)}</textarea></label>
  <button class="boton pri">${nuevo&&rid?'Guardar y añadir a '+esc(rutina(rid)?.name):'Guardar'}</button>${!nuevo&&!bib?`<button type="button" class="boton malo" data-a="borraEj" data-e="${esc(id)}">Borrar ejercicio</button>`:''}</form>`;
}
const huecos=()=>[0,1].map(k=>{const f=borrador.fotos[k];return`<div><label class="hueco">${f?`<img src="${f}" alt="Foto ${k+1}">`:k?'Posición final':'Posición inicial'}<input type="file" accept="image/*" data-foto="${k}" aria-label="${k?'Foto de la posición final':'Foto de la posición inicial'}" ${k&&!borrador.fotos[0]?'disabled':''}></label>${f?`<button type="button" class="quitar" data-a="quitaFoto" data-k="${k}">Quitar foto</button>`:''}</div>`}).join('');
async function reduce(file){
  const u=URL.createObjectURL(file);try{const im=new Image();im.src=u;await im.decode();const k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}finally{URL.revokeObjectURL(u)}}
async function guardaForm(f){
  const b=borrador,name=b.name.trim(),nuevo=b.id==='nuevo';let url=b.url.trim();
  if(!b.bib&&!name){$('#en').hidden=false;f.name.focus();return}
  if(url){if(!/^[a-z]+:/i.test(url))url='https://'+url;let ok=false;try{const p=new URL(url);ok=/^https?:$/.test(p.protocol)&&p.hostname.includes('.')}catch(e){}if(!ok){$('#eu').hidden=false;f.url.focus();return}}
  const id=nuevo?'mio_'+uid():b.id,notas=b.notas.trim();
  if(b.bib){if(url||notas)S.extra[id]={url,notas};else delete S.extra[id]}
  else{const d={id,es:name,en:'',m:b.m,s:[],q:'',t:[],url,notas},k=S.mios.findIndex(e=>e.id===id);k<0?S.mios.unshift(d):S.mios[k]=d}
  try{await ponFotos(id,b.fotos.filter(Boolean))}catch(e){if(b.fotos.length)toast('No se han podido guardar las fotos')}
  let h='/e/'+encodeURIComponent(id);
  const r=nuevo&&b.rid&&rutina(b.rid);if(r){r.items.push(nuevoItem(id));h='/r/'+r.id}
  guarda();filtro={q:'',m:''};toast(r?`Añadido a ${r.name}`:'Guardado');
  if(!nuevo&&cur>0)history.back();else cambia(h);
}

/* progreso */
const T=d=>new Date(d+'T12:00').getTime();
function escalones(p,W,H,x0,y0){
  const a=T(p[0].d),z=Math.max(T(hoy()),a+864e5),ws=p.map(q=>q.w);let lo=Math.min(...ws),hi=Math.max(...ws);if(lo===hi){lo-=1;hi+=1}
  const X=t=>x0+(t-a)/(z-a)*W,Y=w=>y0+H-(w-lo)/(hi-lo)*H;let d=`M${X(a)} ${Y(p[0].w)}`;
  p.slice(1).forEach(q=>d+=`H${X(T(q.d))}V${Y(q.w)}`);return{d:d+`H${X(z)}`,X,Y,lo,hi,a,z}}
function vProg(){
  const l=Object.entries(S.log).filter(([,g])=>g.p.length).sort((a,b)=>b[1].p.at(-1).d.localeCompare(a[1].p.at(-1).d));
  return`<header class="cab"><h1>Progreso</h1></header>${l.length?`<div style="border-top:1px solid var(--tinta)">${l.map(([u,g])=>{const a=g.p[0],z=g.p.at(-1),df=redondea(z.w-a.w);
    return`<a class="prog" href="#/p/${u}"><div><b>${esc(nom(EX(g.ex)))}</b><p class="sub">${esc(g.r)}</p><p class="cambio num">${g.p.length>1?`${kg(a.w)} a ${kg(z.w)} kg <span class="sub">(${df>0?'+':df<0?'−':''}${kg(Math.abs(df))})</span>`:`${kg(z.w)} kg <span class="sub">desde el ${fecha(z.d,false)}</span>`}</p></div>${g.p.length>1?`<svg viewBox="0 0 96 48" aria-hidden="true"><path d="${escalones(g.p,92,40,2,4).d}" stroke="#2A1FFF" stroke-width="2.5"/></svg>`:'<span></span>'}</a>`}).join('')}</div>`:`<div class="vacio"><p>Pon el peso de un ejercicio dentro de una rutina. Cada vez que lo cambies, aquí quedará guardada la fecha.</p><a class="boton pri" href="#/">Ir a mis rutinas</a></div>`}${tabs('/prog')}`;
}
function vProgDet(u){
  const g=S.log[u];if(!g)return vProg();const p=g.p,z=p.at(-1),a=p[0],df=redondea(z.w-a.w);let gr='';
  if(p.length>1){const W=300,H=150,e=escalones(p,W,H,40,14);
    gr=`<section class="sec"><div class="graf" id="graf" data-u="${u}"><svg viewBox="0 0 350 196" role="img" aria-label="Evolución del peso, de ${kg(a.w)} a ${kg(z.w)} kilos"><g stroke="#120B2426" stroke-width="1"><path d="M40 ${e.Y(e.hi)}H340M40 ${e.Y(e.lo)}H340"/></g><text x="32" y="${e.Y(e.hi)+4}" text-anchor="end">${kg(e.hi)}</text><text x="32" y="${e.Y(e.lo)+4}" text-anchor="end">${kg(e.lo)}</text><text x="40" y="188">${fecha(a.d,false)}</text><text x="340" y="188" text-anchor="end">Hoy</text><path d="${e.d}" stroke="#2A1FFF" stroke-width="2.500"/><path id="cruz" d="" stroke="#120B24" stroke-width="1"/><circle cx="${e.X(e.z)}" cy="${e.Y(z.w)}" r="5" fill="#2A1FFF" stroke="#fff" stroke-width="2"/></svg></div></section>`}
  return`<header class="cab"><div class="fila">${volver('/prog')}</div><h1 style="font-size:26px">${esc(nom(EX(g.ex)))}</h1><p class="sub" style="margin:4px 0 20px">${esc(g.r)}. Peso de la serie más pesada</p><p><span class="heroe num">${kg(z.w)}</span> kg</p>${p.length>1?`<p style="font-weight:550;margin-top:6px">${df>0?'+':df<0?'−':''}${kg(Math.abs(df))} kg desde el ${fecha(a.d)}</p>`:''}</header>${gr}
  <section class="sec"><h2>Cambios de peso</h2><table><thead><tr><th>Fecha</th><th>Peso</th><th></th></tr></thead><tbody>${p.map((q,k)=>[q,k]).reverse().map(([q,k])=>`<tr><td>${fecha(q.d)}</td><td class="num">${kg(q.w)} kg</td><td><button class="ico" data-a="borraPunto" data-u="${u}" data-k="${k}" aria-label="Borrar el cambio del ${fecha(q.d)}">${ico('x')}</button></td></tr>`).join('')}</tbody></table></section>${tabs('/prog')}`;
}

/* ajustes */
function vAjustes(){
  return`<header class="cab"><h1>Ajustes</h1></header>
  <section class="sec"><h2>Copia de seguridad</h2><p style="margin-bottom:14px">Tus datos solo están en este iPhone. Guarda una copia de vez en cuando: si borras la app, se borran con ella.</p><p class="sub" style="margin-bottom:14px">${S.copia?'Última copia: '+fecha(S.copia):'Todavía no has hecho ninguna copia.'}</p><button class="boton pri" data-a="exporta">Guardar copia</button><label class="boton" style="cursor:pointer;margin-top:10px;position:relative">Recuperar una copia<input id="imp" type="file" accept=".json,application/json" style="position:absolute;inset:0;opacity:0"></label></section>
  <section class="sec"><h2>Sin conexión</h2><p id="off">Comprobando las fotos guardadas.</p></section>
  <section class="sec"><h2>Créditos</h2><p class="sub">Fotos y ejercicios: free-exercise-db, de dominio público. La técnica es una guía general y no sustituye a un entrenador. Si un ejercicio te duele, para.</p></section>
  <section class="sec"><button class="boton malo" data-a="reinicia">Borrar todo y empezar de cero</button></section>${tabs('/aj')}`;
}
async function exporta(){
  if(window.IMGS)return toast('En la vista previa no se pueden guardar copias');
  const f=new File([JSON.stringify({app:'rutinas',v:1,fecha:hoy(),S,F:FOTOS})],`rutinas-copia-${hoy()}.json`,{type:'application/json'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})&&esIOS())await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}
    S.copia=hoy();guarda();pinta();toast('Copia guardada')}catch(e){if(e.name!=='AbortError')toast('No se ha podido guardar la copia')}
}
const valida=d=>d&&d.app==='rutinas'&&d.S&&Array.isArray(d.S.rut)&&Array.isArray(d.S.mios)&&d.S.rut.every(r=>r&&/^\w+$/.test(r.id)&&typeof r.name==='string'&&COLS.includes(r.col)&&Array.isArray(r.items)&&r.items.every(i=>i&&/^\w+$/.test(i.u)&&typeof i.ex==='string'&&Number.isFinite(i.n)&&Number.isFinite(i.r)&&(i.w===null||Number.isFinite(i.w))&&Array.isArray(i.sets)&&i.sets.every(s=>Number.isFinite(s.r)&&(s.w===null||Number.isFinite(s.w)))))&&Object.entries(d.S.log||{}).every(([k,g])=>/^\w+$/.test(k)&&Array.isArray(g.p)&&g.p.every(p=>/^\d{4}-\d\d-\d\d$/.test(p.d)&&Number.isFinite(p.w)));
async function importa(file){
  let d;try{d=JSON.parse(await file.text())}catch(e){}
  if(!valida(d)){toast('Este archivo no es una copia de Rutinas');return}
  if(!await pregunta('¿Recuperar esta copia?',`Tiene ${d.S.rut.length} rutinas${d.fecha?' y es del '+fecha(d.fecha):''}. Sustituirá todo lo que hay ahora en la app.`,'Recuperar copia'))return;
  S={extra:{},log:{},done:{},copia:null,...d.S};guarda();
  for(const k of Object.keys(FOTOS))await ponFotos(k,null).catch(()=>{});
  for(const[k,v]of Object.entries(d.F||{}))if(Array.isArray(v)&&v.every(x=>/^data:image\//.test(x)))await ponFotos(k,v).catch(()=>{});
  pinta();toast('Copia recuperada');
}

/* ---------- acciones ---------- */
const A={
  volver(b){cur>0?history.back():cambia(b.dataset.h)},
  otro(b){cambia(b.dataset.h)},
  nuevaRutina(){const r={id:uid(),name:'Rutina '+(S.rut.length+1),col:COLS[S.rut.length%4],items:[]};S.rut.push(r);guarda();ir('/ed/'+r.id);setTimeout(()=>{const i=$('#rn');i&&i.select()},80)},
  marca(b){const r=rutina(b.dataset.r),h=marca(r,b.dataset.u);b.setAttribute('aria-checked',h);b.closest('li').classList.toggle('ok',h);$('#cuenta').textContent=cuenta(r)},
  marcaFicha(b){const h=marca(rutina(b.dataset.r),b.dataset.u);b.classList.toggle('hecho',h);b.setAttribute('aria-pressed',h);b.innerHTML=h?ico('ok')+'Hecho':'Marcar como hecho'},
  quitaItem(b){const r=rutina(b.dataset.r),i=r.items.find(i=>i.u===b.dataset.u);conDeshacer(`${nom(EX(i.ex))} quitado`,()=>{r.items=r.items.filter(x=>x!==i)});pinta()},
  color(b){rutina(b.dataset.r).col=b.dataset.c;guarda();pinta()},
  subeRut(b){const k=S.rut.findIndex(r=>r.id===b.dataset.r);if(k>0){const[r]=S.rut.splice(k,1);S.rut.splice(k-1,0,r);guarda();pinta();toast(`${r.name} está ahora en la posición ${k}`)}},
  duplica(b){const r=rutina(b.dataset.r),n=JSON.parse(JSON.stringify(r));n.id=uid();n.name=(r.name+' copia').slice(0,40);n.items.forEach(i=>i.u=uid());S.rut.splice(S.rut.indexOf(r)+1,0,n);n.items.forEach(i=>anota(n,i));guarda();cambia('/ed/'+n.id);toast('Rutina duplicada')},
  borraRut(b){const r=rutina(b.dataset.r);conDeshacer(`${r.name} borrada`,()=>{S.rut=S.rut.filter(x=>x!==r);delete S.done[r.id]});cambia('/')},
  pausa(b){const q=b.closest('.fotos').classList.toggle('quieta');b.innerHTML=ico(q?'play':'pausa')},
  modo(b){const[r,i]=itemActual();if(i.mode===b.dataset.m)return;
    if(b.dataset.m==='p'){if(!i.sets.length)i.sets=Array.from({length:i.n},()=>({r:i.r,w:i.w}));else if(i.w!=null&&i.sets.every(s=>s.w==null))i.sets.forEach(s=>s.w=i.w)}
    else if(i.w==null)i.w=topW(i);
    i.mode=b.dataset.m;anota(r,i);guarda();refresca()},
  masSerie(){const[r,i]=itemActual(),u=i.sets.at(-1);i.sets.push({...u});guarda();refresca()},
  menosSerie(){const[r,i]=itemActual();if(i.sets.length>1){i.sets.pop();anota(r,i);guarda();refresca()}},
  chip(b){filtro.m=b.dataset.v;visto=30;$$('.chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#res').innerHTML=resultados();centinela();const t=$('.busca').offsetTop;if(scrollY>t)scrollTo(0,t)},
  mete(b){const e=b.dataset.e;destino.items.push(nuevoItem(e));guarda();b.classList.add('puesto');b.innerHTML=ico('ok');const d=destino,u=d.items.at(-1).u;toast(`Añadido a ${d.name}`,'Deshacer',()=>{d.items=d.items.filter(i=>i.u!==u);guarda();pinta()})},
  meteEn(b){const r=rutina(b.dataset.r);r.items.push(nuevoItem(b.dataset.e));guarda();toast(`Añadido a ${r.name}`,'Ver rutina',()=>ir('/r/'+r.id))},
  quitaFoto(b){borrador.fotos.splice(+b.dataset.k,1);$('#huecos').innerHTML=huecos()},
  async borraEj(b){const id=b.dataset.e,en=S.rut.filter(r=>r.items.some(i=>i.ex===id)).map(r=>r.name);
    if(!await pregunta('¿Borrar este ejercicio?',en.length?`También se quitará de: ${en.join(', ')}. No se puede deshacer.`:'No está en ninguna rutina. No se puede deshacer.','Borrar ejercicio',1))return;
    S.rut.forEach(r=>r.items=r.items.filter(i=>i.ex!==id));for(const u in S.log)if(S.log[u].ex===id)delete S.log[u];S.mios=S.mios.filter(e=>e.id!==id);await ponFotos(id,null).catch(()=>{});guarda();cambia('/ej');toast('Ejercicio borrado')},
  borraPunto(b){const{u,k}=b.dataset;conDeshacer('Cambio borrado',()=>{S.log[u].p.splice(+k,1);if(!S.log[u].p.length)delete S.log[u]});S.log[u]?pinta():cambia('/prog')},
  exporta,
  async reinicia(){if(!await pregunta('¿Borrar todo?','Se borrarán tus rutinas, pesos, progreso y ejercicios propios. Volverás a las tres rutinas de ejemplo. No se puede deshacer.','Borrar todo',1))return;for(const k of Object.keys(FOTOS))await ponFotos(k,null).catch(()=>{});S=ejemplo();guarda();cambia('/');toast('Todo borrado')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b)});

/* botones − y +: un toque, o mantener pulsado */
let rep=null,mant=false;
const para=()=>{clearTimeout(rep);clearInterval(rep);rep=null};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-p]');mant=false;if(!b)return;const{p,d}=b.dataset;para();rep=setTimeout(()=>{mant=true;rep=setInterval(()=>paso(p,+d),110)},450)});
['pointerup','pointercancel','blur','scroll'].forEach(n=>addEventListener(n,para));
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-p]'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;if(mant){mant=false;return}paso(b.dataset.p,+b.dataset.d)});

function aplica(t){const[r,i]=itemActual();if(!i)return true;const k=t.dataset.n,s=t.value.trim().replace(',','.'),n=s===''?null:Number(s);
  if(n!==null&&(!Number.isFinite(n)||n<0||n>999))return false;
  if(k==='w')i.w=n===null?null:redondea(n);
  else if(k[0]==='w')i.sets[+k.slice(1)].w=n===null?null:redondea(n);
  else{if(!(n>=1))return false;i.sets[+k.slice(1)].r=Math.round(n)}
  anota(r,i);guarda();return true}
document.addEventListener('pointerdown',e=>{const f=document.activeElement;if(f&&f.dataset&&f.dataset.n&&!f.closest('label').contains(e.target))f.blur()},true);
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.n){aplica(t);return}
  if(t.id==='q'){filtro.q=t.value;visto=30;$('#res').innerHTML=resultados();centinela()}
  if(t.id==='rn'){const r=rutina(t.dataset.r);r.name=t.value.trim()||'Sin nombre';Object.entries(S.log).forEach(([u,g])=>{if(r.items.some(i=>i.u===u))g.r=r.name});guarda()}
  if(borrador&&t.form&&t.name&&t.name in borrador){borrador[t.name]=t.value;const er=$(t.name==='name'?'#en':'#eu');if(er&&(t.name==='name'||t.name==='url'))er.hidden=true}
});
document.addEventListener('focusin',e=>{if(e.target.dataset.n)setTimeout(()=>{try{e.target.setSelectionRange(0,9)}catch(x){}},0)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.dataset.n||e.target.id==='rn'||e.target.id==='q'))e.target.blur()});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.dataset.n){if(!aplica(t))toast(t.dataset.n[0]==='r'?'Escribe un número entre 1 y 999':'Escribe un número entre 0 y 999');sincroniza()}
  if(t.dataset.c){const[,i]=itemActual();i[t.dataset.c]=t.dataset.c==='step'?+t.value:t.value;guarda();refresca()}
  if(t.dataset.foto&&t.files[0]){try{borrador.fotos[+t.dataset.foto]=await reduce(t.files[0]);$('#huecos').innerHTML=huecos()}catch(x){toast('No se puede abrir esta foto. Prueba con otra')}}
  if(t.id==='imp'&&t.files[0]){const f=t.files[0];t.value='';importa(f)}
});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='form')guardaForm(e.target)});

/* arrastrar para ordenar */
function mueve(r,a,b){const[x]=r.items.splice(a,1);r.items.splice(b,0,x);guarda()}
function despues(){
  centinela();
  const o=$('#orden');
  if(o){const r=rutina(o.dataset.r);
    $$('.asa',o).forEach(h=>{const li=h.closest('li');
      h.onkeydown=e=>{const d={ArrowUp:-1,ArrowDown:1}[e.key];if(!d)return;e.preventDefault();const k=r.items.findIndex(i=>i.u===li.dataset.u),n=k+d;if(n<0||n>=r.items.length)return;mueve(r,k,n);pinta();$(`#orden li[data-u="${li.dataset.u}"] .asa`).focus()};
      h.onpointerdown=e=>{e.preventDefault();h.setPointerCapture(e.pointerId);const ls=$$('li',o),k=ls.indexOf(li),pos=ls.map(l=>l.offsetTop+l.offsetHeight/2),alto=li.offsetHeight,y0=e.pageY;let n=k;li.classList.add('mueve');
        h.onpointermove=m=>{const dy=m.pageY-y0,c=pos[k]+dy;li.style.transform=`translateY(${dy}px)`;n=0;ls.forEach((l,j)=>{if(j!==k&&c>pos[j])n++});ls.forEach((l,j)=>{if(j!==k)l.style.transform=j>k&&j<=n?`translateY(${-alto}px)`:j<k&&j>=n?`translateY(${alto}px)`:''});if(m.clientY<90)scrollBy(0,-8);else if(m.clientY>innerHeight-110)scrollBy(0,8)};
        h.onpointerup=h.onpointercancel=()=>{h.onpointermove=h.onpointerup=h.onpointercancel=null;if(n!==k)mueve(r,k,n);pinta()}}})}
  const g=$('#graf');
  if(g){const p=S.log[g.dataset.u].p,e=escalones(p,300,150,40,14),m=v=>{const b=g.getBoundingClientRect(),x=Math.min(340,Math.max(40,(v.clientX-b.left)/b.width*350)),t=e.a+(x-40)/300*(e.z-e.a);let q=p[0];p.forEach(k=>{if(T(k.d)<=t+432e5)q=k});$('#cruz').setAttribute('d',`M${x} 14V164`);$('.globo',g)?.remove();g.insertAdjacentHTML('beforeend',`<div class="globo num" style="left:${Math.min(76,Math.max(24,x/3.5))}%">${kg(q.w)} kg desde el ${fecha(q.d,false)}</div>`)};
    g.onpointerdown=g.onpointermove=m;g.onpointerleave=()=>{$('#cruz').setAttribute('d','');$('.globo',g)?.remove()}}
  if($('#off'))estadoFotos();
  $$('.fotos img').forEach(i=>i.onerror=()=>{const c=i.closest('.fotos');if(!$('.sinfoto',c))c.insertAdjacentHTML('beforeend','<div class="sinfoto" style="z-index:0">Esta foto necesita conexión la primera vez</div>')});
}

/* ---------- sin conexión ---------- */
const necesarias=()=>[...new Set([...EJ.filter(e=>e.es).map(e=>e.id),...S.rut.flatMap(r=>r.items.map(i=>i.ex)).filter(x=>LIB.has(x))])].flatMap(id=>[0,1].map(k=>`img/${id}-${k}.webp`));
const abs=u=>new URL(u,location.href).href.split('#')[0];
async function faltan(){const c=await caches.open('rutinas-fotos'),k=new Set((await c.keys()).map(r=>decodeURIComponent(r.url)));return necesarias().filter(u=>!k.has(decodeURIComponent(abs(u))))}
async function bajaFotos(){try{const c=await caches.open('rutinas-fotos'),l=await faltan();for(let i=0;i<l.length;i+=6)await Promise.all(l.slice(i,i+6).map(async u=>{const r=await fetch(u);if(r.ok)await c.put(u,r)}));estadoFotos()}catch(e){}}
async function estadoFotos(){const o=$('#off');if(!o)return;if(window.IMGS||!('caches'in window)){o.textContent='En esta vista previa no hay modo sin conexión. Funcionará cuando la app esté publicada e instalada.';return}
  try{const n=(await faltan()).length,t=necesarias().length;o.textContent=n?`Descargando fotos: ${t-n} de ${t}. Deja la app abierta con conexión.`:'Todo listo: tus rutinas y las fotos de los ejercicios más habituales funcionan sin conexión.'}catch(e){o.textContent='No se ha podido comprobar.'}}
if('serviceWorker'in navigator&&!window.IMGS&&location.protocol!=='file:')addEventListener('load',async()=>{try{
  const habia=!!navigator.serviceWorker.controller,g=await navigator.serviceWorker.register('sw.js');
  const avisa=w=>toast('Hay una versión nueva','Actualizar',()=>w.postMessage('actualizar'));
  if(g.waiting&&habia)avisa(g.waiting);
  g.addEventListener('updatefound',()=>{const w=g.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)avisa(w)})});
  let ya=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(habia&&!ya){ya=true;location.reload()}});
  await navigator.serviceWorker.ready;bajaFotos()}catch(e){}});
navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
guarda();pinta();abre().then(()=>{if(Object.keys(FOTOS).length&&!borrador)pinta()});
