"""clips.json: {idioma: {id: [texto que se muestra, texto que se dice, voz, velocidad]}}"""
import json, os, re, sys; sys.path.insert(0,'/home/claude/puente'); from compila import lee, B
VEL={'a1':.88,'a2':.92,'b1':.96,'b2':1.0,'c1':1.02}
V={'sv':{'w':['4','8'],'f':[['9','5','8','7','5'],['4','0','4','0','4']]},'en':{'w':['af_heart','am_michael'],'f':[['am_michael','am_fenrir','am_puck','am_michael','am_fenrir'],['af_bella','af_heart','af_sarah','af_bella','af_heart']]}}
CIFRA={'sv':{'112':'ett ett två'},'en':{'112':'one one two'}}
FON={'live':'[live](/lˈɪv/)','resume':'[résumé](/ɹˈɛzəmˌA/)','Send me your resume.':'Send me your [résumé](/ɹˈɛzəmˌA/).','coordinate':'[coordinate](/kOˈɔɹdᵊnət/)','I read crime novels at the beach.':'I [read](/ɹˈid/) crime novels at the beach.','I read her a fairy tale every night.':'I [read](/ɹˈid/) her a fairy tale every night.'}
NUMSV=re.compile(r'\b(?:[a-zåäö]*(?:hundra|tusen|tio|tjugo)[a-zåäö]+)\b')
def parte_num(t):
    """nittionio → nittio nio: la voz dice mejor los números largos por partes"""
    def f(m):
        w=m[0]; w=re.sub(r'(tusen|hundra)(?=[a-zåäö])',r'\1 ',w); w=re.sub(r'(?<=[a-zåäö])(tusen|hundra)',r' \1',w); w=re.sub(r'\b(tjugo|trettio|fyrtio|femtio|sextio|sjuttio|åttio|nittio)(?=[a-zåäö])(?!nde)',r'\1 ',w); return re.sub(' +',' ',w)
    return NUMSV.sub(f,t)
NOM={'Elena':'əlˈAnə','Elin':'ˈAlɪn','Johan':'jˈOhən','Karin':'kˈɑɹɪn','Kiruna':'kˈɪɹunə','Maja':'mˈIə','Malmö':'mˈælmO','Skåne':'skˈOnə','Solna':'sˈOlnə'}
RXN=re.compile(r"\b("+'|'.join(NOM)+r")('s)?(?![\w'])")
def dicho(t,l='sv'):
    if l=='en' and t in FON: return FON[t]
    t=re.sub(r'\s*\([^)]*\)','',t).strip()
    for a,b in CIFRA[l].items(): t=t.replace(a,b)
    if l=='en' and '[' not in t: t=RXN.sub(lambda m:f"[{m[0]}](/{NOM[m[1]]}{'z' if m[2] else ''}/)",t)
    return t
def clips():
    U,_=lee(); C={'sv':{},'en':{}}
    for iu,u in enumerate(U):
        for il,z in enumerate(u['lec']):
            g=(iu+il)%2
            for i,p in enumerate(z['p']):
                for l,w,f in (('sv',p[1],p[4]),('en',p[2],p[5])):
                    C[l][f"{z['id']}{i}w"]=[w,dicho(w,l),V[l]['w'][g],min(.9,VEL[u['niv']])]; C[l][f"{z['id']}{i}f"]=[f,dicho(f,l),V[l]['f'][g][(i+il)%5],VEL[u['niv']]]
    try: H=json.load(open(B+'historias.json'))
    except FileNotFoundError: H={}
    for uid,h in H.items():
        for i,(q,es,sv,en) in enumerate(h['l']):
            for l,t in (('sv',sv),('en',en)): C[l][f'{uid}h{i:02d}']=[t,dicho(t,l),h['voz'][l][q],VEL[uid[:2]]]
    # ejemplos de gramática, parejas, números y español para el modo manos libres
    def lee_(n,o):
        try: return json.load(open(B+'web/datos/'+n+'.json'))
        except FileNotFoundError: return o
    for k,g in enumerate(lee_('gramatica',[])):
        for i,x in enumerate(y[1] for y in g['c'] if y[0]=='e'): C[g['l']][f"{g['id']}e{i}"]=[x[0],dicho(x[0],g['l']),(['0','9','4','8'] if g['l']=='sv' else ['af_sarah','am_michael','af_heart','am_fenrir'])[(k+i)%4],VEL[g['n']]]
    for l,x in lee_('pares',{}).items():
        for i,(a,b,*_) in enumerate(x):
            for j,w in enumerate((a[0],b[0])): C[l][f'par{2*i+j}']=[w,dicho(w,l),V[l]['w'][i%2],.85]
    for l,x in lee_('cifras',{}).items():
        for k,v in x.items():
            for i,(_,d) in enumerate(v): C[l][f'c{k}{i}']=[d,parte_num(d) if l=='sv' else d,(['4','9','0','8'] if l=='sv' else ['af_heart','am_michael','af_bella','am_puck'])[i%4],.95]
    C['es']={}
    for u in U:
        for z in u['lec']:
            for i,p in enumerate(z['p']): t=re.sub(r'\s*\([^)]*\)','',p[0]).replace('/',' o ').strip(); C['es'][f"{z['id']}{i}w"]=[p[0],t,'0',1.0]
    return C
if __name__=='__main__':
    C=clips(); json.dump(C,open(B+'clips_todo.json','w'),ensure_ascii=False); n=set(sys.argv[1:] or ['a1','a2'])  # niveles que se graban ya; clips_todo.json tiene todos, para el diccionario
    q={l:{k:v for k,v in c.items() if not re.match(r'[abc][12]\d\d',k) or k[:2] in n} for l,c in C.items()}; json.dump(q,open(B+'clips.tmp','w'),ensure_ascii=False); os.replace(B+'clips.tmp',B+'clips.json'); print('todo',{l:len(c) for l,c in C.items()},'| a grabar',{l:len(c) for l,c in q.items()})
