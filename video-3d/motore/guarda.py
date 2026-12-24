# guarda.py: tabella (controlla i tempi) | foglio OUT CARTELLA tutto:15 [colonne] [larghezza] | stacchi CARTELLA OUT | confronta CARTELLA_A CARTELLA_B | monta NOME [CARTELLA] | misura FILE OUT
import sys,os,re,json,subprocess as sp,numpy as np
from PIL import Image,ImageDraw,ImageFont
C=json.loads(sp.run(['node','--input-type=module','-e',"import * as c from './cues.js';console.log(JSON.stringify({...c}))"],capture_output=True,text=True,check=True).stdout)
F,SHOTS,VO=C['FILM'],C['SHOTS'],C['VO'];FPS,W,H=F['fps'],F['w'],F['h'];TOT=round(SHOTS[-1]['b']*FPS);LARGO=W>=H
def file(cartella,n):return next((f for e in('png','jpg') if os.path.exists(f:=f'{cartella}/{n:05d}.{e}')),None)
def numeri(s): # "tutto:15", "nome:3" (un'inquadratura) o "0-90,120" diventa un elenco di fotogrammi
    out=[];nomi={'tutto':(0,TOT)}|{q['f']:(round(q['a']*FPS),round(q['b']*FPS)-1) for q in SHOTS}
    for r in s.split(','):
        r,_,passo=r.partition(':');a,_,b=r.partition('-');a,b=nomi.get(r) or(int(a),int(b or a));out+=range(a,min(b,TOT-1)+1,int(passo or 1))
    return out
def foglio(out,cartella,ns,colonne=5,l=None): # fotogrammi affiancati, ognuno con il suo secondo
    l=l or(420 if LARGO else 260);a=l*H//W;S=Image.new('RGB',(colonne*(l+6)+6,-(-len(ns)//colonne)*(a+28)+6),(68,68,68));penna=ImageDraw.Draw(S)
    for i,n in enumerate(ns):
        x,y=6+i%colonne*(l+6),6+i//colonne*(a+28);penna.text((x+3,y+1),f'{n/FPS:.2f} s ({n})',font=ImageFont.load_default(17),fill='white')
        if f:=file(cartella,n):S.paste(Image.open(f).convert('RGB').resize((l,a)),(x,y+22))
    vuoti=sum(not file(cartella,n) for n in ns);S.save(out,quality=88);print(out,f'({vuoti} fotogrammi su {len(ns)} non sono in {cartella})' if vuoti else '')
def ffmpeg(*a):return sp.run(['ffmpeg','-hide_banner',*a],capture_output=True,text=True).stderr
def tabella(): # il film in ordine di tempo, con quello che non torna
    parole=sum(len(l['w']) for l in VO);nome=lambda f:os.path.splitext(os.path.basename(f))[0]
    eventi=[(s['a'],f"--- {s['f']} ({s['b']-s['a']:.1f} s)") for s in SHOTS]+[(l['a'],f"    {l['chi']}: {' '.join(p for p,_ in l['w'])} (fino a {l['b']:.1f})") for l in VO]
    eventi+=[(m[0],f"    musica {nome(m[1])} (fino a {min(m[0]+m[3]-m[2],TOT/FPS):.1f})") for m in C['MUSICA']]+[(x[0],f"    suono {nome(x[1])}") for x in C['SUONI']]
    for t,riga in sorted(eventi,key=lambda e:e[0]):print(f'{t:6.2f} {riga}')
    if VO:print(f"{parole} parole in {TOT/FPS:.1f} s: {parole*FPS/TOT:.2f} al secondo (bene da 1 a 1,6)")
    gruppi=[] # quello che nessuno dice va letto: 1 s più 0,3 s a parola. Le scritte che si vedono insieme contano insieme
    for q in sorted(C['TESTI'],key=lambda q:q['a']):
        if gruppi and q['a']<gruppi[-1][1]-.1:gruppi[-1][1]=max(gruppi[-1][1],q['b']);gruppi[-1][2]+=q['righe']
        else:gruppi.append([q['a'],q['b'],[*q['righe']]])
    nude=lambda s:re.sub(r'\W+',' ',s.lower()).split()
    for a,b,righe in gruppi:
        testo=' '.join(righe);n=len(testo.split());b=min(b,TOT/FPS);detta=set(nude(testo))<=set(nude(' '.join(p for l in VO if l['a']<b and l['b']>a for p,_ in l['w']))) # se la voce la legge, basta la voce
        print(f"  scritta {a:.2f}-{b:.2f}: {' / '.join(righe)}",'(la dice la voce)' if detta else '' if b-a>.95+.3*n else f'<-- {b-a:.1f} s, ne servono {1+.3*n:.1f}')
    for l,dopo in zip(VO,VO[1:]+[None]):
        if not l.get('muta') and not l.get('unita') and l['b']-l['w'][-1][1]<.8 and not(dopo and dopo.get('unita')):print(f"  {l['k']}: l'ultima parola si legge solo {l['b']-l['w'][-1][1]:.1f} s")
        if dopo and l['a']+l['len']-.3*l['voce']>dopo['a']:print(f"  {l['k']} e {dopo['k']}: due voci insieme")
        if l['a']+l['len']>C['FINE']:print(f"  {l['k']}: la voce continua dopo la fine del film")
    for s in SHOTS:
        if s['b']-s['a']<1.29:print(f"  {s['f']}: dura solo {s['b']-s['a']:.1f} s")
def stacchi(cartella,out): # 5 fotogrammi prima e 7 dopo ogni stacco
    os.makedirs(out,exist_ok=True)
    for s in SHOTS[1:]:foglio(f"{out}/{s['a']:05.1f}_{s['f']}.jpg",cartella,[round(s['a']*FPS)+i for i in range(-5,7)],4,480 if LARGO else 270)
def confronta(a,b): # stessi fotogrammi in due cartelle: differenza massima e media, da 0 a 255
    comuni=[n for n in range(TOT) if file(a,n) and file(b,n)]
    for n in comuni:d=np.abs(np.asarray(Image.open(file(a,n)).convert('RGB'),int)-np.asarray(Image.open(file(b,n)).convert('RGB'),int));print(n,'massima',d.max(),'media',round(float(d.mean()),3))
    if not comuni:print('nessun fotogramma in comune: servono due cartelle di fotogrammi')
def monta(nome,cartella='fr'): # consegna/NOME.mp4, leggero, e consegna/NOME-master.mp4. Da una cartella di bozze esce solo un'anteprima piccola
    tipo=(file(cartella,0) or '.png')[-3:];mancano=[n for n in range(TOT) if not os.path.exists(f'{cartella}/{n:05d}.{tipo}')]
    if mancano:sys.exit(f'mancano {len(mancano)} fotogrammi, il primo è {mancano[0]}')
    os.makedirs('consegna',exist_ok=True);suono=os.path.exists('mix/master.wav')
    comune=['-c:v','libx264','-preset','slow','-aq-mode','3','-g',str(2*FPS),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart','-t',str(TOT/FPS)]
    if tipo=='jpg':
        f=f'consegna/{nome}-anteprima.mp4';return print(ffmpeg('-v','error','-y','-framerate',str(FPS),'-i',f'{cartella}/%05d.jpg',*(['-i','mix/master.wav'] if suono else []),'-vf',f'scale={W//2}:-2','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart','-t',str(TOT/FPS),f) or f,'' if suono else '(senza suono: manca mix/master.wav)')
    def uscita(video,qualita,audio,f):return['-map',video,*(['-map','1:a','-c:a','aac','-b:a',audio,'-ar','48000'] if suono else []),*qualita,*comune,f]
    print(ffmpeg('-v','error','-y','-framerate',str(FPS),'-i',f'{cartella}/%05d.{tipo}',*(['-i','mix/master.wav'] if suono else []),'-filter_complex','[0:v]scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+lanczos,format=yuv420p,split[a][b]',
        *uscita('[a]',['-crf','16'],'256k',f'consegna/{nome}-master.mp4'),*uscita('[b]',['-crf','21','-maxrate','9M','-bufsize','18M'],'192k',f'consegna/{nome}.mp4')) or f'consegna/{nome}.mp4 e {nome}-master.mp4','' if suono else '(senza suono: manca mix/master.wav)')
def misura(f,out): # numeri e fogli presi dal file finito, non dai fotogrammi
    if not os.path.exists(f):sys.exit('manca '+f)
    os.makedirs(out,exist_ok=True);l=480 if LARGO else 300
    print(sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,avg_frame_rate,nb_frames:format=duration,size','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip())
    video=ffmpeg('-i',f,'-an','-vf',"scale=640:-2,freezedetect=n=0.0015:d=1,select='gt(scene,0.08)',showinfo",'-f','null','-').splitlines();audio=ffmpeg('-i',f,'-vn','-af','ebur128=peak=true,silencedetect=n=-45dB:d=0.35','-f','null','-').splitlines()
    print('stacchi visti:',*[r.split('pts_time:')[1].split()[0] for r in video if 'pts_time:' in r]);print('stacchi scritti:',*[s['a'] for s in SHOTS[1:]])
    print('fermo o muto:',*[r.split('] ')[-1].strip() for r in video+audio if 'freeze_' in r or 'silence_' in r],sep='\n  ');print(*[r.strip() for r in audio[-14:] if any(k in r for k in('I:','LRA:','Peak:'))],sep='\n')
    for k in range(-(-TOT//(20*FPS))):righe=-(-min(20*FPS,TOT-k*20*FPS)//(5*FPS));ffmpeg('-y','-ss',str(k*20),'-t','20','-i',f,'-vf',f'fps=1,scale={l}:-2,format=rgb24,tile=5x{righe}:padding=4','-frames:v','1','-q:v','3',f'{out}/telefono{k}.jpg')
    ffmpeg('-y','-t','3','-i',f,'-vf',f'fps=2,scale={l}:-2,format=rgb24,tile=6x1:padding=4','-frames:v','1','-q:v','3',f'{out}/primi3s.jpg')
cmd,*A=sys.argv[1:]
if cmd=='foglio':foglio(A[0],A[1],numeri(A[2]),*map(int,A[3:]))
else:{'tabella':tabella,'stacchi':stacchi,'confronta':confronta,'monta':monta,'misura':misura}[cmd](*A)
