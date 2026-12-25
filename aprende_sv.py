"""Qué forma de escribir cada palabra le sale mejor a la voz: cuenta aciertos por palabra y forma en todas las tomas medidas → formas_voz.json"""
import json,re,os,sys,glob,collections
F='/home/claude/fon/'; P='/home/claude/puente/'; sys.path.insert(0,F); os.chdir(F); import elige as G; os.chdir(P)
R=collections.defaultdict(lambda: collections.defaultdict(lambda:[0,0,0.0]))
tok=lambda t: re.findall(r"[a-zåäöéüA-ZÅÄÖÉÜ\-]+",t.lower())
C=json.load(open(P+'clips.json'))['sv']; sys.path.insert(0,P)
from res import escribe
def mete(q,D,x,W,A):
    s,d,am=G.valora(W,A); mal={w.lower() for w,*_ in d}|{w.lower() for w,_ in am}; a,b=tok(D),tok(x)
    if len(a)!=len(b): return
    for w,z in zip(a,b): r=R[w][z]; r[0]+=1; r[1]+=w not in mal
for n in [os.path.basename(f)[3:-5] for f in glob.glob(F+'pt_p*.json')]:
    if not re.match(r'p[ur]\d+$',n): continue
    PT=json.load(open(f'{F}pt_{n}.json')); A=json.load(open(f'{F}ac_{n}.json')); T={t[0]:t for t in json.load(open(f'{F}l_{n}.json'))}
    Q={q[0]:q for q in json.load(open(f'{F}q_{n}.json'))} if os.path.exists(f'{F}q_{n}.json') else {}
    for q,W in PT.items():
        if q in Q: x=Q[q][1]
        elif q in T: x=escribe(re.sub(r'\s*\([^)]*\)','',T[q][2]),0)
        else: continue
        mete(q,re.sub(r'\s*\([^)]*\)','',T[q][2]),x,W,A.get(q))
O={}
for w,V in R.items():
    if len(V)<2: continue
    L=sorted(((k[1]/k[0],k[0],z) for z,k in V.items()),reverse=True); O[w]=L
json.dump({w:{z:k for z,k in V.items()} for w,V in R.items()},open(P+'formas_voz.json','w'),ensure_ascii=False)
if __name__=='__main__':
    X=[(w,L) for w,L in O.items() if any(z!=w for _,_,z in L)]; print(len(X))
    for w,L in sorted(X,key=lambda x:-max(l[1] for l in x[1]))[:140]: print(w,' '.join(f'{z}:{a:.0%}/{n}' for a,n,z in sorted(L,key=lambda l:-l[1])[:5]))
