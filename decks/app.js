// Instalación, descarga para usar sin internet y aviso de enlaces externos.
(()=>{const M='lpc503-decks-medios',P=document.getElementById('app'),mb=b=>Math.round(b/1048576),g=(k,v)=>{try{return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v)}catch{return null}};
P.innerHTML='<div><b id="ae">Revisando qué hay guardado en este equipo</b><p id="ad"></p><progress id="ap" max="1" value="0" hidden></progress></div><div class="abt"><button id="ai" type="button" hidden>Instalar</button><button id="ag" type="button" hidden>Descargar</button><button id="an" type="button" hidden>Actualizar</button></div>';
const E=document.getElementById('ae'),D=document.getElementById('ad'),B=document.getElementById('ap'),I=document.getElementById('ai'),G=document.getElementById('ag'),N=document.getElementById('an');
const pon=(a,b,est)=>{E.textContent=a;D.textContent=b||'';P.dataset.estado=est};
if(!('serviceWorker' in navigator)||!window.caches){pon('Este navegador no guarda los decks sin internet','Ábrelos en Chrome desde su dirección web.','no');return}
let L=null,ocup=false,inst=null;const total=()=>L.reduce((a,x)=>a+x[2],0);
const faltan=async()=>{const c=await caches.open(M),k=new Set((await c.keys()).map(r=>{const u=new URL(r.url);return u.pathname+u.search}));return L.filter(x=>{const u=new URL(x[0]+'?h='+x[1],document.baseURI);return !k.has(u.pathname+u.search)})};
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
async function limpia(){const c=await caches.open(M),v=new Set(L.map(x=>{const u=new URL(x[0]+'?h='+x[1],document.baseURI);return u.href}));for(const r of await c.keys())if(!v.has(r.url))await c.delete(r)}
async function estado(){const f=await faltan();if(!f.length){await limpia();g('lpc503-decks','completo');B.hidden=true;G.hidden=true;pon('Lista para usarse sin internet',`${L.length} archivos guardados en este equipo, ${mb(total())} MB.`,'lista');return 0}
 const q=mb(f.reduce((a,x)=>a+x[2],0))||1;G.hidden=false;G.textContent=f.length==L.length?'Descargar para usar sin internet':'Descargar lo que falta';pon(f.length==L.length?'Todavía necesita internet':'Descarga incompleta: todavía necesita internet',`Faltan ${f.length} de ${L.length} archivos, ${q} MB.`,'falta');return f.length}
async function baja(){if(ocup)return;ocup=true;if(!g('lpc503-decks'))g('lpc503-decks','empezada');G.hidden=true;B.hidden=false;let mal=[];
 try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();const f=await faltan(),c=await caches.open(M),T=total();let h=T-f.reduce((a,x)=>a+x[2],0),lleno=false,i=0,seg=0;
 const ver=()=>{B.value=h/T;pon('Descargando los decks, no cierres esta ventana',`${mb(h)} de ${mb(T)} MB.`,'baja')};ver();
 const uno=async()=>{while(i<f.length&&!lleno&&seg<4){const x=f[i++];let ok=false;for(let n=0;n<3&&!ok&&!lleno&&seg<4;n++){try{const r=await fetch(x[0]+'?red=1',{cache:'reload'});if(!r.ok)throw Error(r.status);const b=await r.arrayBuffer();if(await hex(b)!==x[1])throw Error('contenido');
   await c.put(x[0]+'?h='+x[1],new Response(b,{headers:{'Content-Type':x[3],'Content-Length':b.byteLength}}));ok=true}catch(e){if(e.name=='QuotaExceededError')lleno=true;else await new Promise(r=>setTimeout(r,600*(n+1)))}}
  if(ok){seg=0;h+=x[2];ver()}else{seg++;mal.push(x[0])}}};
 await Promise.all([uno(),uno(),uno(),uno()]);await estado();
 if(lleno)pon('No cabe en este equipo',`Hacen falta ${mb(T)} MB libres. Libera espacio y vuelve a descargar.`,'falta');else if(mal.length)D.textContent+=' Se cortó la conexión: vuelve a intentarlo cuando tengas internet.'}
 finally{B.hidden=true;ocup=false}}
G.onclick=baja;I.onclick=async()=>{if(!inst)return;inst.prompt();await inst.userChoice;inst=null;I.hidden=true};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;I.hidden=false});
addEventListener('appinstalled',()=>{I.hidden=true;if(L)estado()});
addEventListener('online',()=>{if(L&&P.dataset.estado=='falta'&&g('lpc503-decks'))baja()});
let cambio=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(cambio)location.reload()});
(async()=>{try{const r=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});
 const nueva=()=>{if(r.waiting&&navigator.serviceWorker.controller){N.hidden=false;N.onclick=()=>{cambio=true;r.waiting.postMessage('actualiza')}}};nueva();
 r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',nueva)});await navigator.serviceWorker.ready}catch(e){if(!navigator.serviceWorker.controller){pon('No se pudo preparar el uso sin internet','Abre esta página con internet y vuelve a cargarla.','no');return}}
 L=await (await fetch('lista.json')).json();const f=await estado();
 if(f&&navigator.onLine&&(g('lpc503-decks')||f<L.length))baja()})();
// Enlaces externos sin internet
let av=null;const quita=()=>{if(av){av.remove();av=null}};
document.addEventListener('click',e=>{if(av&&!av.contains(e.target))quita();const a=e.target.closest('a[href^="http"]');if(!a||navigator.onLine||a.dataset.ya)return;e.preventDefault();e.stopPropagation();const st=a.href.startsWith('https://mitigariesgos.github.io/lpc503-enaproc/');
 av=document.createElement('div');av.id='aviso';av.setAttribute('role','alert');av.innerHTML='<p></p><div><a data-ya="1" target="_blank" rel="noopener">Abrir de todos modos</a><button type="button">Cerrar</button></div>';
 av.firstChild.textContent=st?'No hay internet. Esto está en el sitio del curso y solo abre si ya lo instalaste en este equipo.':'No hay internet. Este enlace lleva a una página externa y no va a abrir.';
 const y=av.querySelector('a');if(st)y.href=a.href;else y.remove();av.querySelector('button').onclick=quita;const v=document.getElementById('vis');(v.hidden?document.body:v).append(av);av.querySelector('button').focus()},true)})();
