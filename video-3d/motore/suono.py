# suono.py: tempi FILE.mp3 FILE.json k1,k2 (scrive le righe di TAKE dai tempi delle parole) | voci (taglia le registrazioni, misura la loro forza in env.json)
#           ascolta FILE [da] [a] (dove stanno i colpi e i silenzi) | mix (mix/master.wav più le tre tracce separate, che sommate danno il totale)
import sys,os,re,json,subprocess as sp,numpy as np
from scipy import signal as sg
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d
SR=48000;C=json.loads(sp.run(['node','--input-type=module','-e',"import * as c from './cues.js';console.log(JSON.stringify({...c}))"],capture_output=True,text=True,check=True).stdout)
db=lambda x:20*np.log10(np.maximum(x,1e-9));lin=lambda d:10**(np.asarray(d)/20);camp=lambda s:int(round(s*SR));blocchi=lambda x,n:x[:len(x)//n*n].reshape(-1,n)
def leggi(f):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float).reshape(-1,2).T
def salva(f,x):os.makedirs('mix',exist_ok=True);wavfile.write(f,SR,x.T.astype(np.float32))
def bordi(x,entra,esce): # sfuma l'inizio e la fine, in secondi
    x=x.copy();a,b=max(1,camp(entra)),max(1,camp(esce));x[...,:a]*=np.sin(np.linspace(0,np.pi/2,a))**2;x[...,-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2;return x
def passa_alto(x,f):return sg.sosfilt(sg.butter(3,f,'high',fs=SR,output='sos'),x,axis=-1)
def tono(x,f,guadagno,q=.7): # una banda di equalizzatore
    A,w=10**(guadagno/40),2*np.pi*f/SR;a=np.sin(w)/2/q;return sg.lfilter([1+a*A,-2*np.cos(w),1-a*A],[1+a/A,-2*np.cos(w),1-a/A],x,axis=-1)
PAROLE=sg.butter(4,[300,3400],'band',fs=SR,output='sos')
def banda(x):return sg.sosfilt(PAROLE,x,axis=-1) # le frequenze in cui si capiscono le parole
def orecchio(x): # peso dell'orecchio, ITU BS.1770
    for b,a in(([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]),([1,-2,1],[1,-1.99004745483398,.99007225036621])):x=sg.lfilter(b,a,x,axis=-1)
    return x
def lufs(x):
    c=np.concatenate([[0],np.cumsum((orecchio(x)**2).sum(0))]);n,passo=camp(.4),camp(.1);fine=c[n::passo];p=(fine-c[::passo][:len(fine)])/n;forza=lambda q:-.691+10*np.log10(np.maximum(q,1e-14))
    p=p[forza(p)>-70];return float(forza(p[forza(p)>forza(p.mean())-10].mean())) if len(p) else -99.
def parlato(x):e=(blocchi(x,960)**2).mean(1);return np.repeat(e>np.percentile(e,95)*10**-1.8,960) # dove qualcuno sta davvero parlando
def potenza(x,m):return float((x[...,:len(m)][...,m]**2).mean())+1e-15
def limite(x,tetto,rilascio=.09): # guadagno che tiene i picchi veri sotto il tetto
    n=12;p=np.abs(sg.resample_poly(x,4,1,axis=-1)).max(0);p=np.pad(p,(0,-len(p)%(4*n))).reshape(-1,4*n).max(1);serve=np.maximum(0,db(p)-tetto);y=np.empty_like(serve);v=0;lento=1-np.exp(-n/SR/rilascio)
    for i,q in enumerate(serve):
        v=q if q>v else v+(q-v)*lento;y[i]=v
    finestra=np.hanning(29);y=np.convolve(maximum_filter1d(y,29),finestra/finestra.sum(),'same');return lin(-np.interp(np.arange(x.shape[1]),(np.arange(len(y))+.5)*n,y))
def stanza(x,durata,seme): # lo stesso suono sentito dentro una stanza
    n=camp(durata*1.2);h=np.random.default_rng(seme).standard_normal((2,n))*np.exp(-6.9*np.arange(n)/SR/durata);h=sg.sosfilt(sg.butter(2,[160,6000],'band',fs=SR,output='sos'),h)
    return sg.fftconvolve(np.broadcast_to(x,(2,x.shape[-1])),h/np.sqrt((h**2).sum()/2),axes=-1)[:,:x.shape[-1]]
def posa(traccia,x,i):
    a,b=max(0,i),min(traccia.shape[1],i+x.shape[1])
    if b>a:traccia[:,a:b]+=x[:,a-i:b-i]
def tempi(file,parole,chiavi): # cerca nel file le parole di ogni battuta, com'è scritta in cues.js
    P=[p for p in json.load(open(parole)) if p.get('type','word')=='word' and p['text'][:1]!='['];nuda=lambda p:re.sub(r'\W','',p).lower();dette=[nuda(p['text']) for p in P]
    for k in chiavi.split(','):
        w=[nuda(p) for p,_ in next(l for l in C['VO'] if l['k']==k)['w']];i=next((i for i in range(len(P)) if dette[i:i+len(w)]==w),None)
        if i is None:print(f"  // {k}: queste parole non ci sono nella registrazione, nell'ordine scritto");continue
        q=P[i:i+len(w)];dopo=P[i+len(w)]['start'] if i+len(w)<len(P) else 1e9
        print(f"  {k}:['{file}',{max(0,q[0]['start']-.04):.2f},{min(q[-1]['end']+.25,dopo-.03):.2f},[{','.join(str(round(p['start'],2)) for p in q)}]], // {' '.join(p['text'] for p in q)}")
def voci():
    env={};passo=SR//60
    for k,(f,a,b,w) in C['TAKE'].items():
        x=bordi(leggi(f)[:,camp(a):camp(b)].mean(0),.012,.06);salva(f'mix/voce_{k}.wav',np.stack([x,x]));e=np.sqrt((blocchi(np.pad(x,(0,passo)),passo)**2).mean(1));y=0;env[k]=[]
        for v in np.clip(e/np.percentile(e,96),0,1)**.8:y=v if v>y else y+(v-y)*.38;env[k].append(round(float(y),3)) # sale subito, scende piano: all'occhio piace
        s=np.where(sg.fftconvolve(np.abs(x),np.ones(480)/480,'same')>np.abs(x).max()*.03)[0];print(f'{k}: {len(x)/SR:.2f} s, prima parola scritta a {w[0]-a:.2f}, suono da {s[0]/SR:.2f} a {s[-1]/SR:.2f}')
    json.dump(env,open('env.json','w'))
def ascolta(f,da=0,a=1e5): # colpi e volume di un file, secondo per secondo; un pezzo sotto i 15 s, decimo per decimo
    da=float(da);x=leggi(f).mean(0)[camp(da):camp(float(a))];corto=len(x)<15*SR;t,Z=sg.stft(x,SR,nperseg=2048,noverlap=2048-480)[1:]
    o=np.maximum(0,np.diff(np.log1p(200*np.abs(Z)),axis=1)).sum(0);o=np.maximum(0,o-sg.medfilt(o,51));colpi=sg.find_peaks(o,distance=12 if corto else 25)[0];colpi=sorted(i for i in colpi[np.argsort(-o[colpi])][:16] if o[i]>o.max()*.2)
    if not corto:ritmo=np.correlate(o,o,'full')[len(o):];passi=np.arange(33,100);print(f'battito stimato {6000/passi[np.argmax(ritmo[passi-1])]:.0f} al minuto (o la metà)')
    print('colpi più forti ai secondi',*[f'{da+t[i]:.2f}' for i in colpi]);livelli=[float(db(np.sqrt((q**2).mean()))) for q in blocchi(x,SR//10 if corto else SR)]
    if corto:print('volume in dB, un numero ogni decimo di secondo');[print(f'{da+i/10:6.1f} s',*[f'{v:4.0f}' for v in livelli[i:i+10]]) for i in range(0,len(livelli),10)]
    else:[print(f'{da+i:4.0f} s {v:6.1f} dB','#'*max(0,int(v+50))) for i,v in enumerate(livelli)]
def prepara_voce(l): # via i rimbombi, più presenza se è scura, parole deboli rialzate fino a 4,5 dB, stesso livello per tutte
    x=passa_alto(leggi(f"mix/voce_{l['k']}.wav")[0],75);m=parlato(x)
    for presenza in(0,.25,.5,.75,1):
        y=tono(tono(x,130,-1.5-4*presenza),1900,1+3*presenza,.6)
        if 10*np.log10(potenza(banda(y),m)/potenza(y,m))>-5:break
    t=[q[1]-l['a'] for q in l['w']]+[len(y)/SR];z=banda(y);livelli=[10*np.log10((z[max(0,camp(a)):max(1,camp(b))]**2).mean()+1e-12) for a,b in zip(t,t[1:])]
    su=np.clip(np.mean(livelli)-2-np.array(livelli),0,4.5)[np.clip(np.searchsorted(t[:-1],np.arange(len(y))/SR+.012,'right')-1,0,len(livelli)-1)];r=camp(.07);finestra=np.hanning(r)
    y=y*lin(sg.fftconvolve(np.pad(su,r,'edge'),finestra/finestra.sum(),'same')[r:-r]);y*=lin(l.get('db',0)-16-3.01+.691-10*np.log10(potenza(orecchio(y),m)));y=y*limite(y[None],float(db(np.abs(y).max()))-4)
    narra=l['chi']=='narratore';return y+stanza(y[None],.25 if narra else .5,3)*lin(-20 if narra else -10),m # chi non narra sta in un'altra stanza
def mix():
    if not(C['TAKE'] or C['MUSICA'] or C['SUONI']):sys.exit('niente da mixare: TAKE, MUSICA e SUONI sono vuoti')
    N=camp(C['FINE']);V,M,F=(np.zeros((2,N)) for _ in range(3));VO=[l for l in C['VO'] if l['voce']]
    for l in VO:y,m=prepara_voce(l);l['i'],l['m']=camp(l['a']),m[:N-camp(l['a'])];posa(V,y,l['i'])
    pezzi={f:passa_alto(leggi(f),28) for f in {m[1] for m in C['MUSICA']}};pari={f:-17-lufs(x) for f,x in pezzi.items()} # ogni brano parte dallo stesso volume
    for t,f,a,b,*o in C['MUSICA']: # entra 16 ms prima, così l'attacco della nota resta intero. esce:.025 si ferma di colpo, prima di un silenzio
        o=o[0] if o else {};anticipo=min(t,a,.016);posa(M,bordi(pezzi[f][:,camp(a-anticipo):camp(b)]*lin(pari[f]+o.get('db',0)),o.get('entra',.01),o.get('esce',1)),camp(t-anticipo))
    for t,f,*o in C['SUONI']:
        o=o[0] if o else {};fondo=o.get('fondo');x=leggi(f).mean(0)[camp(o.get('da',0)):camp(o['a']) if 'a' in o else None];x=bordi(x,.8 if fondo else .004,.8 if fondo else .04);x*=lin(o.get('db',-14))/np.abs(x).max()
        lato=(o.get('pan',0)+1)*np.pi/4;y=np.stack([x*np.cos(lato),x*np.sin(lato)])*2**.5+stanza(x[None],.3,7)*lin(-17);posa(M if fondo else F,y,camp(t)-(0 if fondo else int(np.argmax(np.abs(x)))))
    aria=sg.sosfilt(sg.butter(1,[60,900],'band',fs=SR,output='sos'),np.random.default_rng(1).standard_normal((2,N)));F+=aria*lin(-62)/aria.std() # aria della stanza: il silenzio digitale sembra un guasto
    def scende(quanto): # curva della musica: scende .25 s prima della voce, risale piano, nelle pause brevi resta giù
        t=np.arange(int(C['FINE']*100)+2)/100;g=np.zeros(len(t));s=[[l['i']/SR,(l['i']+len(l['m']))/SR,q] for l,q in zip(VO,quanto)];s+=[[a[1],b[0],min(a[2],b[2])] for a,b in zip(s,s[1:]) if 0<b[0]-a[1]<.75];dolce=lambda u:np.sin(np.clip(u,0,1)*np.pi/2)**2
        for a,b,q in s:g=np.maximum(g,q*dolce((t-a+.25)/.25)*(1-dolce((t-b)/.5)))
        return lin(-np.interp(np.arange(N)/SR,t,g))
    voce,medi,serve,giu=banda(V),sg.fftconvolve(M,sg.firwin(2049,[380,3300],fs=SR,pass_zero=False)[None],'same',axes=-1),C['FILM'].get('margine',9),[0.]*len(VO)
    for giro in range(6): # abbassa solo quanto serve, battuta per battuta: prima le frequenze delle parole (fino a 6 dB), poi tutto
        sotto=(M-medi*(1-scende([min(6,q) for q in giu])))*scende([max(0,q-6) for q in giu]);resto=banda(sotto+F);margini=[10*np.log10(potenza(voce[:,l['i']:],l['m'])/potenza(resto[:,l['i']:],l['m'])) for l in VO]
        if giro<5:giu=[min(16,q+max(0,serve-r)) for q,r in zip(giu,margini)]
    T=V+sotto+F;k=-14-lufs(T)
    for _ in range(6):g=lin(k)*limite(T*lin(k),-2);k+=-14-lufs(T*g)
    for nome,x in(('master',T),('voce',V),('musica',sotto),('suoni',F)):salva(f'mix/{nome}.wav',x*g)
    for l,r,q in zip(VO,margini,giu):print(f"{l['a']:6.2f} s {l['k']:4} voce sopra il resto di {r:4.1f} dB, musica abbassata di {q:4.1f}",'<-- POCO: abbassa db del brano o del suono che cade qui, o cambia passaggio' if r<serve-1 else '')
    print(f"totale {lufs(T*g):.1f} LUFS, picco vero {float(db(np.abs(sg.resample_poly(T*g,4,1,axis=-1)).max())):.1f} dB, {N/SR:.2f} s")
cmd,*A=sys.argv[1:];{'tempi':tempi,'voci':voci,'ascolta':ascolta,'mix':mix}[cmd](*A)
