"""textos/historias_*.txt → historias.json {unidad:{t,voz,l:[[quién,es,sv,en]],q:[[pregunta,[opciones],buena]]}}. Las opciones se barajan en la app."""
import json, glob, re
F={'Elsa':('4','af_bella'),'Anna':('0','af_sarah'),'Sara':('4','af_heart'),'Karin':('0','af_sarah'),'Eva':('0','af_bella'),'Lucía':('4','af_heart'),'Sofia':('0','af_bella'),'Ingrid':('0','af_sarah'),'Omar':('9','am_michael'),'Johan':('8','am_fenrir'),'Erik':('5','am_puck'),'Lars':('7','am_fenrir'),'Narradora':('4','af_heart'),'Narrador':('9','am_michael')}
H={}
for f in sorted(glob.glob('/home/claude/puente/textos/historias_*.txt')):
    for n,l in enumerate(open(f,encoding='utf-8'),1):
        l=l.strip()
        if not l: continue
        if l[0]=='@': a,t=l[1:].split('|'); h=H[a]={'t':t,'voz':{'sv':{},'en':{}},'l':[],'q':[]}; continue
        p=[x.strip() for x in l.lstrip('?').split('|')] if l[0]=='?' else [x.strip() for x in l.split('|')]; assert len(p)==4,(f,n,l)
        if l[0]=='?': h['q'].append([p[0],p[1:],0]); assert len(set(p[1:]))==3,l
        else: h['l'].append(p); h['voz']['sv'][p[0]],h['voz']['en'][p[0]]=F[p[0]]
POOL={'sv':(['4','0'],['9','8','5','7']),'en':(['af_bella','af_heart','af_sarah'],['am_michael','am_fenrir','am_puck'])}
for h in H.values():
    for l,v in h['voz'].items():
        us=set()
        for q in v:
            if v[q] in us: g=next(p for p in POOL[l] if v[q] in p); v[q]=next(x for x in g if x not in us and x not in v.values())
            us.add(v[q])
for a,h in H.items(): v=h['voz']; assert all(len(set(x.values()))==len(x) for x in v.values()),(a,v); assert len(h['q'])>=3 and len(h['l'])>=7,a
json.dump(H,open('/home/claude/puente/historias.json','w'),ensure_ascii=False); print(len(H),'historias',sum(len(h['l']) for h in H.values()),'líneas')
