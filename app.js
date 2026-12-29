// La descarga completa solo empieza con el botón (cada una gasta transferencia de Netlify); después se retoma y se actualiza sola.
// Instalación, descarga para usar sin internet, versión nueva y aviso de enlaces externos.
(()=>{if(top!==self)return;
const R='/lpc503-enaproc/',M='lpc503-sitio-medios',K='lpc503-sitio-app',P=document.getElementById('app'),mb=b=>Math.round(b/1048576),g=v=>{try{return v===undefined?localStorage.getItem(K):localStorage.setItem(K,v)}catch{return null}};
let av=null,pon=()=>{},L=null,ocup=false,inst=null,B,D,E,I,G,N;const quita=()=>{if(av){av.remove();av=null}};
function aviso(txt,boton,hacer){quita();av=document.createElement('div');av.id='aviso';av.setAttribute('role','alert');const p=document.createElement('p'),d=document.createElement('div');p.textContent=txt;av.append(p,d);
 if(boton){const b=document.createElement('button');b.type='button';b.textContent=boton;b.onclick=hacer;d.append(b)}
 const c=document.createElement('button');c.type='button';c.className='sec';c.textContent=boton?'Después':'Cerrar';c.onclick=quita;d.append(c);(document.querySelector('dialog[open]')||document.body).append(av)}
// Enlaces a otros sitios cuando no hay internet
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="http"]');if(!a||navigator.onLine||a.origin===location.origin)return;
 // Los decks son otra app: con su propia copia guardada abren sin internet, así que el enlace no se detiene
 if(a.href.startsWith('https://mitigariesgos.github.io/lpc503-enaproc/decks/'))return aviso('Los decks se abrieron en otra pestaña. Si no cargan, falta descargarlos en este equipo cuando haya internet.');
 e.preventDefault();e.stopPropagation();aviso('No hay internet. Este enlace lleva a una página externa y no va a abrir.')},true);
if(P){P.innerHTML='<div><b id="ae">Revisando qué hay guardado en este equipo</b><p id="ad"></p><progress id="ap" max="1" value="0" aria-label="Avance de la descarga" hidden></progress></div><div class="abt"><button id="ai" type="button" hidden>Instalar</button><button id="ag" type="button" hidden>Descargar</button><button id="an" type="button" hidden>Actualizar</button></div>';
 [E,D,B,I,G,N]=['ae','ad','ap','ai','ag','an'].map(x=>document.getElementById(x));pon=(a,b,est)=>{E.textContent=a;D.textContent=b||'';P.dataset.estado=est}}
if(!('serviceWorker' in navigator)||!window.caches){pon('Este navegador no guarda el sitio sin internet','Ábrelo en Chrome o Safari desde su dirección web.','no');return}
const total=()=>L.reduce((a,x)=>a+x[2],0),app=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const faltan=async()=>{const c=await caches.open(M),k=new Set((await c.keys()).map(r=>r.url));return L.filter(x=>!k.has(new URL(R+x[0]+'?h='+x[1],location.origin).href))};
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
async function limpia(){const c=await caches.open(M),v=new Set(L.map(x=>new URL(R+x[0]+'?h='+x[1],location.origin).href));for(const r of await c.keys())if(!v.has(r.url))await c.delete(r)}
async function estado(){const f=await faltan();if(!f.length){await limpia();g('completo');if(P){B.hidden=G.hidden=true}pon('Listo para usarse sin internet',`${L.length} archivos guardados en este equipo, ${mb(total())} MB.`,'lista');return 0}
 const q=mb(f.reduce((a,x)=>a+x[2],0))||1,nada=f.length===L.length;if(P){G.hidden=false;G.textContent=nada?'Descargar para usar sin internet':'Descargar lo que falta'}
 pon(nada?'Llévate el curso sin internet':'Descarga incompleta: todavía necesita internet',nada?`Guarda lectura, modelos 3D, juegos, videos y tests en este equipo. Son ${q} MB: conviene usar wifi.`:`Faltan ${f.length} de ${L.length} archivos, ${q} MB.`,'falta');return f.length}
async function baja(){if(ocup)return;ocup=true;if(!g())g('empezada');if(P){G.hidden=true;B.hidden=false}let mal=0;
 try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist();const f=await faltan(),c=await caches.open(M),T=total();let h=T-f.reduce((a,x)=>a+x[2],0),lleno=false,i=0,seg=0;
 const ver=()=>{if(P)B.value=h/T;pon('Descargando el curso, no cierres esta ventana',`${mb(h)} de ${mb(T)} MB.`,'baja')};ver();
 const uno=async()=>{while(i<f.length&&!lleno&&seg<4){const x=f[i++];let ok=false;for(let n=0;n<3&&!ok&&!lleno&&seg<4;n++){try{const r=await fetch(R+x[0]+'?red=1',{cache:'reload'});if(!r.ok)throw Error(r.status);const b=await r.arrayBuffer();if(await hex(b)!==x[1])throw Error('contenido');
   await c.put(R+x[0]+'?h='+x[1],new Response(b,{headers:{'Content-Type':x[3],'Content-Length':b.byteLength}}));ok=true}catch(e){if(e.name==='QuotaExceededError')lleno=true;else await new Promise(r=>setTimeout(r,600*(n+1)))}}
  if(ok){seg=0;h+=x[2];ver()}else{seg++;mal++}}};
 await Promise.all([uno(),uno(),uno(),uno()]);await estado();
 if(lleno)pon('No cabe en este equipo',`Hacen falta ${mb(T)} MB libres. Libera espacio y vuelve a descargar.`,'falta');else if(mal&&P)D.textContent+=' Se cortó la conexión: vuelve a intentarlo cuando tengas internet.'}
 finally{if(P)B.hidden=true;ocup=false}}
if(P){G.onclick=baja;I.onclick=async()=>{if(!inst)return;inst.prompt();await inst.userChoice;inst=null;I.hidden=true};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;I.hidden=false});
 addEventListener('appinstalled',()=>{I.hidden=true});
 addEventListener('online',()=>{if(L&&P.dataset.estado==='falta'&&g())baja()})}
const medida=()=>{const c=navigator.connection;return !!c&&(c.saveData||c.type==='cellular')};
let cambio=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(cambio)location.reload()});
(async()=>{try{const r=await navigator.serviceWorker.register(R+'sw.js',{updateViaCache:'none'});
 const nueva=()=>{if(!r.waiting||!navigator.serviceWorker.controller)return;const w=r.waiting,ya=()=>{cambio=true;w.postMessage('actualiza')};if(P){N.hidden=false;N.onclick=ya}else aviso('Hay una versión nueva del curso.','Actualizar',ya)};nueva();
 r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',nueva)});await navigator.serviceWorker.ready}catch(e){if(!navigator.serviceWorker.controller){pon('No se pudo preparar el uso sin internet','Abre esta página con internet y vuelve a cargarla.','no');return}}
 if(!P)return;L=await (await fetch(R+'lista.json')).json();const f=await estado();
 if(/iPhone|iPad/.test(navigator.userAgent)&&!app())D.textContent+=' En iPhone, para instalarlo: Compartir y Agregar a inicio.';
 if(f&&navigator.onLine&&!medida()&&g())baja()})()})();
