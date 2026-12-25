"""Pronunciaciones aceptadas de cada palabra del curso (WS-SAMPA). Diccionarios Braxen y NST + compuestos hechos a mano con sus mismas partes."""
import sys, re; sys.path.insert(0,'/home/claude/fon')
from lex import carga, form, textos, palabras
MANO={
'betongbilen':'b e . "" t O N . % b i: . l @ n','huvudspannet':'"" h }: . v u0 d . % s p a . n @ t','återfyllning':'"" o: . t @ r . % f Y l . n I N','återfyllt':'"" o: . t @ r . % f Y l t',
'3d-modell':'"" t r e: . d e: . m O . % d E l','situationsplan':'s I . t u0 . a . "" x u: n s . % p l A: n','situationsplanen':'s I . t u0 . a . "" x u: n s . % p l A: . n @ n','ritningsnummer':'"" r i: t . n I N s . % n u0 . m @ r',
'norrpil':'"" n O r . % p i: l','teckenförklaring':'"" t E . k @ n . f 9 r . % k l A: . r I N','projektmappen':'p r O . "" x E k t . % m a . p @ n','hydraulhammare':'h Y . "" d r au l . % h a . m a . r @','bergtäkt':'"" b { r j . % t E k t',
'vattennivå':'"" v a . t @ n . n I . % v o:','länshållning':'"" l E n s . % h O l . n I N','dagvattenröret':'"" d A: g . v a . t @ n . % r 9: . r @ t','vattenröret':'"" v a . t @ n . % r 9: . r @ t','dricksvattenröret':'"" d r I k s . v a . t @ n . % r 9: . r @ t',
'ledningsbädd':'"" l e: d . n I N s . % b E d','kringfyllning':'"" k r I N . % f Y l . n I N','varningsband':'"" v A: . rn I N s . % b a n d','varningsbandet':'"" v A: . rn I N s . % b a n . d @ t','schaktsläde':'"" x a k t . % s l E: . d @',
'provtryckningen':'"" p r u: v . % t r Y k . n I . N @ n','mittremsa':'"" m I t . % r E m . s a','förstärkningslager':'f 9 . "" rs rt { r k . n I N s . % l A: . g @ r','förstärkningslagret':'f 9 . "" rs rt { r k . n I N s . % l A: . g r @ t','bindlager':'"" b I n d . % l A: . g @ r',
'hundrasextio':'h u0 n d . r a . "" s E k s . % t I','omledning':'"" O m . % l e: d . n I N','omledningen':'"" O m . % l e: d . n I . N @ n','formstag':'"" f O r m . % s t A: g','täckskikt':'"" t E k . % x I k t','täckskiktet':'"" t E k . % x I k . t @ t',
'betongslang':'b e . "" t O N . % s l a N','kubprov':'"" k }: b . % p r u: v','gjutsår':'"" j }: t . % s o: r','totalstation':'t O . "" t A: l . s t a . % x u: n','totalstationen':'t O . "" t A: l . s t a . % x u: . n @ n',
'avvägningsstång':'"" A: v . v E: g . n I N s . % s t O N','punktmoln':'"" p u0 N k t . % m o: l n','väglinje':'"" v E: g . % l I n . j @','tvärsektion':'"" t v {: . rs E k . % x u: n','tvärsektioner':'"" t v {: . rs E k . % x u: . n @ r',
'à-pris':'"" A: . % p r i: s','à-priset':'"" A: . % p r i: . s @ t','mängdförteckning':'"" m E N d . f 9 . % rt E k . n I N','äta-arbetet':'"" E: . t a . a r . % b e: . t @ t','fyrtiofemtusen':'f 9 . rt I . f E m . "" t }: . s @ n',
'förfallodatumet':'f 9 r . "" f a . l U . d A: . % t u0 . m @ t','mötesrum':'"" m 2: . t @ s . % r u0 m','ledningsgrav':'"" l e: d . n I N s . % g r A: v','varselväst':'"" v a . rs @ l . % v E s t','återsamlingsplats':'"" o: . t @ . rs a m . l I N s . % p l a t s',
'återsamlingsplatsen':'"" o: . t @ . rs a m . l I N s . % p l a . t s @ n','nödnummer':'"" n 2: d . % n u0 . m @ r','cv':'s e: . "" v e:','fasadritning':'"" f a . s A: d . % r i: t . n I N','fasadritningen':'"" f a . s A: d . % r i: t . n I . N @ n','mängdförteckningen':'"" m E N d . f 9 . % rt E k . n I . N @ n','böjmoment':'"" b 9 j . m U . % m E n t','böjmomentet':'"" b 9 j . m U . % m E n . t @ t','förspänning':'"" f 9: . % rs p E . n I N','förspänningen':'"" f 9: . % rs p E . n I . N @ n','rensbrunn':'"" r E n s . % b r u0 n','rörböj':'"" r 9: r . % b 9 j','inmätning':'"" I n . % m E: t . n I N','inmätningen':'"" I n . % m E: t . n I . N @ n','inläckage':'"" I n . l E . % k A: x','inläckaget':'"" I n . l E . % k A: . x @ t','byggbod':'"" b Y g . % b u: d','byggboden':'"" b Y g . % b u: . d @ n','e-signatur':'"" e: . s I g . n a . % t }: r'}
MAS={'och':['O','O k'],'är':['{: r','E: r','E r'],'de':['d O m'],'det':['d e:','d e: t','d @'],'jag':['j A:','j A: g','j a'],'säger':['"" s E j . @ r'],'på':['p o:','p O'],'fyrtio':['"" f 9 . rt I','"" f 9 rt . I . U'],'mig':['m E j'],'dig':['d E j'],'sig':['s E j'],'ska':['s k a','s k A:'],'har':['h A: r','h a r'],'kan':['k a n'],'en':['E n'],'ett':['E t'],'att':['a t'],'till':['t I l'],
 'femtio':['"" f E m . t I','"" f E m . t I . U'],'sextio':['"" s E k s . t I','"" s E k s . t I . U'],'nittio':['"" n I . t I','"" n I . t I . U'],'trettio':['"" t r E . t I','"" t r E . t I . U'],'åttio':['"" O . t I','"" O . t I . U'],'sjuttio':['"" x u0 . t I'],'någon':['"" n o: . g O n','n O n'],'något':['"" n o: . g O t','n O t'],'några':['"" n o: . g r a','"" n o: . r a','n O . r a'],'mycket':['"" m Y . k @','"" m Y . k @ t']}
L=carga()
def limpia(t): return ' '.join(x for x in t.split() if x not in('"','""','%'))
def compuesto(w):
    """palabra que no está en los diccionarios: la parte en dos que sí están y las junta con acento de compuesto"""
    m=[]
    for k in range(3,len(w)-2):
        a,b=w[:k],w[k:]; A=[t for f,_,t,o in L.get(a,[]) if t and o.islower()] or [t for f,_,t,o in L.get(a,[]) if t]; s=''
        if not A and a.endswith('s'): A=[t for f,_,t,o in L.get(a[:-1],[]) if t]; s=' s'
        B=[t for f,m_,t,o in L.get(b,[]) if t and 'NN' in m_] or [t for f,_,t,o in L.get(b,[]) if t]
        if A and B and len(b)>=3:
            x=A[0].replace('"" ','').replace('" ','').replace('% ',''); y=B[0].replace('""','%').replace('"','%'); y=y if '%' in y else '% '+y
            m.append((min(len(a),len(b)),'"" '+x+s+' . '+y))
    return [max(m)[1]] if m else []
sys.path.insert(0,'/home/claude/puente')
from fijas import FIJA
_I={'i:':'iː','I':'ɪ','e:':'eː','e':'ɛ','E':'ɛ','E:':'ɛː','{':'æ','{:':'æː','9':'œ','9:':'œː','2':'œ','2:':'øː','y:':'yː','Y':'ʏ','}:':'ʉː','u0':'ɵ','u:':'uː','U':'ʊ','o:':'oː','O':'ɔ','A:':'ɑː','a':'a'}
def _fija(w,r):
    if w not in FIJA: return r
    ok=[t for t in r if next((_I[x] for x in t.split() if x in _I),'') in FIJA[w].split()]; return ok or r
def canon(w): return _fija(w.lower(),_canon(w))
def _canon(w):
    w=w.lower(); r=[]
    if w in MANO: r.append(MANO[w])
    r+=MAS.get(w,[]); r+=[t for f,m,t,o in L.get(w,[]) if t and 'rarnrs' not in t]
    if w=='orange': r+=['O . " r a n x','U . " r a N x','O . " r a n rs']
    if w=='kanske': r=[x for x in r if 'rn' not in x]+['"" k a n . x @','"" k a n . rs @']
    if w=='de': r=[x for x in r if 'O m' in x]
    if w=='du': r=[x for x in r if 'y:' not in x]
    if w=='gas': r=['" g A: s']
    if w=='hal': r=['" h A: l']
    if w in('kör','köra'): r=[x for x in r if 'C' in x.split()]
    if not r and len(w)>6: r=compuesto(w)
    return list(dict.fromkeys(r))
if __name__=='__main__':
    sin=[w for w in form if not canon(w)]; print('sin pronunciación:',sin); print(sum(len(canon(w)) for w in form),len(form))
    for w in ('gillar','register','registrera','arkitekt','biljett','människor','kilo','budget','bestäm','entreprenör','säger','gick','skär','deadline','headset','mejl','container','team','offert','rondell','trottoar','makadam','drönare','skanning'): print(w,canon(w))
