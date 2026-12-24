// node render.mjs CARTELLA [tutto | nome,altronome | 0-90,120 | tutto:15] [--bozza] [--rifai]: disegna i fotogrammi, tutti o uno ogni 15.
// Quelli già fatti si saltano, così si può fermare e riprendere; con --rifai si ridisegnano
import {SHOTS,FILM} from './cues.js';import {createRequire} from 'module';import {fileURLToPath} from 'url';import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';
const richiede=createRequire(import.meta.url);let pw;for(const dove of['playwright','/opt/node22/lib/node_modules/playwright'])try{pw??=richiede(dove)}catch{}
if(!pw){console.log('manca playwright: npm i playwright, poi npx playwright install chromium');process.exit(1)}
const bozza=process.argv.includes('--bozza'),rifai=process.argv.includes('--rifai'),[cartella='fr',quali='tutto']=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const fps=FILM.fps,totale=Math.round(SHOTS.at(-1).b*fps),tipo=bozza?'jpg':'png',nome=n=>`${cartella}/${String(n).padStart(5,'0')}.${tipo}`,lista=[];fs.mkdirSync(cartella,{recursive:true});
for(const parte of quali.split(',')){const[r,passo=1]=parte.split(':'),s=SHOTS.find(s=>s.f==r),[a,b=a]=r=='tutto'?[0,totale]:s?[Math.round(s.a*fps),Math.round(s.b*fps)-1]:r.split('-').map(Number);
  if(isNaN(a+b)){console.log(`non trovo ${r}. Inquadrature: ${SHOTS.map(s=>s.f).join(', ')}`);process.exit(1)}
  for(let i=a;i<=Math.min(b,totale-1);i+=+passo)if(rifai||!fs.existsSync(nome(i)))lista.push(i)}
const mime={'.js':'text/javascript','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'},qui=path.dirname(fileURLToPath(import.meta.url));
const servizio=http.createServer((q,r)=>{const f=path.join(qui,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
// senza scheda grafica serve swiftshader; su Mac si usa Metal
const args=process.platform=='darwin'?['--use-angle=metal']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
let prossimo=0,fatti=0,guasto='';const fuori={};const via=Date.now(),quale=n=>SHOTS.findIndex(s=>n/fps>=s.a-1e-6&&n/fps<s.b-1e-6),secondi=()=>Math.round((Date.now()-via)/1000);
async function lavora(){
  const b=await pw.chromium.launch({args}),p=await b.newPage({viewport:{width:640,height:360}});let aperta=-1,rompi;const errore=new Promise((_,no)=>rompi=no);errore.catch(()=>{});p.on('pageerror',rompi);
  p.on('response',r=>r.status()==404&&!/env\.json|favicon/.test(r.url())&&rompi(Error('manca '+new URL(r.url()).pathname)));
  while(prossimo<lista.length&&!guasto)for(const n of lista.slice(prossimo,prossimo+=4))try{
    if(quale(n)!=aperta){aperta=quale(n); // pagina nuova a ogni inquadratura: una pagina che ne ha già disegnata un'altra può lasciare tracce
      await p.goto(`http://127.0.0.1:${servizio.address().port}/film.html${process.env.Q||(bozza?'?z=2&n=1':'')}`);await Promise.race([p.waitForFunction('window.ready',null,{timeout:60000}),errore])}
    const[dati,m]=await p.evaluate(async([t,tipo])=>{const m=window.frame(t),B=await new Promise(q=>document.getElementById('out').toBlob(q,tipo,.9));
      return[await new Promise(q=>{const r=new FileReader();r.onload=()=>q(r.result.split(',')[1]);r.readAsDataURL(B)}),m]},[n/fps,bozza?'image/jpeg':'image/png']);
    for(const cosa of m.fuori)(fuori[`${m.f}: ${cosa}`]??=[]).push(n/fps);
    fs.writeFileSync(nome(n)+'.part',Buffer.from(dati,'base64'));fs.renameSync(nome(n)+'.part',nome(n));
    if(++fatti%25==0||fatti==lista.length)console.log(`${fatti}/${lista.length} ${m.f}: ${m.n} campioni, moto ${m.mosso}px, ${m.ms}ms, ${secondi()}s`)}catch(e){guasto=`fotogramma ${n}: ${e.message.split('\n')[0]}`;break}
  await b.close()}
await Promise.all(Array.from({length:Math.min(+(process.env.PROC||4),os.cpus().length,lista.length)},lavora));servizio.close();
for(const[cosa,s]of Object.entries(fuori))console.log(`FUORI QUADRO ${cosa}, da ${Math.min(...s).toFixed(2)} a ${Math.max(...s).toFixed(2)} s`);
console.log(guasto?'FERMATO, '+guasto:'fatto',`${fatti} di ${lista.length} in ${secondi()}s`);process.exit(guasto?1:0);
