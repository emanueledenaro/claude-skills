# Video 3D: costruire, guardare, consegnare

Seconda parte di `SKILL.md`, con la stessa numerazione: qui si costruisce il film, dopo soggetto, storia, voce e cartella (sezioni 1-5). Si legge intera prima di scrivere `cues.js`.

Indice: 6 La tabella dei tempi, 7 Disegnare, 8 Guardare prima di finire, 9 Mix del suono, 10 Finale e consegna, 11 Adattare, 12 Verità e diritti, 13 Errori già pagati.

## 6. La tabella dei tempi

I secondi stanno solo in `cues.js`, scritti come `inizio('nome')+2`: spostando un'inquadratura si spostano insieme immagini, voci, scritte, musica e suoni. I gesti hanno un nome in `GESTI`, e lo usano sia l'immagine sia il suono.

- Opzioni di un'inquadratura: `n` campioni minimi (12), `ott` otturatore (0,5; di più, più scia), `velo` ombra sotto le parole da 0 a 1, `avviso` 1 o -1.
- Prima della voce i tempi si stimano: scrivi le battute e guarda `python3 guarda.py tabella`: mette in fila inquadrature, battute, musica e suoni con i loro secondi, e segnala parole che spariscono presto, voci sovrapposte, inquadrature troppo corte.
- Con la voce: `python3 suono.py tempi voce/x.mp3 voce/x.json n1,n2` cerca le battute nella registrazione e scrive le righe di `TAKE`; `python3 suono.py voci` taglia, misura e dice dove comincia davvero il suono (i tempi delle parole sbagliano fino a 0,15 s: correggili a mano).
- `python3 suono.py ascolta musica/x.mp3` dice dove stanno colpi e silenzi (`ascolta FILE 28 34` guarda da vicino un passaggio): metti l'immagine grande sul colpo più forte spostando le inquadrature, non tagliando la musica in mezzo a una frase.
- `TESTI` sono le scritte grandi: accettano anche `colore`, `peso`, `al`, `subito` (già lì al fotogramma zero), `taglia` (intere fino allo stacco). Quello che nessuno dice deve restare 1 s più 0,3 s a parola, contando insieme le scritte che si vedono insieme. `tabella` controlla solo `TESTI`: le parole di `Frase` e `scrivi` contale tu.
- I suoni che si ripetono nascono dai gesti, cambiando variante: `...GESTI.giri.map((t,i)=>[t,'suoni/molla'+i%3+'.mp3',{db:-16+i}])`.

## 7. Disegnare

`film.js` contiene un'inquadratura per funzione: riceve `{dura}` (quanti secondi dura: così la camera arriva in fondo anche se in `cues.js` la allunghi), costruisce la sua scena una volta e restituisce `(t,T)=>({...})`, con `t` secondi dell'inquadratura e `T` secondi del film. Tutto dipende solo dal tempo: niente orologi, niente caso senza `rnd(i)`. Assi: `y` in alto, `z` verso chi guarda, pavimento a `y=0`.

| Restituisce | Cos'è |
|---|---|
| `s, p, l, f, ro` | scena, posizione della camera, punto guardato, angolo (30), rollio |
| `lente:[r,d]` | sfocato: raggio e distanza a fuoco. Raggio 2-5 se dietro c'è solo atmosfera, circa 1 se dietro c'è qualcosa da riconoscere |
| `dentro:[oggetti]` | devono stare interi nel quadro: se escono, il disegno finisce con FUORI QUADRO e i secondi. Per `Frase` e `scrivi` è automatico. Le ombre di contatto non contano |
| `segui:[oggetti]` | cose veloci: il motore aggiunge campioni e la scia resta pulita. La camera e le folle le misura da solo |
| `area, vig` | luce larga con ombra morbida (20-60, più lento); vignetta (0,3) |

| Mattone | Uso |
|---|---|
| `scena, terra, contatto, studio, mat, pezzo` | luce e ombra, pavimento, ombra sotto le cose, riflessi, materiali, oggetti |
| `distanza(largo,alto,f)` | quanto sta lontana la camera perché una cosa grande così ci stia, in ogni formato. Moltiplica per 1,2 per dare aria |
| `l:mira(p,[x,y,z],q,f)` | dove guardare perché quel punto stia a `q` dell'altezza del quadro (0 in alto, 1 in basso). Con `LIBERO` al posto di `q` sta appena sopra i sottotitoli, in ogni formato |
| `new Lastra(s,l,a,disegno)` e `.stato({...})` | schermate, fogli, foto, cartelli: si disegnano in punti su una tela. Carta e foto vogliono `{luce:0}`, se no al buio restano accese come schermi. Origine al centro, faccia verso `z`; `stato` va chiamato a ogni fotogramma |
| `new Frase(s,righe,{h})` e `.di(T,tempi('k'))` | lettere vere in piedi nella scena, che arrivano con la voce. Origine a sinistra, sulla linea di base della prima riga; ogni riga in più scende di `1.08*h`, quindi con due righe a terra alzala di `1.08*h`. Se l'ultima riga ha g, p, q, y o j, alzala di altri `.22*h`, o il pavimento le taglia. Se sta sospesa, `ombra:false`: la sua ombra a terra sembra una macchia |
| `pezzo(s,solido(disegno,l,a,{corpo:12}),mat(...))` | un logo o un'icona disegnati in un riquadro `l`×`a` diventano un oggetto di quella misura, spesso `corpo`. Origine in basso a sinistra |
| `tubo(g,punti,raggio,mat)`, `trama(l,a,disegno,[4,4])` | fili, manici, telai; un disegno ripetuto sulla materia (legno, stoffa) |
| `appoggia(g)`, poi `contatto(...)` | l'oggetto tocca terra nel suo punto più basso, poi la sua ombra. Se l'oggetto salta o si inclina, l'ombra sta fuori dal gruppo che si muove |
| `bagliore(g,raggio,colore)` | alone di una fiamma o di una lampada. Nelle folle non entra |
| `folla(s,modello,n,metti)`, `.al(t)`, `.colora(i,colore,materiale)` | migliaia di copie dell'oggetto intero, nella posa che ha quando le crei. `colora` tinge i pezzi fatti con quel materiale, che parte bianco. Per muovere un pezzo in tutte le copie cambia la sua geometria, non il suo gruppo |
| `path(t,[[0,1],[2,5]])`, `seg, E, voce, scrivi` | percorsi fra numeri o fra punti `[x,y,z]`, passaggi, curve, forza della voce, scritte sul quadro |

Forme: tutto ciò che è tornito nasce da `THREE.LatheGeometry` (punti dal centro in basso verso fuori e in alto, al contrario si vede l'interno; `new THREE.SplineCurve(punti).getPoints(48)` per curve lisce), il resto da Extrude con smusso, Tube, `three/addons/geometries/RoundedBoxGeometry.js` e, per modelli già fatti (licenza e peso controllati), `three/addons/loaders/GLTFLoader.js`: un modello caricato non fa ombra finché non scrivi `m.scene.traverse(o=>o.castShadow=o.receiveShadow=true)`. Foto e modelli si caricano in cima a `film.js`: `const foto=await img('foto/a.jpg')`, poi `x.drawImage(foto,...)` dentro una `Lastra`. Uno stile semplice e preciso batte un finto realismo: di un oggetto difficile (una persona, un animale, un'auto) mostra una parte, la sua ombra o ciò che usa, oppure chiedi un modello `.glb`.

**Regole che si vedono**
- **Luce**: una forte da un lato, pannelli morbidi nei riflessi, buio intorno. Un solo colore acceso, e solo per ciò che conta: dice dove guardare. `s.luce.intensity`, `s.luce.color`, `s.luce.casa` (il suo posto, non `position`) e `s.environmentIntensity` possono cambiare con `T`: una lampada che si spegne, il sole che sale.
- **Di giorno**: `scena({sfondo:'#f2dfb9',luci:studio([[9,6,3,[-5,7,4]],[4,9,2,[8,3,1]]],.3),amb:.62,forza:2,nebbia:[900,3300]})`, pavimento quasi dello stesso colore, `vig:.12`, `FILM.testo` scuro.
- **Orizzonte**: se fra pavimento e fondo si vede una riga, avvicina la nebbia: comincia appena dietro il protagonista (1,2 volte la sua distanza) e finisce a 20 volte l'altezza della camera.
- **Materia**: spigoli smussati, almeno due materiali diversi, ombra di contatto sotto ogni cosa appoggiata. Ogni pezzo tocca qualcosa: nelle bozze cerca le parti sospese. Misure e proporzioni prese da foto vere.
- **Scala della scena**: tienila fra 50 e 1000 unità, luci e ombre sono tarate così. L'ombra esiste solo entro `raggio` (260) dal punto `verso`: per spazi grandi alza `raggio`, allontana `da` e metti `verso` in mezzo agli oggetti.
- **Camera**: angolo 28-36 (in verticale fino a 52), sempre un filo in movimento, mai due movimenti grandi insieme, quasi ferma quando c'è da leggere. Dove l'occhio finisce un'inquadratura comincia la successiva. Due inquadrature di fila sullo stesso oggetto cambiano di almeno un terzo la misura, oppure il lato: se no lo stacco sembra un errore. Per un viaggio la camera segue l'oggetto e il mondo gli passa accanto, riportato in testa quando esce.
- **Folle**: camera alta, un vuoto intorno al protagonista (nell'esempio non c'è: parlano tutte). Guarda che figura fanno tutte insieme: devono sembrare una cosa sola, quella giusta. Le copie nascono dalla stessa funzione del protagonista, con le facce come parametro: 96 per lui, 48 per quelle a cui la camera passa accanto, 16-20 per le altre (due folle). Se si accendono, la luce è fatta allo stesso modo per tutte, con pezzi di `MeshBasicMaterial` tinti da `colora`; lui è 2-3 volte più forte e resta il più visibile anche da lontano. Con una scritta sopra, `mira` sull'ultima fila con `q` circa .31; con i sottotitoli, `mira` sul bordo davanti della prima fila con `LIBERO`.
- **Ritmo**: inquadrature da 1,3 a 5 s; solo l'immagine grande può durare 9 s. Le cose arrivano veloci e si posano piano, mai tutte insieme.
- **Chi parla si muove con la sua voce** (`voce(T)`), poco. Se la voce non c'è, dagli gesti suoi, già nei primi 3 secondi: occhi, un'inclinazione, un piccolo salto. Un gesto è una breve attesa, il movimento, la ricaduta su un colpo della musica.
- **Schermate**: ridisegnate a partire da quelle vere, con contenuti credibili e testo leggibile a quadro finito (24 px o più): ingrandisci lo schermo, non il testo. `avviso:1` scrive che sono simulate.
- **Scritte**: la prima frase, quello che si dice, la chiusura (nome, una riga, dove andare). Nient'altro. Nulla deve passare sopra o sotto le parole, nemmeno mentre la camera si muove: per i sottotitoli posa la scena con `LIBERO` o usa `velo`, per `TESTI` libera lo spazio con la camera. FUORI QUADRO non vede le folle né le scritte coperte da un oggetto: quelle si controllano a occhio.

## 8. Guardare prima di finire

- **Bozza** (`--bozza`: metà misura, senza scia né sfocato) di un fotogramma ogni 15, poi `foglio`, 15 s alla volta (`0-449:15`) se no è illeggibile. Guardali davvero. Poi a piena misura i quattro fotogrammi chiave, `node render.mjs chiave 0,210,330,527`: il primo, il più pieno, l'immagine grande, l'ultimo. Guardali anche piccoli come su un telefono: che cosa sembrano a chi non sa nulla?
- **Anteprima che si muove** (3 s di attesa per ogni secondo di film, su 4 core): `node render.mjs anteprima tutto --bozza`, poi `python3 suono.py mix` (sezione 9) e `python3 guarda.py monta prova anteprima`, che scrive `consegna/prova-anteprima.mp4`. È quella da far vedere alla persona prima del disegno finale.
- **Movimenti veloci e stacchi**: 12 fotogrammi di fila (`python3 guarda.py stacchi anteprima stacchi`, oppure `foglio X.jpg anteprima 210-221`). Cerca cose che spariscono per un fotogramma (nei fogli larghi non si vede), oggetti che si attraversano, scritte toccate, scatti.
- I fotogrammi già disegnati si saltano. Dopo una correzione ridisegna l'inquadratura con il suo nome, `node render.mjs anteprima apertura --bozza --rifai`, e ogni altra in cui compare lo stesso oggetto: se no vecchio e nuovo si mescolano.
- Se il computer serve anche ad altri, metti `PROC=2` davanti ai comandi di disegno.
- **Revisori nuovi**: 3-4 agenti che ricevono solo i fogli, i fotogrammi chiave e il testo di quello che si sente (l'uscita di `tabella`, con due parole su com'è ogni suono). Mai il codice né le tue spiegazioni. Ruoli: chi guarda per la prima volta, regista e montatore, critico di scritte e interfacce, controllore della verità (a lui anche i tre elenchi della sezione 1). Ognuno racconta il film in una frase (se non ci riesce, il film non funziona), dà i voti, e per ogni difetto scrive secondo, cosa si vede, perché pesa, come si corregge, e se è DA FARE o FACOLTATIVO. Di' loro: "pochi e veri battono molti, un elenco vuoto va bene", e che prima di un DA FARE riaprano il fotogramma a piena misura.
- Correggi i DA FARE, rifai solo i fotogrammi toccati, chiama revisori nuovi. Al massimo tre giri.

## 9. Mix del suono

`MUSICA` e `SUONI` in `cues.js`, poi `python3 suono.py mix`. Lo script porta le voci allo stesso livello, abbassa la musica battuta per battuta finché la voce sta 9 dB sopra il resto nelle frequenze delle parole, mette ogni suono sul suo picco e chiude a -14 LUFS con picco sotto -1 dB. Se scrive POCO, abbassa `db` di quel brano o del suono che cade sulla battuta.

- Un suono per i gesti che contano, circa metà degli stacchi senza niente, mai lo stesso due volte di fila.
- Livelli di partenza: gesto piccolo -16, colpo importante -8, fondo (mare, sala) -30.
- Silenzio vero di 0,4-1 s prima del momento grande: la musica si ferma con `esce:.025`.
- Brano più lungo del film: un passaggio calmo, il silenzio, poi l'apertura fino alla sua vera fine: `MUSICA=[[0,'musica/x.mp3',2,7.4,{esce:.025,db:4}],[6.1,'musica/x.mp3',41.2,46]]`.
- Senza voce guarda `python3 suono.py ascolta mix/master.wav`: se l'inizio sta più di 10 dB sotto il punto più forte, sul telefono non si sente. Alza `db` del primo pezzo.
- Se c'è un modello che ascolta, fagli controllare il mix: parole perse, musica che copre, suoni fuori posto.

## 10. Finale e consegna

1. Copia la cartella e disegna nella copia: se il codice cambia mentre si disegna, il film esce metà vecchio e metà nuovo. Correggi l'originale e ricopia i file nella copia.
2. `node render.mjs fr tutto`, in sottofondo. Senza scheda grafica, su 4 core: da 30 a 120 s per ogni secondo di film a 1080p (sfocato e folle costano). Si può fermare e riprendere.
3. Se correggi un'inquadratura, ridisegna solo quella: `node render.mjs fr nome --rifai`. Poi disegna tre fotogrammi in un'altra cartella e usa `confronta fr altra`: differenze di 1-2 sono normali, di più no.
4. `python3 guarda.py monta NOME`, poi `python3 guarda.py misura consegna/NOME.mp4 misure`, in sottofondo se il film è lungo: guarda i fogli presi **dal file finito**, controlla durata, stacchi, silenzi, volume.
5. Consegna: il file leggero, il master, il primo fotogramma come copertina, e una nota di mezza pagina: idea, decisioni prese da te, cosa è simulato, cosa hai misurato, l'inquadratura più debole, licenze, cosa resta da decidere. Salva sorgenti e verdetto della persona dove restano.

**Dopo una nota della persona** cerca la causa, non il sintomo. "Regia debole": manca chi racconta o la posta in gioco, non un'animazione. "Voglio emozione": voce più vicina, qualcuno che perde qualcosa, un silenzio prima dell'apertura. "Più dettagli": materiali, contenuti e misure veri. "Bocca aperta": cambio di scala nato da un gesto minimo. "Più veloce": inquadrature più corte, non parole più rapide.

**Se la nota è a punti**, per ognuno scrivi secondo, causa nel codice e fotogramma che la mostra. Tieni una copia di com'era, correggi, disegna a piena misura i fotogrammi toccati e mettili accanto a quelli di prima; `confronta` dice se il resto è rimasto uguale. Il mix si rifà solo se cambiano i tempi.

## 11. Adattare

| Formato | Cosa cambia |
|---|---|
| 16:9 (1920x1080) | sito, YouTube, sala. Come l'esempio |
| 9:16 (1080x1920) | un oggetto per inquadratura, centrato e vicino. La scritta sopra, a `y` .16-.2, l'oggetto sotto e grande: un vuoto in basso si nota. Una scritta sotto (`y` .72-.78) solo se l'oggetto riempie i due terzi alti. L'essenziale fra il 13 e il 78% dell'altezza, più giù ci sono i pulsanti dei social. Prima frase in `TESTI` alta almeno `h:.05` |
| 1:1 o 4:5 | come 9:16, con i sottotitoli in basso. Si spostano con `didascalia:{y:.86}` dentro `FILM` |
| due formati insieme | cambia `w` e `h` in una copia della cartella; `STRETTO` e `distanza` nell'esempio mostrano come la stessa scena si adatta |

| Durata | Arco |
|---|---|
| 5-8 s | chi sono e il gesto insieme (2 s, 3 parole), l'immagine grande (1,3-3), nome (1,9-3) |
| 10-15 s | chi sono (2-3 s), il gesto con mezzo secondo di silenzio (2-3), l'immagine grande (3-5), nome (3-4). Senza voce 3-4 parole per inquadratura |
| 30 s | più una prova |
| 45-70 s | arco intero |
| oltre 90 s | meglio due film |

- **Lingua**: scrivi per l'orecchio di quella lingua, non tradurre. Numeri in lettere nel testo della voce. Un'altra lingua è un'altra voce: cambia `TAKE` e i tempi si rifanno. Le didascalie vanno da sinistra a destra con spazi fra le parole: per arabo, ebraico, cinese o giapponese adatta `didascalia` in `engine.js`, e rifallo se ricopi i file.
- **Senza voce**: la storia passa da `TESTI`, `Frase` e oggetti. Il ritmo lo dà la musica.
- **Foto e riprese vere**: foto su una `Lastra`; per le riprese estrai i fotogrammi con ffmpeg, caricali con `img()` e disegna quello giusto per quel secondo. Usale se la persona le ha: un volto o un posto vero vale più di qualunque modello.
- **Poco tempo o prova**: taglia inquadrature, non controlli. Un film di 12 s finito vale più di uno di 60 s in bozza.

## 12. Verità e diritti

- Si mostra solo ciò che sta nell'elenco "dimostrato". Niente numeri, frasi, loghi o clienti inventati. L'avviso serve dove l'immagine può sembrare una prova: schermate, risultati, prima e dopo. Un oggetto chiaramente disegnato non ne ha bisogno, ma la nota dice cosa è inventato.
- Marchi altrui: solo se servono a capire la scena, e con una riga di non affiliazione, che però non sostituisce il permesso: per un logo in primo piano o in uno spot chiedilo prima. Volti e voci di persone vere solo con il loro consenso.
- Licenze di caratteri, icone, musica, suoni e voce annotate nella nota (uso commerciale compreso). Non togliere i metadati che dicono come è nato un file.

## 13. Errori già pagati

- L'oggetto che parla tremava: la forza della voce va ammorbidita. `voce()` lo fa.
- Una pagina che aveva già disegnato altre inquadrature ne sbagliava l'ombra e la nebbia. `render.mjs` apre una pagina nuova a ogni inquadratura, e ogni inquadratura ha la sua scena: non condividere oggetti che cambiano.
- Il caricatore di caratteri di three scarica una libreria da internet: in un ambiente chiuso si blocca. Le lettere qui nascono dal contorno disegnato, con qualunque carattere.
- La musica bella copriva la voce: chiedi passaggi radi dove si parla, poi misura il margine.
- Troppe cose insieme: se due cose si muovono e una parla, chi guarda perde tutte e tre.
