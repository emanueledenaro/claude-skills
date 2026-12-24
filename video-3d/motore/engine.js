// engine.js: il motore, uguale per ogni film. Qui non c'è nulla del soggetto.
import * as THREE from 'three';
import {FILM,SHOTS,VO,TESTI} from './cues.js';
export {THREE};
export const {w:W,h:H,fps:FPS}=FILM,V3=THREE.Vector3;
const url=new URLSearchParams(location.search),z=+(url.get('z')||1),campioniFissi=+(url.get('n')||0),w=W/z,h=H/z; // bozze: ?z=2&n=1

// ---------- numeri
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const E={lin:k=>k,in:k=>k*k*k,out:k=>1-(1-k)**4,io:k=>k*k*k*(k*(k*6-15)+10),soft:k=>k*k*(3-2*k)};
export const seg=(t,a,b,curva='io')=>E[curva](clamp((t-a)/(b-a)));                 // da 0 a 1 fra i secondi a e b
export const rnd=i=>{const x=Math.sin(i*127.1+31.7)*43758.5453;return x-Math.floor(x)}; // caso fisso: stesso i, stesso numero
export const distanza=(largo,alto,f=30)=>Math.max(alto,largo*H/W)/2/Math.tan(f*Math.PI/360); // quanto sta lontana la camera perché ci stia, in ogni formato
// dove guardare (l) perché un punto della scena stia a q dell'altezza del quadro, 0 in alto e 1 in basso: l:mira(p,[0,60,-3000],.31,40)
export const mira=(p,punto,q,f=30)=>{const d=Math.hypot(punto[0]-p[0],punto[2]-p[2]),giu=Math.atan2(p[1]-punto[1],d)+Math.atan((1-2*q)*Math.tan(f*Math.PI/360));return[punto[0],p[1]-Math.tan(giu)*d,punto[2]]};
// percorso morbido e senza rimbalzi: path(t,[[0,[x,y,z]],[2,[x,y,z]]]) oppure path(t,[[0,1],[2,5]])
export function path(t,k){
  if(!Array.isArray(k[0][1]))return path(t,k.map(([a,v])=>[a,[v]]))[0];
  const n=k.length;if(t<=k[0][0])return[...k[0][1]];if(t>=k[n-1][0])return[...k[n-1][1]];
  let i=0;while(t>=k[i+1][0])i++;
  const dt=k[i+1][0]-k[i][0],u=(t-k[i][0])/dt,u2=u*u,u3=u2*u;
  return k[0][1].map((_,c)=>{const pend=j=>(k[j+1][1][c]-k[j][1][c])/(k[j+1][0]-k[j][0]);
    const tang=j=>{if(!j||j==n-1)return 0;const a=pend(j-1),b=pend(j);return a*b<=0?0:2*a*b/(a+b)};
    return(2*u3-3*u2+1)*k[i][1][c]+(u3-2*u2+u)*dt*tang(i)+(3*u2-2*u3)*k[i+1][1][c]+(u3-u2)*dt*tang(i+1)})}

// ---------- tela, caratteri, immagini, forza delle voci
const tela=document.getElementById('out'),x2=tela.getContext('2d',{alpha:false});tela.width=W;tela.height=H;
for(const[peso,file]of Object.entries(FILM.font))document.fonts.add(await new FontFace('F',`url(${file})`,{weight:peso}).load());
export const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('manca '+src));i.src=src});
let fuori=[]; // quello che esce dal quadro in questo fotogramma: render.mjs lo scrive alla fine
const env=await fetch('env.json').then(r=>r.ok?r.json():{}).catch(()=>({}));

// ---------- un fotogramma è la somma di molti istanti: otturatore (scia), lente (sfocato), griglia dei pixel (bordi lisci)
// il bordo morbido delle ombre è fatto di puntini fissi: qui girano a ogni campione (con shadow.radius) e nella somma spariscono
THREE.ShaderChunk.shadowmap_pars_fragment=THREE.ShaderChunk.shadowmap_pars_fragment.replaceAll('interleavedGradientNoise( gl_FragCoord.xy )','(interleavedGradientNoise(gl_FragCoord.xy)+shadowRadius)');
const R=new THREE.WebGLRenderer({preserveDrawingBuffer:true});R.setSize(w,h,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
const buffer=(samples,type=THREE.HalfFloatType)=>new THREE.WebGLRenderTarget(w,h,{type,samples,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const semplice=buffer(0),liscio=buffer(4),somma=buffer(0,THREE.FloatType);semplice.depthTexture=new THREE.DepthTexture(w,h,THREE.FloatType);
const pieno={vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false,toneMapped:false};
const aggiungi=new THREE.ShaderMaterial({...pieno,uniforms:{t:{value:null},k:{value:1}},transparent:true,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
  fragmentShader:'uniform sampler2D t;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(6.))*k,1.);}'});
// uscita: riempie i vuoti fra i campioni dello sfocato (o: quanto, e 1/fuoco), poi vignetta, curva sRGB e un filo di grana che toglie le strisce dalle sfumature scure
const uscita=new THREE.ShaderMaterial({...pieno,uniforms:{t:{value:somma.texture},d:{value:semplice.depthTexture},o:{value:new THREE.Vector2()},s:{value:0},vig:{value:0}},fragmentShader:`uniform sampler2D t,d;uniform vec2 o;uniform float s,vig;varying vec2 v;
  float g(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s)*43758.5453);}
  float raggio(vec2 p){return o.x*abs(o.y-(60000.-59998.*texture2D(d,p).r)/120000.);}
  void main(){vec3 c=texture2D(t,v).rgb;vec2 u=1./vec2(textureSize(t,0));float r=raggio(v),n=1.;
  for(int i=0;i<16;i++){float a=float(i)*.7854;r=min(r,raggio(v+vec2(cos(a),sin(a))*(i<8?2.5:5.)*u));} // accanto a un bordo nitido non si riempie nulla
  if(r>.5)for(int i=1;i<32;i++){float k=sqrt(float(i)/32.)*r,a=float(i)*2.39996;vec2 p=v+vec2(cos(a),sin(a))*k*u;float w=clamp(raggio(p)-k+1.,0.,1.);c+=texture2D(t,p).rgb*w;n+=w;}
  c/=n;vec2 q=v-.5;c=clamp(c*(1.-vig*smoothstep(.15,.75,dot(q,q)*2.)),0.,1.);
  c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(g(gl_FragCoord.xy)+g(gl_FragCoord.xy+7.3)-1.)/255.,1.);}`});
const foglio=new THREE.Mesh(new THREE.PlaneGeometry(2,2),aggiungi),scenaFoglio=new THREE.Scene().add(foglio),camFoglio=new THREE.Camera();foglio.frustumCulled=false;
const halton=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const cam=new THREE.PerspectiveCamera(30,W/H,2,60000);
function posa(sh,T){ // mette in posa scena e camera al secondo T
  const q=sh.fn(T-sh.a,T);cam.fov=q.f||30;cam.position.set(...q.p);cam.up.set(Math.sin(q.ro||0),Math.cos(q.ro||0),0);cam.lookAt(...q.l);
  cam.updateProjectionMatrix();q.s.updateMatrixWorld();cam.updateMatrixWorld();return q}
function moto(sh,T,durata){ // di quanti pixel si sposta l'immagine a otturatore aperto: la camera, le cose in q.segui, le folle in vista
  const M=new THREE.Matrix4(),cose=q=>{const P=(q.segui||[]).map(o=>o.getWorldPosition(new V3()));q.s.traverse(g=>{const m=g.pezzi?.[0];
    for(let i=0;m&&i<m.count;i+=Math.ceil(m.count/300)){m.getMatrixAt(i,M);P.push(new V3().setFromMatrixPosition(M).applyMatrix4(m.matrixWorld))}});return P};
  let q=posa(sh,Math.max(sh.a,T-durata));const dist=cam.position.distanceTo(new V3(...q.l)),pixel=(p,i)=>{const v=p.project(cam);return[v.x*W/2,v.y*H/2,i>2&&(v.z>1||Math.abs(v.x)>1.2||Math.abs(v.y)>1.2)]};
  const fermi=[[0,0],[.8,.7],[-.8,-.7]].map(([a,b])=>new V3(a,b,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(dist).add(cam.position)),punti=q=>[...fermi.map(p=>p.clone()),...cose(q)].map(pixel);
  const prima=punti(q);q=posa(sh,T);return[q,Math.max(...punti(q).map((p,i)=>p[2]||prima[i][2]?0:Math.hypot(p[0]-prima[i][0],p[1]-prima[i][1])))]}
function tagliato(o){ // vero se una parte dell'oggetto cade fuori dal quadro. Le ombre di contatto non contano
  let fuori=false;const v=new V3();o.traverseVisible(m=>{const p=m.material?.depthWrite!==false&&m.geometry?.attributes.position;
    for(let i=0;p&&!fuori&&i<p.count;i+=Math.ceil(p.count/400)){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).project(cam);fuori=Math.abs(v.x)>1||Math.abs(v.y)>1||v.z>1}});return fuori}
function disegna(sh,T){
  const durata=(sh.ott||.5)/FPS,[q0,mosso]=moto(sh,T,durata),sfocato=q0.lente?q0.lente[0]/q0.lente[1]*H/2/Math.tan(cam.fov*Math.PI/360):0; // pixel di raggio dello sfocato sullo sfondo
  const n=campioniFissi||clamp(Math.ceil(Math.max(mosso/1.4,sfocato*.7)),sh.n||12,48),bozza=n<5; // pochi campioni: niente lente né scia, bordi lisciati dalla scheda grafica
  const dest=bozza?liscio:semplice,X=new V3(),Y=new V3(),Z=new V3();
  R.setRenderTarget(somma);R.setClearColor(0,0);R.clear();
  for(let i=0;i<n;i++){
    const q=posa(sh,n==1?T:Math.max(sh.a,T-(i+.5)/n*durata)),luce=q.s.luce,ang=i*2.39996;
    let jx=0,jy=0;if(!bozza){jx=halton(i+1,2)-.5;jy=halton(i+1,3)-.5}
    if(luce){luce.shadow.radius=5+i*.618%1;const r=Math.sqrt((i+.5)/n)*(q.area||0);luce.position.copy(luce.casa).add(X.set(Math.cos(ang)*r,0,Math.sin(ang)*r));luce.updateMatrixWorld()}
    if(q.lente&&!bozza){const[raggio,fuoco]=q.lente,j=(n-1-i)*(n%7?7:11)%n,r=Math.sqrt((j+.5)/n)*raggio,dx=Math.cos(j*2.39996)*r,dy=Math.sin(j*2.39996)*r;
      const px=h/2/(fuoco*Math.tan(cam.fov*Math.PI/360));cam.matrixWorld.extractBasis(X,Y,Z);cam.position.addScaledVector(X,dx).addScaledVector(Y,dy);jx-=dx*px;jy+=dy*px}
    if(jx||jy)cam.setViewOffset(w,h,jx,jy,w,h);
    R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=!i||q.area>0;R.autoClear=true;R.setRenderTarget(dest);R.render(q.s,cam);cam.clearViewOffset();
    foglio.material=aggiungi;aggiungi.uniforms.t.value=dest.texture;aggiungi.uniforms.k.value=1/n;R.autoClear=false;R.setRenderTarget(somma);R.render(scenaFoglio,camFoglio)}
  q0.s.traverseVisible(o=>{if(o instanceof Frase&&tagliato(o))fuori.push(o.name)});q0.dentro?.forEach((o,i)=>{if(tagliato(o))fuori.push(`dentro[${i}]`)});
  foglio.material=uscita;uscita.uniforms.o.value.set(bozza?0:sfocato*(q0.lente?.[1]||0)/z*1.3/Math.sqrt(n),1/(q0.lente?.[1]||1));uscita.uniforms.s.value=Math.round(T*FPS)%97*.137;uscita.uniforms.vig.value=q0.vig??.3;
  R.setRenderTarget(null);R.render(scenaFoglio,camFoglio);x2.globalAlpha=1;x2.drawImage(R.domElement,0,0,W,H);return[n,Math.round(mosso)]}

// ---------- luce, scena, oggetti
// studio: pannelli luminosi in una stanza buia, [larghezza, altezza, forza, [posizione], colore]. Sono loro a dare i riflessi belli
export function studio(pannelli,buio=.012){const s=new THREE.Scene();s.background=new THREE.Color(buio,buio,buio*1.15);
  for(const[l,a,forza,pos,colore='#fff']of pannelli){const m=new THREE.Mesh(new THREE.PlaneGeometry(l,a),new THREE.MeshBasicMaterial({color:new THREE.Color(colore).multiplyScalar(forza),side:2}));
    m.position.set(...pos);m.lookAt(0,0,0);s.add(m)}return new THREE.PMREMGenerator(R).fromScene(s,.03).texture}
const LUCI=studio([[7,4,5,[-5,7,4]],[2,8,4,[8,2,1]],[10,1.2,1.6,[0,3,9]],[4,4,1.2,[-8,0,-5]]]);
// scena: una luce forte da un lato con ombra, più lo studio. raggio: quanto spazio copre l'ombra. nebbia: [inizio, fine]
export function scena({sfondo=FILM.sfondo,luci=LUCI,amb=.75,forza=2.4,da=[-160,260,240],verso=[0,0,0],tinta='#fff',raggio=260,nebbia}={}){
  const s=new THREE.Scene();s.background=new THREE.Color(sfondo);s.environment=luci;s.environmentIntensity=amb;if(nebbia)s.fog=new THREE.Fog(sfondo,...nebbia);
  const luce=s.luce=new THREE.DirectionalLight(tinta,forza),r=raggio;luce.casa=new V3(...da);luce.position.copy(luce.casa);luce.target.position.set(...verso);
  luce.castShadow=true;Object.assign(luce.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:10,far:r*8});luce.shadow.mapSize.set(2048,2048);
  luce.shadow.radius=5;luce.shadow.bias=-.0006;luce.shadow.normalBias=r/430;s.add(luce,luce.target);return s}
export const mat=(color,altro={})=>new THREE.MeshPhysicalMaterial({color,roughness:.55,...altro});
export function pezzo(padre,geo,materiale,pos=[0,0,0],giro=[0,0,0]){const m=new THREE.Mesh(geo,materiale);m.position.set(...pos);m.rotation.set(...giro);m.castShadow=m.receiveShadow=true;padre.add(m);return m}
export function terra(s,y=0,colore='#1b1b1e',altro={}){const m=pezzo(s,new THREE.CircleGeometry(6000,96),mat(colore,altro),[0,y,0],[-Math.PI/2,0,0]);m.castShadow=false;return m}
export function tubo(padre,punti,raggio,materiale,{chiuso=false,lati=14}={}){const p=punti.map(q=>new V3(...q)),dritto=p.length<3; // filo, manico, telaio: passa dai punti
  return pezzo(padre,new THREE.TubeGeometry(dritto?new THREE.LineCurve3(...p):new THREE.CatmullRomCurve3(p,chiuso),dritto?1:p.length*Math.ceil(lati*.8),raggio,lati,chiuso),materiale)}
export function appoggia(o,y=0){o.updateWorldMatrix(true,true);o.position.y+=y-new THREE.Box3().setFromObject(o,true).min.y;return o} // il punto più basso tocca il piano y. Prima di contatto
// trama: un disegno da mettere sulla materia, mat('#fff',{map:trama(512,512,x=>{...},[4,4])}). ripeti: quante volte in largo e in alto
export function trama(l,a,disegno,ripeti){const c=document.createElement('canvas');c.width=l;c.height=a;disegno?.(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  if(ripeti){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...ripeti)}return t}
const aloni={},alone=e=>aloni[e]??=trama(256,256,x=>{const g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=16;i++)g.addColorStop(i/16,`rgba(255,255,255,${(1-E.soft(i/16))**e})`);x.fillStyle=g;x.fillRect(0,0,256,256)});
export function contatto(padre,l,p,forza=.8){ // ombra di contatto, sotto il punto più basso del gruppo: senza, le cose sembrano galleggiare
  const q=new V3;if(!padre.isScene){padre.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(padre,true);padre.getWorldPosition(q);if(!b.isEmpty())q.y=b.min.y;padre.worldToLocal(q)}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(l,p),new THREE.MeshBasicMaterial({map:alone(1.25),color:0,transparent:true,opacity:forza,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.y=q.y+.15;padre.add(m);return m}
export function bagliore(padre,raggio,colore,forza=1,pos=[0,0,0]){ // luce intorno a una fiamma o a una lampada. Si spegne con .material.opacity
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:alone(3.6),color:new THREE.Color(colore).multiplyScalar(forza),blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  m.scale.setScalar(raggio*2);m.position.set(...pos);padre.add(m);return m}
// folla: n copie di un oggetto intero, fatto con le stesse funzioni del protagonista ma con meno facce. metti(i,t,o) sistema la copia i, poi si chiama .al(t)
// .colora(i,colore,materiale) tinge nella copia i i pezzi fatti con quel materiale, che deve essere bianco. Le copie restano nella posa che il modello ha adesso
export function folla(padre,modello,n,metti){const g=new THREE.Group(),o=new THREE.Object3D(),M=new THREE.Matrix4(),pezzi=g.pezzi=[];modello.updateWorldMatrix(true,true);const base=modello.matrixWorld.clone().invert();
  modello.traverse(p=>{if(!p.isMesh)return;const m=new THREE.InstancedMesh(p.geometry,p.material,n);m.castShadow=p.castShadow;m.receiveShadow=p.receiveShadow;m.frustumCulled=false;m.casa=base.clone().multiply(p.matrixWorld);g.add(m);pezzi.push(m)});
  g.al=t=>{for(let i=0;i<n;i++){o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);metti(i,t,o);o.updateMatrix();for(const m of pezzi)m.setMatrixAt(i,M.multiplyMatrices(o.matrix,m.casa))}pezzi.forEach(m=>m.instanceMatrix.needsUpdate=true);return g};
  g.colora=(i,colore,quale=0)=>{for(const m of pezzi)if(m==pezzi[quale]||m.material==quale){m.setColorAt(i,colore);m.instanceColor.needsUpdate=true}};padre.add(g);return g}

// ---------- lastra: un oggetto con una faccia disegnata (schermata, foglio, foto, cartello)
export function rett(l,a,r){const s=new THREE.Shape(),x=l/2-r,y=a/2-r,q=Math.PI/2;s.absarc(x,-y,r,-q,0);s.absarc(x,y,r,0,q);s.absarc(-x,y,r,q,2*q);s.absarc(-x,-y,r,2*q,3*q);return s}
// disegno(x,stato) lavora in punti, da 0,0 in alto a sinistra a l,a. Si ridisegna solo quando lo stato cambia. luce: 1 schermo acceso, 0 carta
export class Lastra extends THREE.Group{
  constructor(padre,l,a,disegno,{raggio=8,spessore=5,px=5,lato='#303036',luce=.7}={}){super();
    const tex=trama(l*px,a*px),sagoma=rett(l,a,raggio);Object.assign(this,{x:tex.image.getContext('2d'),px,disegno,tex});
    const corpo=new THREE.ExtrudeGeometry(sagoma,{depth:spessore,bevelSize:.5,bevelThickness:.5,bevelSegments:3,curveSegments:14});corpo.translate(0,0,-spessore-.5);
    const faccia=new THREE.ShapeGeometry(sagoma,14),uv=faccia.attributes.uv,p=faccia.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/l+.5,p.getY(i)/a+.5);
    this.corpo=pezzo(this,corpo,mat(lato,{roughness:.4}));
    this.faccia=pezzo(this,faccia,new THREE.MeshStandardMaterial({map:this.tex,emissiveMap:this.tex,emissive:'#fff',emissiveIntensity:luce,
      color:new THREE.Color().setScalar((1-luce*.88)**2.2),roughness:.75,envMapIntensity:.25}),[0,0,.06]);this.faccia.castShadow=false;padre.add(this)}
  stato(s={}){const chiave=JSON.stringify(s);if(chiave==this.chiave)return this;this.chiave=chiave;const{x,px}=this;
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(px,0,0,px,0,0);this.disegno(x,s);this.tex.needsUpdate=true;return this}}

// ---------- solido: qualunque sagoma disegnata (parola, logo, icona) prende corpo
const CASI=['','32','21','31','10','3012','20','30','03','02','0123','01','13','12','23']; // lati attraversati dal contorno in un quadretto: 0 sopra, 1 destra, 2 sotto, 3 sinistra
const snello=(P,e)=>{const a=P[0],b=P.at(-1),q=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let m=0,k=0;
  P.forEach((p,i)=>{const d=Math.abs((p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]))/q;if(d>m){m=d;k=i}});return m>e?[...snello(P.slice(0,k+1),e).slice(0,-1),...snello(P.slice(k),e)]:[a,b]};
// disegno(x) dipinge in un riquadro l×a, nelle misure della scena (px: pixel per unità). Origine in basso a sinistra, corpo verso il fondo
export function solido(disegno,l,a,{px=800/Math.max(l,a),corpo=a*.06,smusso=a*.005}={}){
  const c=document.createElement('canvas');l=c.width=Math.ceil(l*px);a=c.height=Math.ceil(a*px);const x=c.getContext('2d',{willReadFrequently:true});x.scale(px,px);disegno(x);
  const d=x.getImageData(0,0,l,a).data,pieno=(i,j)=>i<0||j<0||i>=l||j>=a?0:d[(j*l+i)*4+3],T=127.5,punti=new Map(),segue=new Map();
  const taglio=(i,j,giu)=>{const p=pieno(i,j),q=giu?pieno(i,j+1):pieno(i+1,j),k=((j+1)*(l+2)+i+1)*2+giu,f=(T-p)/(q-p);if(!punti.has(k))punti.set(k,giu?[i,j+f]:[i+f,j]);return k};
  for(let j=-1;j<a;j++)for(let i=-1;i<l;i++){
    const caso=CASI[(pieno(i,j)>T)*8+(pieno(i+1,j)>T)*4+(pieno(i+1,j+1)>T)*2+(pieno(i,j+1)>T)]||'',lato=[()=>taglio(i,j,0),()=>taglio(i+1,j,1),()=>taglio(i,j+1,0),()=>taglio(i,j,1)];
    for(let q=0;q<caso.length;q+=2)segue.set(lato[caso[q]](),lato[caso[q+1]]())}
  const forma=new THREE.ShapePath();
  while(segue.size){let k=segue.keys().next().value;const P=[];while(segue.has(k)){P.push(punti.get(k));const n=segue.get(k);segue.delete(k);k=n}
    if(P.length<8)continue;const m=P.length>>1,Q=[...snello(P.slice(0,m+1),.16).slice(0,-1),...snello([...P.slice(m),P[0]],.16)];
    forma.subPaths.push(new THREE.Path(Q.map(([u,v])=>new THREE.Vector2(u/px,(a-v)/px))))}
  const g=new THREE.ExtrudeGeometry(forma.toShapes(false),{depth:corpo,bevelEnabled:smusso>0,bevelSize:smusso,bevelThickness:smusso,bevelSegments:2,curveSegments:1});g.translate(0,0,-corpo);return g}
// frase in piedi nella scena: lettere vere, con corpo e ombra. L'origine è l'inizio della prima riga, sulla linea di base
const metro=document.createElement('canvas').getContext('2d'),EM=200;
export class Frase extends THREE.Group{
  constructor(padre,righe,{h:alta=40,peso=600,colore=FILM.testo,corpo=.07,riga=1.08,luce=.5,ombra=true}={}){super();Object.assign(this,{parole:[],alta,luce,largo:0,name:righe.join(' ')});
    const stile=x=>{x.font=`${peso} ${EM}px F`;x.letterSpacing=`${-.03*EM}px`;x.fillStyle='#fff'};stile(metro);const largo=q=>metro.measureText(q).width,spazio=largo('a a')-2*largo('a');
    righe.forEach((testo,j)=>{let X=0;for(const p of testo.split(' ')){
      const g=solido(x=>{x.scale(1/EM,1/EM);stile(x);x.fillText(p,EM*.2,EM*1.1)},largo(p)/EM+.5,1.5,{px:EM,corpo,smusso:.006});
      const m=pezzo(this,g,[mat(colore,{emissive:colore,emissiveIntensity:luce}),mat('#4a4a50')]);m.scale.setScalar(alta);m.casa=[(X/EM-.2)*alta,(-j*riga-.4)*alta];m.visible=false;m.castShadow=ombra;
      this.parole.push(m);X+=largo(p)+spazio;this.largo=Math.max(this.largo,(X-spazio)/EM*alta)}});padre.add(this)}
  // tempi: quando arriva ogni parola. via: quando la frase se ne va
  di(t,tempi,via=1e9){this.parole.forEach((m,i)=>{const a=tempi[i]??tempi.at(-1)+(i-tempi.length+1)*.1,k=seg(t,a-.05,a+.33,'out'),esce=seg(t,via,via+.25,'in'),f=m.material[0];
    m.visible=t>a-.05&&esce<1;m.position.set(m.casa[0],m.casa[1]-((1-k)*.22+esce*.12)*this.alta,-(1-k)*this.alta*.5);m.rotation.x=-(1-k)*.55;
    f.opacity=1-esce;f.transparent=esce>0;f.emissiveIntensity=this.luce*(1+.4*Math.exp(-Math.max(0,t-a)*5))*(1-esce)});return this}}

// ---------- voce e scritte
export const tempi=k=>VO.find(l=>l.k==k).w.map(p=>p[1]); // quando viene detta ogni parola di una battuta
function forza(T,chi){for(const l of VO)if(l.chi==chi&&T>=l.a&&T<l.a+l.len+.1){const e=env[l.k],i=(T-l.a)*60;
  if(e)return lerp(e[i|0]||0,e[(i|0)+1]||0,i%1);const p=l.w.findLast(p=>p[1]<=T);return p?Math.exp(-(T-p[1])*7)*.8:0}return 0}
const GAUSS=Array.from({length:21},(_,i)=>{const d=(i-10)/50;return[d,Math.exp(-d*d/(2*.073**2))]}),PESO=GAUSS.reduce((s,g)=>s+g[1],0);
// quanto è forte la voce, da 0 a 1, già ammorbidita: con quella grezza l'oggetto che parla trema a ogni sillaba
export const voce=(T,chi='narratore')=>GAUSS.reduce((s,[d,k])=>s+k*forza(T+d,chi),0)/PESO;
const alto=H>1.5*W,U=Math.min(W,H)/1080,DIDA={h:(alto?64:56)*U/H,y:alto?.7:.9,max:alto?.84:.8,...FILM.didascalia},RIGHE=[];
for(const l of VO)if(!l.muta){const p=RIGHE.at(-1);if(l.unita&&p){p.b=l.b;p.w.push(...l.w)}else RIGHE.push({...l,w:[...l.w]})}
const penna=(h,peso=600)=>{x2.font=`${peso} ${h*H}px F`;x2.letterSpacing=`${-.02*h*H}px`;x2.textBaseline='alphabetic'};penna(DIDA.h);
// fin qui il quadro è libero, sotto ci sono i sottotitoli, anche su due righe: mira(p,[0,0,300],LIBERO,f) posa la scena appena sopra, in ogni formato
export const LIBERO=DIDA.y-DIDA.h*(.46+1.24*Math.max(1,...RIGHE.map(l=>Math.ceil(x2.measureText(l.w.map(p=>p[0]).join(' ')).width/W/DIDA.max))));
const OMBRA=new THREE.Color(FILM.testo).getHSL({},THREE.SRGBColorSpace).l<.5?'255,255,255':'0,0,0'; // sotto le parole: chiara se il testo è scuro
// x, y, h in frazioni del quadro: h:.05 è una scritta alta il 5% dell'altezza
export function scrivi(testo,{x,y,h,al='left',colore=FILM.testo,alfa=1,peso}){penna(h,peso);x2.textAlign=al;
  const l=x2.measureText(testo).width/W,da=x-l*{left:0,center:.5,right:1}[al];if(alfa>.5&&(da<.01||da+l>.99||y<h*.8||y>.99))fuori.push(testo);x2.fillStyle=colore;x2.globalAlpha=alfa;x2.fillText(testo,x*W,y*H);x2.globalAlpha=1}
function didascalia(T,l,sh){ // le parole arrivano quando vengono dette; velo: ombra sotto le parole dove l'immagine è chiara
  const alfa=clamp((T-l.a+.1)/.12)*(1-clamp((T-l.b)/.12));if(alfa<=0)return;penna(DIDA.h);const spazio=x2.measureText(' ').width/W,largo=l.w.map(([p])=>x2.measureText(p).width/W);
  const tot=largo.reduce((s,c)=>s+c+spazio,-spazio),n=Math.ceil(tot/DIDA.max),righe=[[]];let fatto=0;
  largo.forEach((v,i)=>{if(righe.length<n&&fatto+v/2>tot/n*righe.length)righe.push([]);righe.at(-1).push(i);fatto+=v+spazio});
  if(sh.velo){const g=x2.createLinearGradient(0,(DIDA.y-4*DIDA.h)*H,0,H);[[0,0],[.6,.6],[1,.8]].forEach(([p,k])=>g.addColorStop(p,`rgba(${OMBRA},${k*sh.velo*alfa})`));x2.fillStyle=g;x2.fillRect(0,0,W,H)}
  x2.shadowColor=`rgba(${OMBRA},.9)`;x2.shadowBlur=DIDA.h*H*.4;
  righe.forEach((r,j)=>{let x=.5-r.reduce((s,i)=>s+largo[i]+spazio,-spazio)/2;for(const i of r){const k=clamp((T-l.w[i][1]+.06)/.16);
    if(k>0)scrivi(l.w[i][0],{x,y:DIDA.y-(righe.length-1-j)*DIDA.h*1.24+(1-E.out(k))*8*U/H,h:DIDA.h,alfa:alfa*k});x+=largo[i]+spazio}});x2.shadowBlur=0;x2.shadowColor='transparent'}
function avviso(lato){const h=32*U/H,y=alto?.13:.03;penna(h);const l=x2.measureText(FILM.avviso).width/W+h*1.2*H/W,x=lato<0?.03:.97-l; // lato: -1 sinistra, 1 destra
  x2.fillStyle='rgba(11,11,12,.9)';x2.beginPath();x2.roundRect(x*W,y*H,l*W,h*1.8*H,h*.35*H);x2.fill();scrivi(FILM.avviso,{x:x+h*.6*H/W,y:y+h*1.22,h,colore:'#c9c9ce'})}

// ---------- il film: SHOT.nome=({dura})=>{ costruisci la scena; return (t,T)=>({s,p,l,f,...}) }. t: secondi dell'inquadratura, T: secondi del film
export function film(SHOT,sopra){
  window.frame=T=>{fuori=[];const inizio=performance.now(),sh=SHOTS.find(s=>T>=s.a-1e-6&&T<s.b-1e-6)||SHOTS.at(-1);sh.fn??=SHOT[sh.f](sh);const[n,mosso]=disegna(sh,T);
    for(const q of TESTI)if(T>=q.a&&T<q.b)q.righe.forEach((r,j)=>scrivi(r,{...q,y:q.y+j*q.h*1.08,alfa:(q.subito?1:clamp((T-q.a)/.25))*(q.taglia?1:clamp((q.b-T)/.2))}));
    RIGHE.forEach(l=>didascalia(T,l,sh));sopra?.(T,sh);if(sh.avviso)avviso(sh.avviso);return{f:sh.f,n,mosso,fuori,ms:Math.round(performance.now()-inizio)}};
  window.ready=true}
