// tempi.js: aiuti per la tabella dei tempi. Uguale per ogni film.
const mill=x=>+x.toFixed(3);
// [nome, durata, opzioni] diventa {f:nome, a:inizio, b:fine, dura:durata, ...opzioni}
export function inquadrature(lista){let a=0;return lista.map(([f,durata,opzioni={}])=>{const s={f,a:mill(a),b:mill(a+durata),dura:durata,...opzioni};a+=durata;return s})}
// [chiave, secondo del film, testo, opzioni] diventa una battuta con il tempo di ogni parola.
// TAKE[chiave]=[file, da, a, [inizio di ogni parola nel file]]. Senza registrazione i tempi sono stimati
export function battute(SHOTS,TAKE,lista,paroleAlSecondo=2.6){
  const righe=lista.map(([k,a,testo,opzioni={}])=>{
    const parole=testo.split(' '),take=TAKE[k];let stima=0;
    if(take&&take[3].length!=parole.length)throw Error(`${k}: ${parole.length} parole scritte, ${take[3].length} tempi`);
    const w=parole.map((p,i)=>{const s=take?take[3][i]-take[1]:stima;stima+=(p.length+2)/7/paroleAlSecondo;return[p,mill(a+s)]});
    return{k,a,len:mill(take?take[2]-take[1]:stima),w,b:mill(w.at(-1)[1]+(opzioni.tieni??1.4)),voce:!!take,chi:'narratore',...opzioni}});
  // una riga sparisce prima della successiva e prima dello stacco, ma l'ultima parola si vede sempre
  righe.forEach((l,i)=>{const dopo=righe[i+1],s=SHOTS.find(s=>l.a>=s.a&&l.a<s.b);
    const fine=Math.min(l.b,s?s.b-.14:1e9,dopo&&!dopo.unita?dopo.a-.2:1e9);l.b=mill(Math.max(fine,l.w.at(-1)[1]+.45))});
  return righe}
