// film.js: la regia di questo film. ESEMPIO DA SOSTITUIRE: un bar raccontato dalla sua tazza.
import {THREE,E,seg,lerp,clamp,rnd,path,distanza,mira,LIBERO,scena,studio,terra,mat,trama,img,pezzo,tubo,appoggia,contatto,bagliore,folla,Lastra,Frase,solido,voce,tempi,scrivi,film} from './engine.js'; // tutti i mattoni
import {STRETTO,GESTI,inizio} from './cues.js';
const smalto=mat('#f1ede4',{roughness:.2,clearcoat:.7,clearcoatRoughness:.15}),caffe=mat('#2a1309',{roughness:.08,clearcoat:1}),ORO='#ffb454',LEGNO=['#2a1c14',{roughness:.42,clearcoat:.25}];
const PROFILO=[[0,0],[24,0],[27,2],[29,8],[42,58],[44,64],[43,66],[40.5,64],[38,56],[26,10],[0,7]].map(p=>new THREE.Vector2(...p));
// una sola funzione per il protagonista e per la folla: cambiano solo le facce (lati) e il materiale che si accende
function tazza(padre,lati=96,liquido=caffe){const g=new THREE.Group();padre.add(g);pezzo(g,new THREE.LatheGeometry(PROFILO,lati),smalto);tubo(g,[[36,50,0],[58,52,0],[62,34,0],[48,20,0],[31,18,0]],4.2,smalto,{lati:Math.ceil(lati/6)});
  pezzo(g,new THREE.CircleGeometry(39,lati),liquido,[0,55,0],[-Math.PI/2,0,0]);g.ombra=contatto(g,120,120,.9);return g}
function schermo(x,{fatto}){ // l'interfaccia, disegnata in punti come sul telefono
  x.fillStyle='#16161a';x.fillRect(0,0,78,160);x.textAlign='center';x.fillStyle='#ededed';x.font='600 21px F';x.fillText('7:00',39,38);
  x.font='400 9px F';x.fillStyle='#a3a3a3';x.fillText('Bar Gino',39,52);x.fillStyle=fatto?ORO:'#34343a';x.beginPath();x.roundRect(8,102,62,28,9);x.fill();
  x.fillStyle=fatto?'#0b0b0c':'#ededed';x.font='600 9.5px F';x.fillText(fatto?'Ordinato':'Il solito',39,119.5)}
const SHOT={
  // chi parla: l'oggetto è già lì al primo fotogramma e si muove con la sua voce
  apertura({dura}){const s=scena({forza:2.8,nebbia:[420,2200]}),g=tazza(s);terra(s,0,...LEGNO);s.add(g.ombra); // l'oggetto si alza, la sua ombra di contatto resta a terra
    return(t,T)=>{const v=voce(T),k=E.out(clamp(t/dura));g.rotation.set(-.06*v,.5,0);g.position.y=3*v;
      return{s,p:[lerp(60,40,k),lerp(118,104,k),lerp(312,282,k)],l:STRETTO?[10,26,0]:[80,36,0],f:STRETTO?44:32,lente:[4,275]}}},
  // la prova: una frase nella scena, uno schermo, un tocco
  ordine({dura}){const d=STRETTO?distanza(270,330,33):distanza(430,235,33),s=scena({forza:2.6,nebbia:[d*1.2,d*7]}),g=tazza(s); // d: così la scena sta nel quadro in ogni formato
    terra(s,0,...LEGNO);g.position.set(...(STRETTO?[-58,0,70]:[-104,0,0]));s.add(g.ombra);g.ombra.position.copy(g.position).setY(.15);const X=STRETTO?48:66;
    const tel=new Lastra(s,78,160,schermo,{raggio:11,px:9});tel.rotation.x=-Math.PI/2+.75;contatto(s,130,120,.7).position.set(X,.2,8);
    const frase=new Frase(s,STRETTO?['Il solito,','grazie.']:['Il solito, grazie.'],{h:STRETTO?32:36,ombra:false});frase.position.set(-frase.largo/2-(STRETTO?34:10),STRETTO?176:150,-90);
    return(t,T)=>{g.rotation.set(-.06*voce(T),2.4,0);const giu=seg(T,GESTI.tocco-.12,GESTI.tocco)*(1-seg(T,GESTI.tocco,GESTI.tocco+.25,'out'));
      tel.stato({fatto:T>=GESTI.tocco});tel.position.set(X,59.3-giu,0);frase.di(T,tempi('u1'));
      const p=path(t,[[0,[-34,d*.36,d+65]],[dura,[24,d*.34,d]]]);return{s,p,l:mira(p,[-8,0,STRETTO?100:50],LIBERO,33),f:33,lente:[1,p[2]],dentro:[tel,g]}}},
  // il gesto più piccolo accende l'immagine più grande
  tutte({dura}){const s=scena({da:[-500,900,600],raggio:1100,nebbia:[900,4200],amb:.4,forza:1.2}),LATO=54,N=LATO*LATO,posto=i=>[(i%LATO-LATO/2+.5)*150,0,300-(i/LATO|0)*150];terra(s,0,...LEGNO);
    const luce=new THREE.MeshBasicMaterial(),V=3*LATO, // le prime tre file passano accanto alla camera: più facce
      copie=(lati,n,da)=>folla(s,tazza(new THREE.Group(),lati,luce),n,(i,t,o)=>{o.position.set(...posto(da+i));o.rotation.y=.2+rnd(da+i)*.6}).al(0),vicine=copie(48,V,0),lontane=copie(18,N-V,V),colore=new THREE.Color(),oro=new THREE.Color(ORO);
    return(t,T)=>{for(let i=0;i<N;i++){const[x,,z]=posto(i),ritardo=Math.hypot(x,z-150)/1600;(i<V?vicine:lontane).colora(i<V?i:i-V,colore.set('#160a05').lerp(oro,seg(T-GESTI.onda,ritardo,ritardo+.25,'out')),luce)}
      const k=E.io(clamp(t/dura)),f=STRETTO?48:34,p=[0,lerp(150,860,k),lerp(520,1250,k)];return{s,p,l:mira(p,[0,0,330],lerp(1.1,LIBERO,E.io(clamp(t/(tempi('n3')[0]-inizio('tutte'))))),f),f}}}, // quando si parla la prima fila sta sopra i sottotitoli
  // il nome, con lo stesso oggetto accanto
  nome({dura}){const s=scena({forza:2.6,nebbia:[0,1]}),frase=new Frase(s,['Bar Gino'],{h:96,corpo:.16,luce:.25}),g=tazza(s);terra(s,0,'#17171a');s.add(g.ombra);g.ombra.position.set(frase.largo/2+18,.15,16);frase.position.set(-frase.largo/2-52,1,0);
    const d=distanza((frase.largo+140)*1.22,0,34);s.fog.near=d*1.2;s.fog.far=d*3.8; // in verticale la camera è più lontana: la nebbia la segue
    return t=>{frase.di(t,[.1,.28]);g.position.set(frase.largo/2+18,70*(1-seg(t,.35,.75,'in')),16);return{s,p:[0,d*.19,d*lerp(1.05,1,t/dura)],l:[0,14,0],f:34,dentro:[g]}}}};
film(SHOT,(T,sh)=>{if(sh.f!='nome')return;const t=T-inizio('nome');
  scrivi('Il solito, già pronto.',{x:.5,y:STRETTO?.66:.78,h:.052,al:'center',alfa:seg(t,.9,1.2)});scrivi('bargino.example',{x:.5,y:STRETTO?.72:.855,h:.034,al:'center',colore:'#a3a3a3',peso:400,alfa:seg(t,1.2,1.5)})});
