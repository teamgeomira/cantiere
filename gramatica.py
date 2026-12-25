"""textos/gram_*.txt → web/datos/gramatica.json. Marcas: #id|nivel|título|resumen|son · | tabla · - viñeta · = ejemplo | español · ? frase con ___ | buena | otras… | explicación · lo demás, párrafos"""
import json, glob, sys
G=[]
for f in sorted(glob.glob('/home/claude/puente/textos/gram_*.txt')):
    for n,l in enumerate(open(f,encoding='utf-8'),1):
        l=l.strip()
        if not l: continue
        if l[0]=='#': p=l[1:].split('|'); g={'id':p[0],'l':'sv' if p[0][0]=='s' else 'en','n':p[1],'t':p[2],'r':p[3],'c':[],'q':[]}; G.append(g); g.update({'son':1} if len(p)>4 else {}); continue
        c=g['c']
        if l[0]=='|':
            r=[x.strip() for x in l.strip('|').split('|')]
            if c and c[-1][0]=='t': assert len(r)==len(c[-1][1][0]),(f,n,l); c[-1][1].append(r)
            else: c.append(['t',[r]])
        elif l.startswith('- '): (c[-1][1].append(l[2:]) if c and c[-1][0]=='u' else c.append(['u',[l[2:]]]))
        elif l.startswith('= '): a,b=[x.strip() for x in l[2:].split('|')]; c.append(['e',[a,b]])
        elif l.startswith('? '):
            p=[x.strip() for x in l[2:].split('|')]; assert len(p)>=4 and '___' in p[0] and len(set(p[1:-1]))==len(p)-2,(f,n,l); g['q'].append([p[0],p[1:-1],0,p[-1]])
        else: c.append(['p',l])
ids=[g['id'] for g in G]; assert len(ids)==len(set(ids))
for g in G: assert len(g['q'])>=3 and sum(x[0]=='e' for x in g['c'])>=2,g['id']; assert all(t.count('*')%2==0 for k,x in g['c'] for t in ([x] if isinstance(x,str) else x if k!='t' else [y for r in x for y in r])),g['id']
N='a1 a2 b1 b2 c1'.split(); G.sort(key=lambda g:(g['l'],N.index(g['n']),g['id'])); json.dump(G,open('/home/claude/puente/web/datos/gramatica.json','w'),ensure_ascii=False,separators=(',',':')); print(len(G),'temas',{l:sum(g['l']==l for g in G) for l in('sv','en')},sum(len(g['q']) for g in G),'preguntas',sum(x[0]=='e' for g in G for x in g['c']),'ejemplos')
