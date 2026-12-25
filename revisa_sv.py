"""Comprueba y mejora el audio sueco. Estado en sv_estado.json: {id:[nota,defectos,acentos,pausa,duración,voz,archivo]}
 nota <nombre>          puntúa las tomas medidas (pt_<nombre>.json, lista l_<nombre>.json) y se queda con la mejor de cada clip
 plan <nombre> <tomas>  prepara tomas nuevas de los clips con defectos → /home/claude/fon/l_<nombre>.json y cola
 gen <nombre> <p> <n>   las graba"""
import sys, os, json, re, shutil, random, time
F='/home/claude/fon/'; P='/home/claude/puente/'; E=P+'sv_estado.json'
sys.path[:0]=[F,'/home/claude/voz','/home/claude/voz/sv']
def carga(): return json.load(open(E)) if os.path.exists(E) else {}
def base(q): return q.split('~')[0]
def nota(n):
    os.chdir(F); import elige as G, numpy as np; os.chdir(P)
    S=carga(); PT=json.load(open(f'{F}pt_{n}.json')); A=json.load(open(f'{F}ac_{n}.json')); T={t[0]:t for t in json.load(open(f'{F}l_{n}.json'))}; K={}
    for q,W in PT.items():
        t=T[q]; s,d,am=G.valora(W,A.get(q)); pz,du=G.pausa(t[1],t[2]); K.setdefault(base(q),[]).append([round(s-1.2*pz,3),d,am,round(pz,2),round(du,2),t[3],t[1]])
    gan=0
    for i,L in K.items():
        v=S.get(i); md=float(np.median([x[4] for x in L]+([v[4]] if v else [])))
        for x in L: x[0]=round(x[0]-1.5*max(0,x[4]/md-1.3)-1.5*max(0,.75-x[4]/md),3)
        b=max(L,key=lambda x:x[0])
        if v is None or b[0]>v[0]+.03:
            gan+=v is not None; dst=f'{P}tomas/sv/{i}.wav'
            if b[6]!=dst: shutil.copy(b[6],dst); os.utime(dst); b[6]=dst
            S[i]=b
    json.dump(S,open(E,'w'),ensure_ascii=False); m=[i for i in S if malo(S[i])]; print(n,'medidos',len(K),'| mejoran',gan,'| total',len(S),'| con defecto',len(m),'| graves',sum(bool(graves(S[i])[0]) for i in S),'| nota media',round(sum(x[0] for x in S.values())/len(S),3))
VALE={'bort':'uːɔ','kusin':'ɵ','turister':'ɵ','inuti':'ɵ','restaurang':'ɵ','restaurangen':'ɵ','huvud':'ɵ','huvudet':'ɵ','kronor':'ʊ','farlig':'ɡ','envis':'eː','tio':'ʊ','minuter':'ɪ','bergs':'j','räkna':'a','syster':'ʏ','nytt':'ʏ','fots':'uː','alltid':'d̪','femtonde':'t̪','också':'ɔ','skulle':'ɛ','juni':'ɪ','nittiotalet':'ɪ','trettio':'ɪ','februari':'ɑː','farbror':'a','utrymma':'ʏ','skyddar':'ʏ','lyfter':'ʏ','lyfta':'ʏ','hundra':'h','sexhundra':'h','historia':'ɪ','födelsedag':'ɛ','smaklig':'ɡ','lugnt':'ŋ','armen':'a','pratar':'a','förkyld':'yː','tjugofem':'ɡ'}
def graves(x):
    """defectos que sí molestan: quita variantes que un sueco también usa y acentos medidos por muy poco"""
    return [d for d in x[1] if d[1] not in VALE.get(d[0].lower(),'')], [a for a in x[2] if a[1]<-.3]
def malo(x): d,a=graves(x); return bool(d or a or x[3]>.25 or x[0]<-1.15)
VL='aouåeiyäöé'; LARGA=set('iː eː ɛː yː øː ʉː uː oː ɑː'.split()); VF=LARGA|set('a ɛ ɪ ɔ ʊ ɵ ʏ œ'.split())
ESP={'kö':['kkö','qö'],'allergi':['allerghi','allergui'],'guide':['gajd'],'guiden':['gajden'],'ugn':['ungn'],'ugnen':['ungnen'],'meny':['menny'],'arg':['arrj'],'torg':['torrj'],'torget':['torrjet'],'garage':['garasch'],'garaget':['garaschet'],'sju':['schu','sjuu'],'kille':['kkille']}
ESP2={'farfar':['farrfarr','far-far'],'trafikljuset':['trafik-juset','trafik-juuset'],'älg':['älj','elj'],'älgen':['äljen','eljen'],'ljud':['juud','jud'],'ljudet':['juudet','judet'],'garaget':['garaaschet','garasjet'],'bagaget':['bagaaschet','bagasjet'],'bandaget':['bandaaschet','bandasjet'],'garage':['garaasch','garaasj'],'bagage':['bagaasch','bagaasj'],'gravid':['graviid','gra-viid'],'morfar':['morfarr','mor-far'],'kvart':['kvartt','kvatt'],'fyrtio':['förtio','förrtio'],'hal':['haal','hahl'],'scen':['seen','sehn'],'prognos':['prognoos','prog-nåås'],'pannkaka':['pannkaaka','pann-kaaka'],'pannkakor':['pannkaakor','pann-kaakor'],'kakelplatta':['kaakel-platta','kaakelplatta'],'skyddsglasögon':['skydds-glaas-ögon','skyddsglaasögon'],'brännskada':['bränn-skaada','brännskaada'],'stenhus':['steen-hus','steenhus'],'stekpannan':['steek-pannan','steekpannan'],'stekpanna':['steek-panna','steekpanna'],'chef':['scheef','schehf'],'kyrka':['tjyrka','tjyrrka'],'kyrkan':['tjyrkan','tjyrrkan'],'gymmet':['jymmet','gymmett'],'duscha':['dussja','dusch-a'],'duschar':['dussjar','dusch-ar'],'bibliotek':['bibblioteek','bibbliotek'],'tomat':['tomaat','to-maat'],'ingenjören':['inschenjören','insjenjören'],'utomhus':['utåmhus','ut-åm-hus'],'regna':['rängna','räng-na'],'regnat':['rängnat','räng-nat'],'mig':['mej','mäj'],'säg':['säj','sej'],'kiruna':['kiiruna','kirruna'],'karta':['kaarta','kahrta'],'hylla':['hyllla','hylla'],'toalett':['toa-lett','toalätt'],'skrivbord':['skriiv-boord','skrivboord'],'sjukskriver':['sjuuk-skriver','sjuukskriver'],'järnvägsstationen':['järnvägs-staschonen','järn-väägs-staschonen'],'glas':['glaas','glahs'],'mat':['maat','maht'],'middag':['midda','middagg'],'gillar':['jillar','jilllar'],'tredje':['tredje','treddje'],'ritat':['riitat','ritat'],'nya':['nyya','nya'],'föredrar':['föredraar','före-draar'],'volym':['volyym','vo-lyym'],'vegetarisk':['vegetaarisk','veggetarisk'],'blev':['bleev','blev']}
ESP2.update({'försäljning':['försälj-ning','försäljning'],'försäljningen':['försälj-ningen','försäljningen'],'försäljningschefen':['försälj-nings-schefen','försälj-nings-chefen'],'bilkö':['bil-kkö','bil-qö','bil-köö'],'köer':['kkö-er','qöer'],'kortare':['kårtare','kortare'],'markägare':['mark-ägare','marrk-ägare'],'markägaren':['mark-ägaren','marrk-ägaren'],'sakägare':['sak-ägare','saak-ägare'],'sakägaren':['sak-ägaren','saak-ägaren'],'helgdag':['helj-dag','hellj-daag'],'reportaget':['reportaaschet','reportasjet'],'reportage':['reportaasch','reportaasj'],'inläckaget':['inläckaaschet','inn-läckaaschet'],'inläckage':['inläckaasch','inn-läckaasch'],'lugna':['lungna','lunng-na'],'signerade':['singnerade','sing-nerade'],'sorg':['sorj','sårj'],'ange':['anje','annje'],'gest':['schest','sjest'],'följ':['följj','följ'],'soptippen':['soop-tippen','sooptippen'],'svärmor':['svärmoor','svär-moor'],'spårvagnar':['spårvangnar','spår-vangnar'],'ösregnade':['ösrängnade','öös-rängnade'],'göteborg':['Jöteborj','Jötebårj'],'sig':['sej','säj'],'chans':['schangs','schans'],'medge':['medje','meed-je'],'pågick':['pojick','på-jick'],'teori':['teorii','te-orii'],'fyrtiofyra':['förtio-fyra','förtiofyra'],'livslängden':['liivs-längden','livs-längden'],'gymnasiet':['jymnaasiet','jymnasiet'],'gymnasium':['jymnaasium','jymnasium'],'ishockey':['is-håcki','iis-håckej'],'skorna':['skoorna','skorrna'],'stadshuset':['stads-huuset','stadshuuset'],'skyddsvallen':['skydds-vallen','skyddsvallen'],'kvadrat':['kvadraat','kva-draat'],'arean':['aaréan','areean'],'area':['aaréa','areea'],'europeiska':['europeeiska','eoropeiska'],'svaghet':['svaag-heet','svaghet'],'argument':['argumennt','argumént'],'dokument':['dokumennt','dokumént'],'genre':['schanger','schangrr'],'ljud':['juud','jud'],'medborgarskap':['medbårjarschap','medborgarskaap']})
def acentua(w):
    """marca la sílaba fuerte: tilde en a, e, i, o, u, y; con å, ä, ö dobla la consonante"""
    from canon import canon; T=canon(w)
    if not T: return []
    k=0
    for x in T[0].split():
        if x in('"','""'): break
        if x[0] in 'iIeE{92yY}uUoOAa@' : k+=1
    pos=[m for m,c in enumerate(w) if c in VL]
    if k>=len(pos): return []
    m=pos[k]; t=dict(zip('aeiouyé','áéíóúýé')); a=w[:m]+t[w[m]]+w[m+1:] if w[m] in t else w
    b=w[:m+1]+w[m+1]+w[m+1:] if m+2<len(w) and w[m+1] not in VL and w[m+2]!=w[m+1] else (w[:m+1]+w[m]+w[m+1:])
    return [x for x in dict.fromkeys([a,b]) if x!=w]
def fonos():
    """{toma: tabla de sonidos} de todas las medidas"""
    import glob; R={}
    for f in glob.glob(F+'pt_p*.json'):
        if re.search(r'pt_p[ur]\d+\.json$',f): R.update({(os.path.basename(f)[3:-5],q):W for q,W in json.load(open(f)).items()})
    return R
def tabla(i,R):
    """sonidos de la toma que está puesta ahora (se reconoce comparando el archivo)"""
    a=open(f'{P}tomas/sv/{i}.wav','rb').read(); m=None
    for (n,q),W in R.items():
        if base(q)==i:
            if '~' in q:
                g=f'{F}tp_{n}/{q}.wav'
                if os.path.exists(g) and open(g,'rb').read()==a: return W
            else: m=W
    return m
def arreglos(W):
    """cómo escribir las palabras mal dichas: vocal larga → doble vocal; vocal corta → doble consonante"""
    from res import RES; E={}
    for w,ph in W or []:
        w=w.lower()
        if w in ESP2 and any(z[1]<.3 for z in ph): E[w]=ESP2[w]; continue
        if w in ESP: E[w]=ESP[w]; continue
        if w in RES: continue
        for j,(y,p,a,_) in enumerate(ph):
            if p>=.3 or y not in VF: continue
            nv=sum(1 for q in ph[:j] if q[0] in VF); pos=[m for m,c in enumerate(w) if c in VL]
            if len(pos)!=sum(1 for q in ph if q[0] in VF): continue
            m=pos[nv]
            if y in LARGA and a not in LARGA: E.setdefault(w,[]).append(w[:m+1]+w[m]+w[m+1:])
            elif y not in LARGA and a in LARGA and m+1<len(w) and w[m+1] not in VL and w[m+2:m+3]!=w[m+1]: E.setdefault(w,[]).append(w[:m+1]+w[m+1]+w[m+1:])
    return E
def plan(n,k,solo=None):
    from res import escribe
    S=carga(); C=json.load(open(P+'clips.json'))['sv']; random.seed(n); T=[]; Q=[]; R=fonos(); por={}
    for (a,q),W in R.items(): por.setdefault(base(q),{})[(a,q)]=W
    for i,x in S.items():
        if i not in C or not (i in solo if solo else malo(x)): continue
        t,d,v,vel=C[i]; fem=v in('4','0'); o='0' if v=='4' else '4'; V=[v,o] if fem else [v]+[y for y in ('8','9','5') if y!=v]; par=i.startswith('par'); hist='h' in i[4:5]
        if par or hist: V=[v]
        E=arreglos(tabla(i,por.get(i,{}))); E.update({w.lower():acentua(w.lower()) for w,v in x[2] if v<-.3 and w.lower() not in E and acentua(w.lower())}); D=re.sub(r'\s*\([^)]*\)','',d); vis=set()
        for j in range(k):
            ex={w:[L[j%len(L)]] for w,L in E.items()} if E and j<max(3,k-2) else {}; x2=escribe(D,j%2 if j>2 else 0,ex); vv=V[j%len(V)]; f=[1,1,.95,1.05,.9,1.08][j%6]
            q=f'{i}~{n}{j}'; T.append([q,f'{F}tp_{n}/{q}.wav',D,vv]); Q.append([q,x2,vv,round(vel*f,3)])
    json.dump(T,open(f'{F}l_{n}.json','w'),ensure_ascii=False); json.dump(Q,open(f'{F}q_{n}.json','w'),ensure_ascii=False); print(n,'clips',len(Q)//max(k,1),'tomas',len(Q)); print([q[1] for q in random.sample(Q,min(24,len(Q)))])
def gen(n,p,m):
    import warnings; warnings.filterwarnings('ignore'); import soundfile as sf, soxr; from comun_sv import super3,habla; from genera_util import trozos,recorta,normaliza,SR
    S=super3(1); os.makedirs(f'{F}tp_{n}',exist_ok=True); t0=time.time(); c=0
    for q,x,v,vel in json.load(open(f'{F}q_{n}.json'))[p::m]:
        f=f'{F}tp_{n}/{q}.wav'
        if os.path.exists(f): continue
        x=x[0].upper()+x[1:]; x=x if x[-1] in '.!?' else x+'.'; y,sr=habla(S,x,int(v),vel,8); y=soxr.resample(y,sr,SR); s=trozos(y,hueco=9); y=normaliza(recorta(y,s[0][0],s[-1][1],antes=.07)) if s else y; sf.write(f,y,SR); c+=1
        if c%100==0: print(p,c,round((time.time()-t0)/c,2),flush=True)
    print('FIN',p,c,flush=True)
if __name__=='__main__':
    a=sys.argv; {'nota':lambda: nota(a[2]),'plan':lambda: plan(a[2],int(a[3]),set(json.load(open(a[4]))) if len(a)>4 else None),'gen':lambda: gen(a[2],int(a[3]),int(a[4]))}[a[1]]()
