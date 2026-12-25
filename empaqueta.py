"""Junta todo en dist/: página, datos, audio (un mp3 por lección e idioma, con índice de posiciones) y la lista para usar sin conexión.
Uso: v312/python empaqueta.py [niveles…]   (por defecto, los niveles que tengan datos)"""
import sys, os, json, re, hashlib, shutil, glob, numpy as np, soundfile as sf, lameenc
from scipy.signal import resample_poly
from math import gcd
from concurrent.futures import ProcessPoolExecutor
B='/home/claude/puente'; W=f'{B}/web'; D=f'{B}/dist'; T=f'{B}/tomas'; M=f'{B}/mp3'; SR=24000; KB=40
def prepara(f):
    y,sr=sf.read(f,dtype='float32'); y=y if y.ndim==1 else y.mean(1)
    if sr!=SR: g=gcd(sr,SR); y=resample_poly(y,SR//g,sr//g).astype('float32')
    n=480; m=len(y)//n; e=np.sqrt((y[:m*n].reshape(m,n)**2).mean(1)+1e-10); a=np.where(e>e.max()*10**(-42/20))[0]; i=max(0,a[0]*n-int(.045*SR)); j=min(len(y),(a[-1]+1)*n+int(.13*SR)); y=y[i:j].copy()
    act=e[e>e.max()*10**(-30/20)]; r=float(np.sqrt((act**2).mean())); y*=min(10**(-19/20)/r,.9/float(np.abs(y).max()))
    k=int(.008*SR); y[:k]*=np.linspace(0,1,k); k=int(.03*SR); y[-k:]*=np.linspace(1,0,k); return y
def mp3(y):
    c=lameenc.Encoder(); c.set_bit_rate(KB); c.set_in_sample_rate(SR); c.set_out_sample_rate(SR); c.set_channels(1); c.set_quality(2); c.silence(); b=bytes(c.encode((np.clip(y,-1,1)*32767).astype('<i2').tobytes())); return b+bytes(c.flush())
def uno(a):
    f,s=a
    if os.path.exists(s) and os.path.getmtime(s)>os.path.getmtime(f): return
    b=mp3(prepara(f)); open(s+'.tmp','wb').write(b); os.replace(s+'.tmp',s)
def main(niv):
    ndat={n:json.load(open(f'{W}/datos/{n}.json')) for n in niv}; packs={'sv':{},'en':{},'es':{}}
    for n,d in ndat.items():
        for u in d['u']:
            for z in u['lec']:
                for l in ('sv','en'): packs[l][z['id']]=[f"{z['id']}{k}{t}" for k in range(len(z['p'])) for t in 'wf']
                packs['es'][z['id']]=[f"{z['id']}{k}w" for k in range(len(z['p']))]
            if u.get('h'):
                for l in ('sv','en'): packs[l][u['id']+'h']=[f"{u['id']}h{i:02d}" for i in range(len(u['h']['l']))]
    def lee(n,o):
        try: return json.load(open(f'{W}/datos/{n}.json'))
        except FileNotFoundError: return o
    G=[g for g in lee('gramatica',[]) if g['n'] in niv]
    for g in G:
        e=[x for x in g['c'] if x[0]=='e']
        if e: packs[g['l']][g['id']+'e']=[f"{g['id']}e{i}" for i in range(len(e))]
    for l,x in lee('pares',{}).items(): packs[l]['par']=[f'par{i}' for i in range(2*len(x))]
    for l,x in lee('cifras',{}).items():
        for k,v in x.items(): packs[l]['c'+k]=[f'c{k}{i}' for i in range(len(v))]
    tar=[]
    for l,x in packs.items():
        os.makedirs(f'{M}/{l}',exist_ok=True)
        for ids in x.values(): tar+=[(f'{T}/{l}/{i}.wav',f'{M}/{l}/{i}.mp3') for i in ids if os.path.exists(f'{T}/{l}/{i}.wav')]
    with ProcessPoolExecutor(2) as ex: list(ex.map(uno,tar,chunksize=40))
    os.makedirs(D,exist_ok=True); ya=set()
    ind={'niveles':list(niv),'audio':{'sv':{},'en':{},'es':{}}}; faltan={}
    for l,x in packs.items():
        os.makedirs(f'{D}/audio/{l}',exist_ok=True)
        for k,ids in x.items():
            o=[0]; b=b''
            for i in ids:
                f=f'{M}/{l}/{i}.mp3'
                if os.path.exists(f): b+=open(f,'rb').read()
                else: faltan[l]=faltan.get(l,0)+1
                o.append(len(b))
            if not b: continue
            h=hashlib.sha1(b).hexdigest()[:8]; f=f'{D}/audio/{l}/{k}.mp3'; ya.add(f)
            if not os.path.exists(f) or open(f,'rb').read()!=b: open(f,'wb').write(b)
            ind['audio'][l][k]={'h':h,'o':o}
    for f in glob.glob(f'{D}/audio/*/*.mp3'):
        if f not in ya: os.remove(f)
    open(f'{D}/audio/silencio.mp3','wb').write(mp3(np.zeros(int(SR*.45),'float32')))
    for d in ('js','datos','fuentes','iconos'): shutil.rmtree(f'{D}/{d}',ignore_errors=True); shutil.copytree(f'{W}/{d}',f'{D}/{d}')
    for f in glob.glob(f'{D}/datos/??.json'):
        if os.path.basename(f)[:2] not in niv: os.remove(f)
    json.dump(G,open(f'{D}/datos/gramatica.json','w'),ensure_ascii=False,separators=(',',':'))
    for f in ('index.html','estilo.css','app.webmanifest'): shutil.copy(f'{W}/{f}',D)
    json.dump(ind,open(f'{D}/datos/indice.json','w'),separators=(',',':')); open(f'{D}/.nojekyll','w').close(); open(f'{D}/robots.txt','w').write('User-agent: *\nDisallow: /\n')
    L=['./','estilo.css','app.webmanifest','audio/silencio.mp3']+sorted(os.path.relpath(f,D) for d in ('js','datos','fuentes','iconos') for f in glob.glob(f'{D}/{d}/*'))
    v=hashlib.sha1(b''.join(open(f"{D}/{'index.html' if f=='./' else f}",'rb').read() for f in L)).hexdigest()[:10]
    s=open(f'{W}/sw.js').read().replace('__VERSION__',v).replace('__LISTA__',json.dumps(L)); open(f'{D}/sw.js','w').write(s)
    tot=sum(os.path.getsize(os.path.join(a,f)) for a,_,q in os.walk(D) if '.git' not in a for f in q); print('versión',v,'| niveles',niv,'| paquetes',{l:len(x) for l,x in ind['audio'].items()},'| faltan',faltan,'| MB',round(tot/1e6,1))
if __name__=='__main__': main(sys.argv[1:] or [n for n in ('a1','a2','b1','b2','c1') if os.path.exists(f'{W}/datos/{n}.json')])
