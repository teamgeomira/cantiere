"""Elige la mejor toma de cada clip: sonidos según diccionario, acento, sin pausas raras. elige.py <salida.json> <nombre1> [<nombre2>…]  (cada nombre: pt_<n>.json, ac_<n>.json, tomas en /home/claude/fon/<carpeta>)"""
import sys, json, re, os, numpy as np, soundfile as sf, collections
sys.path.insert(0,'/home/claude/fon'); from plan2 import suaves, SEG; from defectos import carga_cv; from frase import SINAC
import plan2
clips=json.load(open('/home/claude/corso/clips_sv.json')); CV=carga_cv(); AS=json.load(open('ac_super.json')); mot=json.load(open('motivos.json'))
CARP={'tomas':'tomas','tomas2':'tomas2','tomas3':'tomas3','tomas4':'tomas4','tomas5':'tomas5','tomas6':'tomas6','tomas7':'tomas7'}
def pausa(f,texto):
    y,sr=sf.read(f,dtype='float32'); h=int(sr*.01); e=np.sqrt(np.convolve(y**2,np.ones(h)/h,'same')[::h]+1e-9); db=20*np.log10(e/e.max()); s=db<-38; r=[];n=0
    a=np.where(~s)[0]; s=s[a[0]:a[-1]+1] if len(a) else s
    for x in s:
        if x: n+=1
        elif n: r.append(n); n=0
    r=[x for x in r if x>=11]; perm=len(re.findall(r'[.,!?;:](?=\s)',texto)); r=sorted(r)[:max(0,len(r)-perm)]; return sum(min(x,40) for x in r)/100,len(y)/sr
def valora(W,ac,um=.2):
    x=[];d=[]
    for k,(w,ph) in enumerate(W):
        fn=w in SINAC and len(W)>1
        for j,(y,p,a,pa) in enumerate(ph):
            x.append((np.log(max(p,.02)),.3 if fn else 1))
            if p<um and not fn and not suaves(ph,j,y,a): d.append((w,y,a,p))
    am=[]
    for w,t,sec,q in ac or []:
        if w in SINAC: continue
        j=int(np.argmax(q)); m=q[t]-max(v for k,v in enumerate(q) if k!=t)
        if j not in sec and m<-.05: am.append((w,round(float(m),2)))
    s=sum(a*b for a,b in x)/sum(b for _,b in x)-.22*len(d)-.45*sum(min(1,-m) for _,m in am)
    return float(s),d,am
if __name__=='__main__':
    sal=sys.argv[1]; K=collections.defaultdict(list)
    for n in sys.argv[2:]:
        P=json.load(open(f'pt_{n}.json')); A=json.load(open(f'ac_{n}.json')); T={t[0]:t for t in json.load(open(f'{n}.json'))}
        for q,W in P.items():
            i=re.sub(r'[tuvwx]\d+$','',q); f=f'{CARP[n]}/{q}.wav'
            if i not in mot or not os.path.exists(f): continue
            s,d,am=valora(W,A.get(q)); pz,du=pausa(f,T[q][2]); K[i].append([round(s-1.2*pz,3),q,d,am,round(pz,2),round(du,2),T[q][1],f])
    R={}; mejor=collections.Counter()
    for i in mot:
        z,k=re.match(r'(s\d+l\d+)(\w+)',i).groups(); s0,d0,a0=valora(CV[i],AS.get(i)); L=K.get(i,[])
        if L:
            md=np.median([x[5] for x in L])
            for x in L: x[0]=round(x[0]-1.5*max(0,x[5]/md-1.3)-1.5*max(0,.75-x[5]/md),3)
        L.sort(key=lambda x:-x[0]); seg=any(w.lower() in SEG for w in re.findall(plan2.RX,clips[z][k][0]))
        R[i]={'texto':clips[z][k][0],'voz':clips[z][k][1],'antes':[round(s0,3),d0,a0],'tomas':L,'gana':bool(L) and (L[0][0]>s0+.03 or seg)}
        mejor['mejora' if R[i]['gana'] else 'se queda']+=1
        if R[i]['gana'] and (L[0][2] or L[0][3]): mejor['aún con dudas']+=1
    json.dump(R,open(sal,'w'),ensure_ascii=False); print(dict(mejor)); q=[(x['tomas'][0][0] if x['gana'] else x['antes'][0],i,x) for i,x in R.items()]; print('nota media antes',round(float(np.mean([x['antes'][0] for x in R.values()])),2),'después',round(float(np.mean([a for a,_,_ in q])),2))
