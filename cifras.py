"""Números, horas, fechas y precios en sueco e inglés → web/datos/cifras.json  {idioma:{tipo:[[lo que se elige, lo que se dice],…]}}"""
import json
U='noll ett två tre fyra fem sex sju åtta nio tio elva tolv tretton fjorton femton sexton sjutton arton nitton'.split(); D='_ _ tjugo trettio fyrtio femtio sextio sjuttio åttio nittio'.split()
def sv(n,ett=True):
    if n<20: return U[n]
    if n<100: return D[n//10]+(U[n%10] if n%10 else '')
    if n<1000: return ('' if n//100==1 else U[n//100])+'hundra'+(sv(n%100) if n%100 else '')
    m,r=divmod(n,1000); return ('' if m==1 and not r else sv(m) if m>1 else 'ett')+'tusen'+(' '+sv(r) if r else '')
UE='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); DE='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def en(n):
    if n<20: return UE[n]
    if n<100: return DE[n//10]+('-'+UE[n%10] if n%10 else '')
    if n<1000: return UE[n//100]+' hundred'+(' '+en(n%100) if n%100 else '')
    m,r=divmod(n,1000); return en(m)+' thousand'+(' '+en(r) if r else '')
ORD='_ första andra tredje fjärde femte sjätte sjunde åttonde nionde tionde elfte tolfte trettonde fjortonde femtonde sextonde sjuttonde artonde nittonde tjugonde'.split()
def osv(n): return ORD[n] if n<=20 else 'trettionde' if n==30 else D[n//10]+ORD[n%10]
OE='_ first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth'.split()
def oen(n): return OE[n] if n<=20 else 'thirtieth' if n==30 else DE[n//10]+'-'+OE[n%10]
M=dict(es='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(),sv='januari februari mars april maj juni juli augusti september oktober november december'.split(),en='January February March April May June July August September October November December'.split())
NUM=list(range(0,21))+[21,24,27,30,33,36,40,42,45,48,50,53,57,60,62,66,69,70,74,77,80,81,88,90,93,99,100,120,150,175,200,250,340,412,500,565,680,777,850,990,1000,1200,1500,2400,3600,5000,7500,10000,12500,25000]
m=lambda n,l='sv': f'{n:,}'.replace(',',' ' if l=='sv' else ',') if n>=(10000 if l=='sv' else 1000) else str(n)
H=[(1,0),(3,0),(6,0),(8,0),(11,0),(12,0),(2,5),(4,5),(7,10),(9,10),(1,15),(5,15),(8,15),(10,15),(3,20),(6,20),(2,25),(9,25),(1,30),(3,30),(5,30),(7,30),(8,30),(11,30),(4,35),(10,35),(2,40),(6,40),(5,45),(7,45),(9,45),(12,45),(3,50),(8,50),(1,55),(10,55)]
h12=lambda h: 1 if h==13 else h
def hsv(h,q):
    a,b=U[h],U[h12(h+1)]
    return 'Klockan är '+{0:a,5:f'fem över {a}',10:f'tio över {a}',15:f'kvart över {a}',20:f'tjugo över {a}',25:f'fem i halv {b}',30:f'halv {b}',35:f'fem över halv {b}',40:f'tjugo i {b}',45:f'kvart i {b}',50:f'tio i {b}',55:f'fem i {b}'}[q]+'.'
def hen(h,q):
    a,b=UE[h],UE[h12(h+1)]
    return "It's "+{0:f"{a} o'clock",5:f'five past {a}',10:f'ten past {a}',15:f'a quarter past {a}',20:f'twenty past {a}',25:f'twenty-five past {a}',30:f'half past {a}',35:f'twenty-five to {b}',40:f'twenty to {b}',45:f'a quarter to {b}',50:f'ten to {b}',55:f'five to {b}'}[q]+'.'
F=[(1,1),(14,2),(8,3),(17,4),(1,5),(6,6),(20,7),(31,8),(12,9),(3,10),(24,11),(25,12),(5,1),(22,2),(30,3),(9,4),(18,5),(21,6),(4,7),(15,8),(27,9),(10,10),(2,11),(13,12),(19,1),(7,2),(16,3),(23,4),(26,5),(28,6),(29,7),(11,8)]
PS=[(5,0),(10,0),(12,50),(19,90),(25,0),(29,0),(35,0),(39,90),(49,0),(59,90),(75,0),(89,0),(99,90),(115,0),(149,0),(180,0),(199,0),(245,0),(299,0),(350,0),(499,0),(799,0),(1250,0),(1995,0),(2300,0),(4500,0),(9900,0),(15000,0)]
def psv(k,o): return (sv(k)+' kronor' if not o else f'{sv(k)} och {sv(o)}')
def pen(k,o): return f'{en(k)} {en(o)}' if o else (en(k) if k<1000 else en(k))+' dollars'
R={'sv':{'num':[[m(n),sv(n)] for n in NUM],'hora':[[f'{h}:{q:02d}',hsv(h,q)] for h,q in H],'fecha':[[f'{d} de {M["es"][x-1]}',f'den {osv(d)} {M["sv"][x-1]}'] for d,x in F],'precio':[[f'{m(k)}{","+str(o) if o else ""} kr',psv(k,o)] for k,o in PS]},
   'en':{'num':[[m(n,'en'),en(n)] for n in NUM],'hora':[[f'{h}:{q:02d}',hen(h,q)] for h,q in H],'fecha':[[f'{d} de {M["es"][x-1]}',f'{M["en"][x-1]} {oen(d)}'] for d,x in F],'precio':[[f'${m(k,"en")}{"."+str(o) if o else ""}',pen(k,o)] for k,o in PS]}}
for q in R['sv']['num']+R['sv']['precio']: q[1]=q[1].replace('etttusen','ettusen')
json.dump(R,open('/home/claude/puente/web/datos/cifras.json','w'),ensure_ascii=False,separators=(',',':')); print({l:{k:len(v) for k,v in x.items()} for l,x in R.items()}); print(R['sv']['num'][-12:],R['sv']['hora'][15:20],R['sv']['fecha'][5:9],R['sv']['precio'][2:4],R['en']['precio'][2:4])
