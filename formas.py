"""Formas de cada palabra (sueco con el diccionario NST, inglés con lemminflect), hueco en la frase y lectura para hispanohablantes."""
import sys, re, json; sys.path[:0]=['/home/claude/puente','/home/claude/fon']
from compila import nst, RX
from lemminflect import getAllInflections, getInflection
L,T=nst()
MV={v[0]:v[1:] for v in (l.split() for l in '''vara är var varit
ha har hade haft
ta tar tog tagit
gå går gick gått
komma kommer kom kommit
göra gör gjorde gjort
veta vet visste vetat
se ser såg sett
säga säger sa sagt
ge ger gav gett
få får fick fått
bli blir blev blivit
heta heter hette hetat
vilja vill ville velat
kunna kan kunde kunnat
stå står stod stått
dra drar drog dragit
ligga ligger låg legat
lägga lägger la lagt
sätta sätter satte satt
sitta sitter satt suttit
hålla håller höll hållit
låta låter lät låtit
äta äter åt ätit
dricka dricker drack druckit
sova sover sov sovit
springa springer sprang sprungit
föda föder födde fött
födas föds föddes fötts
gråta gråter grät gråtit
le ler log lett
stjäla stjäl stal stulit
slå slår slog slagit
bära bär bar burit
skära skär skar skurit
böra bör borde bort
bjuda bjuder bjöd bjudit
bryta bryter bröt brutit
finnas finns fanns funnits
minnas minns mindes mints
hinna hinner hann hunnit
leva lever levde levt
dö dör dog dött
sälja säljer sålde sålt
välja väljer valde valt
vinna vinner vann vunnit
binda binder band bundit
skjuta skjuter sköt skjutit
sjunga sjunger sjöng sjungit
sjunka sjunker sjönk sjunkit
flyga flyger flög flugit
njuta njuter njöt njutit
ljuga ljuger ljög ljugit
bita biter bet bitit
rida rider red ridit
skina skiner sken skinit
stiga stiger steg stigit
svida svider sved svidit
vrida vrider vred vridit
driva driver drev drivit
gripa griper grep gripit
hinna hinner hann hunnit
förstå förstår förstod förstått
överleva överlever överlevde överlevt
trivas trivs trivdes trivts
hoppas hoppas hoppades hoppats
andas andas andades andats
kräkas kräks kräktes kräkts
träffas träffas träffades träffats
fyllas fylls fylldes fyllts
lyckas lyckas lyckades lyckats
skämmas skäms skämdes skämts
åka åker åkte åkt
köra kör körde kört
lära lär lärde lärt
höra hör hörde hört
be ber bad bett
sy syr sydde sytt
bo bor bodde bott
tro tror trodde trott
må mår mådde mått
nå når nådde nått
ske sker skedde skett
klä klär klädde klätt
snöa snöar snöade snöat
byta byter bytte bytt
koka kokar kokade kokat
regna regnar regnade regnat
simma simmar simmade simmat
frysa fryser frös frusit
nysa nyser nös nyst
ringa ringer ringde ringt
folkbokföra folkbokför folkbokförde folkbokfört
logga loggar loggade loggat
lyda lyder lydde lytt
gifta gifter gifte gift
delta deltar deltog deltagit
vibrera vibrerar vibrerade vibrerat
naja najar najade najat
asfaltera asfalterar asfalterade asfalterat
schakta schaktar schaktade schaktat
filtrera filtrerar filtrerade filtrerat
skanna skannar skannade skannat
gratulera gratulerar gratulerade gratulerat
vänja vänjer vande vant
medge medger medgav medgett
förtydliga förtydligar förtydligade förtydligat
generalisera generaliserar generaliserade generaliserat
anta antar antog antagit
läggas läggs lades lagts
förebygga förebygger förebyggde förebyggt
stretcha stretchar stretchade stretchat
brytas bryts bröts brutits
injektera injekterar injekterade injekterat
stämpa stämpar stämpade stämpat
fakturera fakturerar fakturerade fakturerat
kalibrera kalibrerar kalibrerade kalibrerat
slitas slits slets slitits
lackera lackerar lackerade lackerat
förutse förutser förutsåg förutsett
skräda skräder skrädde skrätt
dyka dyker dök dykt
brås brås bråddes bråtts
inse inser insåg insett
tveka tvekar tvekade tvekat
säkerställa säkerställer säkerställde säkerställt
ange anger angav angett
utse utser utsåg utsett
mötas möts möttes mötts
expropriera exproprierar exproprierade exproprierat
förplikta förpliktar förpliktade förpliktat
faktagranska faktagranskar faktagranskade faktagranskat
handlägga handlägger handlade handlagt
spara sparar sparade sparat
återanvända återanvänder återanvände återanvänt
skilja skiljer skilde skilt'''.split('\n'))}
MA={v[0]:v[1:] for v in (l.split() for l in '''stor stort stora större störst
liten litet små mindre minst
gammal gammalt gamla äldre äldst
ung ungt unga yngre yngst
lång långt långa längre längst
kort kort korta kortare kortast
bra bra bra bättre bäst
dålig dåligt dåliga sämre sämst
hög högt höga högre högst
låg lågt låga lägre lägst
tung tungt tunga tyngre tyngst
ny nytt nya nyare nyast
gift gift gifta
trött trött trötta tröttare tröttast
svart svart svarta svartare svartast
vit vitt vita vitare vitast
blå blått blåa blåare blåast
grå grått gråa gråare gråast
röd rött röda rödare rödast
god gott goda godare godast
glad glatt glada gladare gladast
rädd rädda räddare räddast
lat lata latare latast
intressant intressant intressanta
orolig oroligt oroliga
nöjd nöjt nöjda nöjdare nöjdast
hård hårt hårda hårdare hårdast
våt vått våta våtare våtast
vacker vackert vackra vackrare vackrast
nyfiken nyfiket nyfikna nyfiknare nyfiknast
svullen svullet svullna
ledsen ledset ledsna
rå rått råa råare råast
sur surt sura surare surast
söt sött söta sötare sötast
ren rent rena renare renast
varm varmt varma varmare varmast
kall kallt kalla kallare kallast
stark starkt starka starkare starkast
svag svagt svaga svagare svagast
snäll snällt snälla snällare snällast
frisk friskt friska friskare friskast
sjuk sjukt sjuka sjukare sjukast
hal halt hala halare halast
full fullt fulla fullare fullast
tom tomt tomma tommare tommast
svår svårt svåra svårare svårast
lugn lugnt lugna lugnare lugnast
dyr dyrt dyra dyrare dyrast
stolt stolt stolta stoltare stoltast
smart smart smarta smartare smartast
världskänd världskänt världskända
relativ relativt relativa
strandsatt strandsatt strandsatta'''.split('\n'))}
MN={v[0]:v[1:] for v in (l.split() for l in '''man mannen män männen
barn barnet barn barnen
bror brodern bröder bröderna
dotter dottern döttrar döttrarna
son sonen söner sönerna
fot foten fötter fötterna
hand handen händer händerna
tand tanden tänder tänderna
bok boken böcker böckerna
natt natten nätter nätterna
stad staden städer städerna
land landet länder länderna
öga ögat ögon ögonen
öra örat öron öronen
vän vännen vänner vännerna
son sonen söner sönerna
ledamot ledamoten ledamöter ledamöterna
ko kon kor korna
bot boten böter böterna
fru frun fruar fruarna
far fadern fäder fäderna
mor modern mödrar mödrarna
moster mostern mostrar mostrarna
väst västen västar västarna
mejl mejlet mejl mejlen
rörmokare rörmokaren rörmokare rörmokarna
sjö sjön sjöar sjöarna
luft luften
lera leran
material materialet material materialen
deadline deadlinen deadlines
guide guiden guider guiderna
timme timmen timmar timmarna
sovrum sovrummet sovrum sovrummen
trädgård trädgården trädgårdar trädgårdarna
sallad salladen sallader salladerna
centrum centrumet centrum centrumen
kollega kollegan kollegor kollegorna
mobil mobilen mobiler mobilerna
brev brevet brev breven
skrivbord skrivbordet skrivbord skrivborden
spel spelet spel spelen
låt låten låtar låtarna
museum museet museer museerna
allergi allergin allergier allergierna
uttag uttaget uttag uttagen
slott slottet slott slotten
historia historien historier historierna
djup djupet djup djupen
meter metern meter metrarna
centimeter centimetern centimeter centimetrarna
vält välten vältar vältarna
regel regeln regler reglerna
container containern containrar containrarna
fil filen filer filerna
hälsa hälsan
bank banken banker bankerna
prov provet prov proven
cv cv:t cv:n cv:na
befordran befordran befordringar befordringarna
alternativ alternativet alternativ alternativen
gym gymmet gym gymmen
erkännande erkännandet erkännanden erkännandena
standard standarden standarder standarderna
server servern servrar servrarna
app appen appar apparna
chatt chatten chattar chattarna
boende boendet boenden boendena
kompass kompassen kompasser kompasserna
lojalitet lojaliteten
totalentreprenad totalentreprenaden totalentreprenader totalentreprenaderna
knäckning knäckningen knäckningar knäckningarna
åldrande åldrandet
variabel variabeln variabler variablerna
paradox paradoxen paradoxer paradoxerna
synonym synonymen synonymer synonymerna
varsel varslet varsel varslen
resecentrum resecentret resecentrum resecentrumen
ansökan ansökan ansökningar ansökningarna
kvalitet kvaliteten kvaliteter kvaliteterna
procent procenten procent procenten
arv arvet arv arven
källa källan källor källorna
miljöpåverkan miljöpåverkan
svets svetsen svetsar svetsarna
täckskikt täckskiktet täckskikt täckskikten
dike diket diken dikena
mättekniker mätteknikern mättekniker mätteknikerna
middagsbjudning middagsbjudningen middagsbjudningar middagsbjudningarna
lever levern levrar levrarna
skelett skelettet skelett skeletten
vitamin vitaminen vitaminer vitaminerna
spont sponten sponter sponterna
ras raset ras rasen
skadestånd skadeståndet skadestånd skadestånden
enhetspris enhetspriset enhetspriser enhetspriserna
pris priset priser priserna
datormus datormusen datormöss datormössen
flytt flytten flyttar flyttarna
prioritet prioriteten prioriteter prioriteterna
domare domaren domare domarna
efterfrågan efterfrågan
våg vågen vågor vågorna
dagbok dagboken dagböcker dagböckerna
dotterbolag dotterbolaget dotterbolag dotterbolagen
atmosfär atmosfären atmosfärer atmosfärerna
kulturarv kulturarvet kulturarv kulturarven
sambo sambon sambor samborna
tidvatten tidvattnet
tyngdkraft tyngdkraften
ledningsförmåga ledningsförmågan
säkerhet säkerheten säkerheter säkerheterna
grammatik grammatiken grammatiker grammatikerna
ekvator ekvatorn
personal personalen
välfärd välfärden
invandring invandringen
köpkraft köpkraften
ankare ankaret ankare ankarna'''.split('\n'))}
PL={**{'en '+a:['den '+b,b,'de '+b] for a,b in (('vuxen','vuxna'),('anställd','anställda'),('åtalad','åtalade'),('misstänkt','misstänkta'),('sakkunnig','sakkunniga'),('sökande','sökande'))},'föräldrar':['föräldrarna'],'pengar':['pengarna'],'kläder':['kläderna'],'byxor':['byxorna'],'glasögon':['glasögonen'],'sopor':['soporna'],'skyddsskor':['skyddsskorna'],'kontanter':['kontanterna'],'böter':['böterna'],'skyddsglasögon':['skyddsglasögonen']}
ART={'en':'UTR','ett':'NEU'}
from functools import lru_cache
def busca(w,tipo,cond):
    r=[]
    for a,tag,c,d in L.get(w.lower(),[]):
        if a==tipo and cond(tag.split('|')) and c not in r: r.append(c)
    return r
def ser(x,v): return v in x.split('-')
@lru_cache(None)
def sust(w,art):
    """[definido, plural, plural definido]"""
    if w in MN: return MN[w]
    g=ART[art]; ok=lambda n,d: lambda t: len(t)==4 and ser(t[0],n) and ser(t[1],d) and t[2]=='NOM' and (g in t[3] or 'FEM' in t[3] or 'MAS' in t[3])
    f=[busca(w,'NN',ok('SIN','DEF')),busca(w,'NN',ok('PLU','IND')),busca(w,'NN',ok('PLU','DEF'))]
    if f[0]: return [(x[0] if len(x)==1 else min(x,key=lambda y:(not y.startswith(w[:max(2,len(w)-2)]),len(y)))) if x else '' for x in f]
    for k in range(2,len(w)-2):  # compuesto: declina la última parte
        q=w[k:]
        if len(q)>=3 and (q in MN or (q in L and any(a=='NN' for a,*_ in L[q]))):
            r=sust(q,art) if q in MN or busca(q,'NN',ok('SIN','DEF')) else None
            if r and r[0]: return [w[:k]+x if x else '' for x in r]
    return None
@lru_cache(None)
def verbo(w):
    if w in MV: return MV[w]
    f=[busca(w,'VB',lambda t,x=x: len(t)==2 and t[0]=='AKT' and x in t[1].split('-')) for x in('PRS','PRT','SUP')]
    if not all(f):
        g=[busca(w,'VB',lambda t,x=x: len(t)==2 and x in t[1].split('-')) for x in('PRS','PRT','SUP')]; f=[a or b for a,b in zip(f,g)]
    if all(f): return [x[0] for x in f]
    for k in range(2,len(w)-2):
        if w[k:] in MV or (w[k:] in L and any(a=='VB' for a,*_ in L[w[k:]]) and w[:k] in('för','över','under','ut','upp','ner','in','av','på','an','be','om','till','åter','fram','sam','igenom','miss','ur','vidare','bort','efter','med')):
            r=verbo(w[k:])
            if r: return [w[:k]+x for x in r]
    return None
@lru_cache(None)
def adje(w):
    if w in('aldrig','väldigt','riktigt'): return None
    if w in MA: return MA[w]
    if w.endswith('ad') and len(w)>5: return [w[:-1]+'t',w+'e']
    if w.endswith(('ig','isk')) and len(w)>4: return [w+'t',w+'a']
    n=busca(w,'JJ',lambda t: len(t)>=4 and ser(t[0],'SIN') and t[1]=='IND' and t[2]=='NOM' and t[3]=='NEU'); p=[x for x in busca(w,'JJ',lambda t: len(t)>=4 and t[0]=='SIN-PLU' and t[1]=='IND-DEF' and t[2]=='NOM' and t[-1] not in('KOM',)) if not x.endswith('are')]
    return [n[0],p[0]] if n and p else None
@lru_cache(None)
def todas(w):
    """todas las formas posibles, para encontrar la palabra en la frase"""
    S={w}
    for a,b,c,d in L.get(w,[]): S.add(c.lower())
    for M in (MV,MA,MN): S|=set(M.get(w,[]))
    S|=set(PL.get(w,[])); 
    for art in('en','ett'):
        r=sust(w,art); S|=set(r or [])
    r=verbo(w) if w.endswith(('a','s','å','o','e','y','ö')) else None; S|=set(r or []); r=adje(w); S|=set(r or [])
    S|={x+'s' for x in list(S) if x and not x.endswith('s')}; S.add({'gå':'gå','vara':'var'}.get(w,w)); 
    if w.endswith('a') : S.add(w[:-1])
    S|=set({'lägga':['lade'],'säga':['sade'],'simma':['sam'],'vuxen':['vuxna','vuxne'],'anställd':['anställda']}.get(w,[]))
    return {x for x in S if x}
@lru_cache(None)
def todas_en(w):
    S={w}
    for v in getAllInflections(w).values(): S|=set(x.lower() for x in v)
    if w=='be': S|={'am','is','are','was','were',"i'm","it's","she's","he's","you're","we're","they're"}
    if w=='have': S|={"i've","we've"}
    for x in list(S): S|={x+"'s",x+"s'"}
    S|={w+'s'}
    if w=='yourself': S|={'myself','himself','herself','ourselves','themselves'}
    if w=="someone's": S|={"people's",'my','his','her'}
    return S
def hueco(cab,frase,sv):
    """[inicio, largo] de la palabra dentro de la frase"""
    t=re.sub(r'\s*\([^)]*\)','',cab).strip(); t=re.sub(r'^(en|ett|att) ' if sv else r'^(to) ','',t); W=[(m.start(),m.end(),m[0].lower()) for m in re.finditer(RX if sv else r"[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ0-9]+)*",frase)]
    q=re.findall(RX if sv else r"[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ0-9]+)*",t.lower()); F=[(todas(x) if sv else todas_en(x)) for x in q]; refl={'sig','mig','dig','oss','er'}
    if sv: F=[refl if x=='sig' else f for x,f in zip(q,F)]
    else: F=[({'my','your','his','her','our','their'} if x=='your' else f) for x,f in zip(q,F)]
    for i in range(len(W)-len(q)+1):
        if all(W[i+k][2] in F[k] for k in range(len(q))): return [W[i][0],W[i+len(q)-1][1]-W[i][0]]
    if len(q)>1:
        for i in range(len(W)):
            if W[i][2] in F[0] and all(any(W[j][2] in F[k] for j in range(i+1,len(W))) for k in range(1,len(q))): return [W[i][0],W[i][1]-W[i][0]]
    return None
def formas_sv(cab):
    c=re.sub(r'\s*\([^)]*\)','',cab).strip(); p=c.split(' ',1)
    if c in PL: return ' · '.join(PL[c])
    if len(p)==2 and p[0] in ART and ' ' not in p[1]:
        r=sust(p[1],p[0]); return ' · '.join(x for x in r if x) if r else None
    if len(p)==2 and p[0]=='att':
        v=p[1].split(' ',1); r=verbo(v[0]); c2=(' '+v[1] if len(v)>1 else '')
        return f"{r[0]} · {r[1]} · har {r[2]}"+(f'  (…{c2})' if c2 else '') if r else None
    if ' ' not in c:
        r=adje(c)
        if r: return ' · '.join(r)
    return ''
def formas_en(cab):
    c=re.sub(r'\s*\([^)]*\)','',cab).strip()
    if c.startswith('to '):
        v=c[3:].split(' ')[0]
        if v=='be': return 'am, is, are · was, were · been'
        if v=='ski': return ''
        a,b=(getInflection(v,t) for t in('VBD','VBN'))
        if v=='wake': b=('woken',)
        if a and b and not (a[0].endswith('ed') and b[0].endswith('ed')): return f'{v} · {a[0]} · {b[0]}'
        return ''
    if ' ' not in c:
        p=getInflection(c,'NNS')
        if p and p[0] not in(c+'s',c+'es',c[:-1]+'ies',c) and p[0].isalpha() and c in('man','woman','child','person','foot','tooth','knife','leaf','life','mouse','shelf','wife','half','thief','goose'): return f'plural: {p[0]}'
    return ''
if __name__=='__main__':
    from compila import lee; U,_=lee(); s=e=0; sinf=[]; hs=[]; he=[]
    for u in U:
        for z in u['lec']:
            for p in z['p']:
                f=formas_sv(p[1]); 
                if f is None: sinf.append(p[1])
                if not hueco(p[1],p[4],True): hs.append(f'{p[1]} ← {p[4]}')
                if not hueco(p[2],p[5],False): he.append(f'{p[2]} ← {p[5]}')
    print('sin formas:',sinf); print('sueco sin hueco',len(hs)); [print('  ',x) for x in hs]; print('inglés sin hueco',len(he)); [print('  ',x) for x in he]
    for w in('en bro','en ingenjör','en byggarbetsplats','att bygga','att klä på sig','att gå upp','viktig','stor','en familj','ett möte','en säkerhetskontroll','att avboka','en flygplats','att översätta','kläder'): print(w,'→',formas_sv(w))
