"""Lee contenido/*.txt, comprueba cada palabra con diccionarios y saca datos.json (todo) y clips.json (lo que hay que grabar)."""
import re, json, gzip, glob, os, sys, collections, pickle
B='/home/claude/puente/'; NIV=['a1','a2','b1','b2','c1']; RX=r"[a-zåäöéàüA-ZÅÄÖÉÀÜ0-9]+(?:[-:][a-zåäöéàüA-ZÅÄÖÉÀÜ0-9]+)*"
def lee():
    U=[]; mal=[]
    for n in NIV:
        for f in sorted(glob.glob(f'{B}contenido/{n}_*.txt')):
            for k,l in enumerate(open(f,encoding='utf-8'),1):
                l=l.rstrip('\n')
                if not l.strip(): continue
                if l[0]=='#': u,area,t=l[1:].strip().split('|'); U.append({'niv':n,'n':int(u),'area':area,'t':t,'lec':[]})
                elif l[:2]=='- ': U[-1]['lec'].append({'t':l[2:].strip(),'p':[]})
                else:
                    c=[x.strip() for x in l.split('|')]
                    if len(c)!=6 or not all(c): mal.append(f'{os.path.basename(f)}:{k} campos {len(c)}: {l[:80]}'); continue
                    U[-1]['lec'][-1]['p'].append(c)
    for u in U:
        u['id']=f"{u['niv']}{u['n']:02d}"
        for i,z in enumerate(u['lec']): z['id']=f"{u['id']}{i+1}"
        if len(u['lec'])!=5: mal.append(f"{u['id']} tiene {len(u['lec'])} lecciones")
        for z in u['lec']:
            if len(z['p'])!=10: mal.append(f"{z['id']} «{z['t']}» tiene {len(z['p'])} palabras")
    return U,mal
def nst():
    """formas suecas: lema → [(tipo, etiquetas, forma)], y el conjunto de todas las formas"""
    f=B+'nst.pkl'
    if os.path.exists(f): return pickle.load(open(f,'rb'))
    L=collections.defaultdict(list); T=set()
    for l in gzip.open('/home/claude/fon/wslex/sv-se/nst/swe030224NST.pron-ws.utf8.gz','rt',encoding='utf8'):
        c=l.rstrip('\n').split('\t'); T.add(c[0].lower())
        if c[4] and c[1] in('NN','VB','JJ','PF','AB'): L[c[4].lower()].append((c[1],c[2],c[0],c[5]))
    for l in gzip.open('/home/claude/fon/wslex/sv-se/braxen/braxen-sv-ws.gz','rt',encoding='utf8'): T.add(l.split('\t')[0].lower())
    pickle.dump((dict(L),T),open(f,'wb')); return dict(L),T
if __name__=='__main__':
    U,mal=lee(); L,T=nst(); print('unidades',len(U),'palabras',sum(len(z['p']) for u in U for z in u['lec'])); [print(' ',m) for m in mal]
    des=collections.Counter(w for u in U for z in u['lec'] for p in z['p'] for w in re.findall(RX,(p[1]+' '+p[4]).lower()) if w not in T); print('sueco fuera del diccionario:',dict(des))
    d=collections.defaultdict(list)
    for u in U:
        for z in u['lec']:
            for p in z['p']: d['sv',p[1].lower()].append(z['id']); d['es',p[0].lower()].append(z['id'])
    print('repetidas:',{k[1]:v for k,v in d.items() if len(v)>1})
