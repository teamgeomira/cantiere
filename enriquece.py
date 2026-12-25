"""Junta el contenido con formas, huecos, lecturas, notas e iconos → web/datos/<nivel>.json e iconos.json"""
import sys, re, json, os, warnings; warnings.filterwarnings('ignore'); sys.path[:0]=['/home/claude/puente','/home/claude/fon','/home/claude/corso']
from compila import lee, B, RX; from formas import hueco, formas_sv, formas_en
import frase; frase.PREF.update({'bransch':'" b r a n x','stretcha':'"" s t r E t . x a','planet':'p l a . " n e: t','dom':'" d U m','el':'" e: l','punkt':'" p u0 N k t','augusti':'a . " g u0 . s t I','lunch':'" l u0 n rs','bagage':'b a . " g A: x','orange':'O . " r a n rs','sedan':'"" s e: . d a n','olika':'"" u: . l i: . k a','elva':'"" E l . v a','morgon':'"" m O . r O n','tid':'" t i: d','god':'" g u: d','morgon':'"" m O . r O n'})
from frase import pref; from legge import LUN, RET
VO={'A:':'aa','a':'a','a:':'aa','e:':'ee','e':'e','@':'e','E':'e','E:':'ee','{:':'ee','{':'e','i:':'ii','I':'i','u:':'uu','U':'u','o:':'oo','O':'o','}:':'üü','u0':'ü','y:':'üü','Y':'ü','2:':'öö','9:':'öö','2':'ö','9':'ö','au':'au','eu':'eu'}
CO=dict(p='p',b='b',t='t',d='d',k='k',g='g',f='f',v='v',s='s',m='m',n='n',r='r',l='l',h='j',j='y',w='v',N='N',x='X',C='X',S='X')
def leesv(t,orto=''):
    orto=orto.lower(); S=[]
    for syl in t.split('.'):
        s=syl.split(); a=2 if '"' in s or '""' in s else 1 if '%' in s else 0; f=[]
        for x in s:
            if x in('"','""','%','|'): continue
            if x=='rs': f.append('X'); continue
            if x in RET:
                prima=f[-1] if f else (S[-1][1][-1] if S and S[-1][1] else '')
                if prima in('t','d','n','l','s','X') and (len(f)>1 or S): f.append(RET[x]); continue
                if not f and S: S[-1][1].append('r'); f.append(RET[x])
                else: f+=['r',RET[x]]
            else: f.append('X' if x in('x','C','S') else x)
        S.append([a,f])
    voc=lambda s: next((i for i,x in enumerate(s) if x in VO),None)
    for k in range(len(S)-1):
        a,s=S[k]; q=S[k+1][1]; iv=voc(s)
        if iv is None or not q: continue
        att=[x for x in q[:voc(q) or 0]]
        if iv==len(s)-1 and len(att)>1 and att[0]!='X' and (s[iv] not in LUN and a or att[1] in('n','m')): s.append(q.pop(0))
        elif iv==len(s)-1 and a and s[iv] not in LUN and len(att)==1 and att[0] in CO and att[0] not in('X','N','j'):
            if a==2 or att[0]*2 in orto or (att[0]=='k' and 'ck' in orto): s.append(att[0])
    out=[]
    for k,(a,s) in enumerate(S):
        q=''; iv=voc(s)
        for i,x in enumerate(s):
            seg=s[i+1] if i+1<len(s) else ''
            if x in VO: q+=VO[x]
            elif x=='X': q+='sh'
            elif x=='g': q+='gu' if seg in VO and VO[seg][0] in 'ei' else 'g'
            elif x=='N': q+='n' if seg=='k' or (not seg and k+1<len(S) and S[k+1][1][:1]==['k']) else 'ng'
            else: q+=CO.get(x,x)
        if a==2 and iv is not None and s[iv] not in LUN and iv==len(s)-2 and k==len(S)-1 and s[-1] in CO and s[-1] not in('X','N','j'): q+=q[-1]
        out.append(f'*{q}*' if a==2 and len(S)>1 else q)
    return '-'.join(out)
def lectura_sv(c):
    W=re.findall(RX,re.sub(r'\s*\([^)]*\)','',c)); W=[w for i,w in enumerate(W) if i or w.lower() not in('en','ett','att') or len(W)==1]
    return ' '.join(leesv(pref(w),w) for w in W)
G2=None
EN={'A':'ei','I':'ai','O':'ou','Y':'oi','W':'au','ʤ':'y','ʧ':'ch','ɹ':'r','ɾ':'r','T':'r','ʃ':'sh','ʒ':'y','θ':'z','ð':'d','ŋ':'ng','ə':'a','ᵊ':'','ɐ':'a','æ':'a','ɑ':'a','ɔ':'o','ɛ':'e','ɪ':'i','ʊ':'u','ʌ':'a','ɜ':'e','h':'j','j':'i','w':'u','z':'s','ɡ':'g','ː':'','ᵻ':'i','ʔ':'t','i':'i','u':'u','Q':'ou'}
AG=dict(zip('aeiou','áéíóú'))
LEE_EN={'resume':'résamei','coordinate':'kouórdanat'}
def lectura_en(c):
    global G2
    if G2 is None:
        from misaki import en, espeak; G2=en.G2P(trf=False,british=False,fallback=espeak.EspeakFallback(british=False))
    c=re.sub(r'\s*\([^)]*\)','',c); c=re.sub(r'^to (?=[a-z])','',c); o=[]
    if c in LEE_EN: return LEE_EN[c]
    for w in c.split():
        f=(G2(w)[0] or '').strip(); sil=len(re.findall('[AIOWYəɐæɑɔɛɪʊʌɜiuᵻQ]',f)); q=''; ac=False
        for i,x in enumerate(f):
            sig=f[i+1] if i+1<len(f) else ''
            if x=='ˈ': ac=True; continue
            if x=='ˌ': continue
            if x=='ʤ' and not sig: q+='dch'; ac=ac; continue
            if x=='ŋ' and sig=='ɡ': q+='n'; continue
            if x=='ɡ': q+='gu' if sig and EN.get(sig,sig)[:1] in('i','e') or (sig in 'ˈˌ' and sig and EN.get(f[i+2:i+3],'')[:1] in('i','e')) else 'g'; continue
            y=EN.get(x,x)
            if x in 'AIOWYəɐæɑɔɛɪʊʌɜiuᵻQ':
                if ac and x in 'iu': y=x+x
                if ac and sil>1 and y: y=AG.get(y[0],y[0])+y[1:]
                ac=False
            if x=='ə' and sig=='ɹ': y='e'
            q+=y
        o.append(q)
    return ' '.join(o)
if __name__=='__main__':
    U,_=lee(); IC={}
    for l in open(B+'iconos.txt',encoding='utf-8'):
        for x in l.strip().split('|'):
            if x: a,b=x.rsplit(' ',1); IC[a]=b
    N={'sv':{},'en':{}}
    if os.path.exists(B+'notas.txt'):
        for l in open(B+'notas.txt',encoding='utf-8'):
            if '|' in l: a,b=l.strip().split('|',1); lg,w=a.split(':',1); N[lg][w]=b
    H=json.load(open(B+'historias.json')) if os.path.exists(B+'historias.json') else {}
    usados={}; malic=set(); D={}
    for u in U:
        q={'id':u['id'],'t':u['t'],'area':u['area'],'lec':[]}
        for z in u['lec']:
            P=[]
            for es,sv,en,fes,fsv,fen in z['p']:
                w=re.sub(r'\s*\([^)]*\)','',en); ic=IC.get(w) or IC.get(en) or ''
                if ic and not os.path.exists(f'{B}npm/node_modules/@phosphor-icons/core/assets/fill/{ic}-fill.svg'): malic.add(f'{w}:{ic}'); ic=''
                if ic: usados[ic]=1
                a=[formas_sv(sv) or '',lectura_sv(sv),hueco(sv,fsv,True) or 0]; b=[formas_en(en) or '',lectura_en(en),hueco(en,fen,False) or 0]
                if sv in N['sv']: a.append(N['sv'][sv])
                if en in N['en']: b.append(N['en'][en])
                P.append([es,sv,en,fes,fsv,fen,a,b,ic])
            q['lec'].append({'id':z['id'],'t':z['t'],'p':P})
        if u['id'] in H: q['h']=H[u['id']]
        D.setdefault(u['niv'],[]).append(q)
    os.makedirs(B+'web/datos',exist_ok=True); UI=dict(l.split() for l in open(B+'iconos_unidad.txt') if l.strip()); 
    for us in D.values():
        for q in us: q['ic']=UI.get(q['id'],''); usados[q['ic']]=1
    for ic in open(B+'iconos_app.txt').read().split(): usados[ic]=1
    usados.pop('',0)
    for n,us in D.items(): json.dump({'id':n,'u':us},open(f'{B}web/datos/{n}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')); print(n,len(us),'unidades',os.path.getsize(f'{B}web/datos/{n}.json')//1024,'KB')
    I={}
    for ic in sorted(usados):
        f=f'{B}npm/node_modules/@phosphor-icons/core/assets/fill/{ic}-fill.svg'
        if not os.path.exists(f): malic.add(ic); continue
        s=open(f'{B}npm/node_modules/@phosphor-icons/core/assets/fill/{ic}-fill.svg').read(); I[ic]=''.join(re.findall(r'<path d="([^"]+)"',s))
    json.dump(I,open(B+'web/datos/iconos.json','w'),separators=(',',':')); print('iconos',len(I),'no existen:',sorted(malic))
