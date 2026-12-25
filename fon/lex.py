"""Léxico fonético: Braxen y NST. lee() → {palabra: [(fuente, morfología, transcripción WS-SAMPA)…]} para las palabras del curso."""
import gzip, json, re, collections, pickle, os
B='/home/claude/corso/'
clips=json.load(open(B+'clips_sv.json'))
def palabras(t): return re.findall(r"[a-zåäöéàA-ZÅÄÖÉÀ0-9]+(?:-[a-zåäöéàA-ZÅÄÖÉÀ0-9]+)*", t)
textos=[(z,k,t) for z,d in clips.items() for k,(t,v) in d.items()]
PU='/home/claude/puente/clips_todo.json'
if os.path.exists(PU): textos+=[('p',k,x[1]) for k,x in json.load(open(PU))['sv'].items()]
W=collections.Counter(p for _,_,t in textos for p in palabras(t))
form=collections.Counter(p.lower() for _,_,t in textos for p in palabras(t))
def carga():
    import hashlib
    f='/home/claude/fon/lex_'+hashlib.md5(' '.join(sorted(form)).encode()).hexdigest()[:10]+'.pkl'
    if os.path.exists(f): return pickle.load(open(f,'rb'))
    partes={x for w in form if len(w)>7 for k in range(3,len(w)-2) for x in (w[:k],w[k:],w[:k]+'s')}
    L=collections.defaultdict(list)
    for fuente,p in (('braxen','wslex/sv-se/braxen/braxen-sv-ws.gz'),('nst','wslex/sv-se/nst/swe030224NST.pron-ws.utf8.gz')):
        for l in gzip.open('/home/claude/fon/'+p,'rt',encoding='utf8'):
            c=l.rstrip('\n').split('\t'); w=c[0].lower()
            if w in form or w in partes:
                tr=c[8] if fuente=='braxen' and len(c)>8 and c[8] else next((x for x in c[7:14] if '"' in x),'')
                L[w].append((fuente,c[1],tr,c[0]))
    pickle.dump(dict(L),open(f,'wb')); return dict(L)
if __name__=='__main__':
    print('formas',len(form),'textos',len(textos)); L=carga(); falta=[w for w in form if w not in L]; print('sin entrada',len(falta),falta)
    for w in ('grävmaskin','var','de','dem','och','säger','tjugo'): print(w,L.get(w))
