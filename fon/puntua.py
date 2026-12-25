"""Probabilidad de cada sonido esperado: puntua.py <x_nombre.npz> <salida.json>"""
import sys, json, numpy as np, torch; torch.set_num_threads(2)
c=torch.load('/home/claude/fon/clas.pt',weights_only=False); cl=c['cl']; UN={'kʰ':'k','pʰ':'p','t̪ʰ':'t̪','ʈʰ':'ʈ'}
def base(p): p=''.join(k for k in p if k not in '˥˧˩'); return UN.get(p,p)
# sonidos que valen por el esperado (variantes normales en Suecia)
GR={'ɧ':['ɧ','ʂ','ɕ'],'ɕ':['ɕ','ʂ'],'ʂ':['ʂ','ɕ','ɧ'],'ʈ':['ʈ','t̪'],'ɖ':['ɖ','d̪','r'],'ɳ':['ɳ','n̪'],'ɭ':['ɭ','l̪'],'t̪':['t̪','ʈ','d̪'],'d̪':['d̪','ɖ','t̪'],'n̪':['n̪','ɳ'],'l̪':['l̪','ɭ'],'s̪':['s̪','ʂ'],'k':['k','ɡ'],'ɛ':['ɛ','ɛː'],'ɛː':['ɛː','ɛ'],'eː':['eː'],'iː':['iː'],'ɪ':['ɪ','iː'],'ʊ':['ʊ','uː'],'uː':['uː','ʊ'],'œ':['œ','øː'],'øː':['øː','œ'],'yː':['yː','ʏ'],'ʏ':['ʏ','yː'],'oː':['oː'],'ɔ':['ɔ','oː'],'ʋ':['ʋ','b'],'j':['j','iː','ɪ']}
def red(sd):
    n=sd['1.weight'].shape[1]; r=torch.nn.Sequential(torch.nn.Dropout(.2),torch.nn.Linear(n,384),torch.nn.ReLU(),torch.nn.Dropout(.4),torch.nn.Linear(384,192),torch.nn.ReLU(),torch.nn.Dropout(.3),torch.nn.Linear(192,len(cl))); r.load_state_dict(sd); return r.eval()
def puntua(f):
    D=np.load(f,allow_pickle=True); Z=torch.tensor((D['X']-c['mu'])/c['sd'])
    with torch.no_grad(): P=torch.stack([torch.softmax(red(s)(Z),1) for s in c['m']]).mean(0).numpy()
    R={}
    for t,(i,k,j,w) in enumerate(D['I']):
        y=base(D['Y'][t]); g=sum(float(P[t][cl.index(q)]) for q in GR.get(y,[y]) if q in cl); m=int(P[t].argmax()); W=R.setdefault(i,[])
        while len(W)<=int(k): W.append([w,[]])
        W[int(k)][0]=w; W[int(k)][1].append([y,round(g,2),cl[m],round(float(P[t][m]),2)])
    return R
if __name__=='__main__': json.dump(puntua(sys.argv[1]),open(sys.argv[2],'w'),ensure_ascii=False)
