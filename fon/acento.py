"""Sílaba acentuada: aprende de las cuatro voces cómo se nota el acento (duración, energía, tono) y marca las palabras acentuadas donde no toca.
acento.py entrena | acento.py mira <ok.json> <mfa_carpeta> <salida.json>"""
import sys, json, glob, os, numpy as np, warnings, pickle, collections; warnings.filterwarnings('ignore'); sys.path.insert(0,'/home/claude/fon')
import parselmouth
from frase import pref; from fonemas import V as VOC, C as CON
VM=set('a ɑː eː ɛ ɛː iː ɪ oː ɔ uː ʊ ʉː ɵ yː ʏ øː œ'.split()); base=lambda p: ''.join(c for c in p if c not in '˥˧˩')
def silaba_tonica(w):
    try: t=pref('3d-modell' if w=='tredmodell' else 'gps-mottagare' if w=='gpsmottagare' else 'äta-arbetet' if w=='ätaarbetet' else 'à-pris' if w=='apris' else 'à-priset' if w=='apriset' else w)
    except Exception: return None
    n=-1; ton=None; sec=[]; pend=None
    for s in t.split():
        if s in('"','""'): pend='1'
        elif s=='%': pend='2'
        elif s in VOC:
            n+=1
            if pend=='1': ton=n
            elif pend=='2': sec.append(n)
            pend=None
            if s in('au','eu'): n+=0
    return ton,n+1,sec
def rasgos(S,C):
    R={os.path.basename(f)[:-4]:f for f in glob.glob(C+'/v*/*.wav')}; F=[]
    for i,o in S.items():
        if not o: continue
        T=[]
        for k,(w,e,ph) in enumerate(o):
            v=[(j,base(p[0]),p[1],p[2]) for j,p in enumerate(ph) if base(p[0]) in VM]; s=silaba_tonica(w)
            if s and s[0] is not None and s[1]==len(v)>=2: T.append((k,w,ph,v,s))
        if not T: continue
        y=parselmouth.Sound(R[i]); P=y.to_pitch(time_step=.005,pitch_floor=65,pitch_ceiling=450); I=y.to_intensity(minimum_pitch=80,time_step=.005)
        for k,w,ph,v,s in T:
            q=[]
            for j,p,a,d in v:
                f=[P.get_value_at_time(t) for t in np.linspace(a,a+d,6)]; f=[x for x in f if x==x and x>0]; e=[I.get_value(t) for t in np.linspace(a,a+d,6)]; e=[x for x in e if x==x]
                # consonante que sigue (en sílaba con vocal corta acentuada se alarga)
                c=ph[j+1][2] if j+1<len(ph) and base(ph[j+1][0]) not in VM else 0
                q.append([np.log(d+.01),np.log(d+c+.01),max(e) if e else 0,12*np.log2(max(f)/100) if f else np.nan,'ː' in p])
            q=np.array(q,float); q[:,2]-=q[:,2].max(); q[:,3]=np.nan_to_num(q[:,3]-np.nanmax(q[:,3]),nan=-6) if not np.all(np.isnan(q[:,3])) else 0
            m=q[:,:2].mean(0); X=[[a-m[0],b-m[1],c,d,l] for n,(a,b,c,d,l) in enumerate(q)]; F.append((i,k,w,s,np.array(X,float),[x[1] for x in v]))
    return F
MED=None
def norma(F,med):
    """quita lo propio de cada vocal (las largas duran más, la «a» suena más fuerte)"""
    O=[]
    for i,k,w,s,X,v in F:
        Y=[]
        for n,(x,p) in enumerate(zip(X,v)): m=med.get(p,med['*']); Y.append([x[0]-m[0],x[1]-m[1],x[2]-m[2],x[3],float(n==0),float(n==len(v)-1),x[4]])
        O.append((i,k,w,s,np.array(Y)))
    return O
if __name__=='__main__':
    from sklearn.linear_model import LogisticRegression
    if sys.argv[1]=='entrena':
        A=[]
        for n in ('nst','alma','lisa'): A+=[(n+x[0],*x[1:]) for x in rasgos(json.load(open(f'ok_{n}.json')),f'mfa_ok_{n}')]
        B=collections.defaultdict(list)
        for a in A:
            for x,p in zip(a[4],a[5]): B[p].append(x[:3]); B['*'].append(x[:3])
        med={p:np.median(np.array(v),0) for p,v in B.items() if len(v)>=30}; N=norma(A,med)
        X=np.concatenate([a[4] for a in N]); Y=np.concatenate([[int(j==a[3][0]) for j in range(len(a[4]))] for a in N]); g=collections.Counter((a[3][1],a[3][0]) for a in N); W=np.concatenate([[1/max(20,g[(a[3][1],a[3][0])])]*len(a[4]) for a in N]); W/=W.mean(); mu,sd=X.mean(0),X.std(0)+1e-6
        fo=np.concatenate([[sum(map(ord,a[0]))%5]*len(a[4]) for a in N]); p=np.zeros(len(Y))
        for f in range(5): m=LogisticRegression(C=1,max_iter=500).fit((X[fo!=f]-mu)/sd,Y[fo!=f],sample_weight=W[fo!=f]); p[fo==f]=m.predict_proba((X[fo==f]-mu)/sd)[:,1]
        k=0; R=collections.defaultdict(list)
        for a in N: q=p[k:k+len(a[4])]; k+=len(a[4]); R['inicial' if a[3][0]==0 else 'no inicial'].append(q.argmax()==a[3][0])
        print({k:(round(float(np.mean(v)),3),len(v)) for k,v in R.items()}); m=LogisticRegression(C=1,max_iter=500).fit((X-mu)/sd,Y,sample_weight=W); pickle.dump((m,mu,sd,med),open('acento.pkl','wb')); print(dict(zip('dur dur+c energia tono primera ultima larga'.split(),m.coef_[0].round(2).tolist())))
    else:
        m,mu,sd,med=pickle.load(open('acento.pkl','rb')); O={}
        for i,k,w,s,X in norma(rasgos(json.load(open(sys.argv[2])),sys.argv[3]),med):
            q=m.predict_proba((X-mu)/sd)[:,1]; O.setdefault(i,[]).append([w,s[0],s[2],[round(float(v),2) for v in q]])
        json.dump(O,open(sys.argv[4],'w'),ensure_ascii=False); print(len(O))
