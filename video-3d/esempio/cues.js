// cues.js: l'unica tabella dei tempi. Immagini, voci, scritte, musica e suoni leggono tutti da qui (secondi del film). ESEMPIO DA SOSTITUIRE
import {inquadrature,battute} from './tempi.js';
export const FILM={w:1920,h:1080,fps:30,sfondo:'#0b0b0c',testo:'#ededed',font:{400:'font/testo.otf',600:'font/titoli.otf'},avviso:'Immagini simulate.'};
export const STRETTO=FILM.h>=FILM.w; // verticale o quadrato: un oggetto al centro e la scritta sopra, non di fianco
// registrazioni, chiave:[file, taglia da, taglia a, [inizio di ogni parola nel file]]. Finché la voce non c'è i tempi sono stimati
export const TAKE={};
// nome, durata, opzioni: n campioni minimi, velo sotto le parole da 0 a 1, avviso 1 a destra o -1 a sinistra
export const SHOTS=inquadrature([['apertura',4.2],['ordine',5,{avviso:1,velo:.8}],['tutte',4.6,{n:10,velo:1}],['nome',3.8]]);
export const FINE=SHOTS.at(-1).b,inizio=f=>SHOTS.find(s=>s.f==f).a;
export const GESTI={tocco:inizio('ordine')+3.1,onda:inizio('tutte')+.2}; // ogni immagine e ogni suono li prende da qui
export const VO=battute(SHOTS,TAKE,[
  ['n1',1.7,'Ti sveglio da trent’anni.'],
  ['u1',inizio('ordine')+.3,'Il solito, grazie.',{chi:'cliente',muta:1}], // muta: niente sottotitolo, perché la frase è già scritta grande (Frase o TESTI)
  ['n2',inizio('ordine')+2,'Stamattina l’hai detto a lei.'],
  ['n3',inizio('tutte')+1.4,'E da oggi, a tutte noi.']]);
export const TESTI=[{a:0,b:3.9,subito:1,righe:['Sono la tazza','di Gino.'],...(STRETTO?{x:.5,y:.2,h:.07,al:'center'}:{x:.53,y:.42,h:.125})}]; // scritte grandi. subito: già lì al fotogramma zero; taglia: intera fino allo stacco; anche colore e peso
export const MUSICA=[]; // [secondo del film, file, da, a, {entra, esce, db}]
export const SUONI=[]; // [secondo del picco, file, {da, a, db, pan}]; con fondo:1 il secondo è l'inizio (mare, sala, pioggia)
