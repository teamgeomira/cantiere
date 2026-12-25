"""Rasgos por fonema: estados ocultos del reconocedor universal + espectro a 16 kHz, promediados en tres tramos. rasgos.py <nombre> <mfa_carpeta> <ok.json>"""
import sys, json, glob, os, warnings, numpy as np; warnings.filterwarnings('ignore')
import torch, soundfile as sf; torch.set_num_threads(1)
from allosaurus.app import read_recognizer; from allosaurus.audio import read_audio; from allosaurus.am.utils import move_to_tensor
import librosa
n,C,F=sys.argv[1:4]; m=read_recognizer('uni2005'); S=json.load(open(F)); R={os.path.basename(f)[:-4]:f for f in glob.glob(C+'/v*/*.wav')}
X=[];Y=[];I=[]; PT=int(os.environ.get('PT','0')); NT=int(os.environ.get('NT','1'))
def trozos(M,a,b,hop,k=3):
    q=[]
    for j in range(k):
        i0=int((a+(b-a)*j/k)/hop); i1=max(i0+1,int(np.ceil((a+(b-a)*(j+1)/k)/hop))); i0=min(i0,len(M)-1); i1=min(max(i1,i0+1),len(M)); q.append(M[i0:i1].mean(0))
    return np.concatenate(q)
for ii,(i,o) in enumerate(S.items()):
    if not o or ii%NT!=PT: continue
    f=R[i]; feat=m.pm.compute(read_audio(f)); T,L=move_to_tensor([feat[None],np.array([len(feat)],dtype=np.int32)],-1)
    with torch.no_grad(): lp,h=(m.am(T,L,return_both=True)[::-1] if False else (None,None)) if False else (m.am(T,L).numpy()[0],None)
    y,sr=sf.read(f,dtype='float32'); mel=np.log(librosa.feature.melspectrogram(y=y,sr=16000,n_fft=400,hop_length=160,n_mels=48,fmax=8000).T+1e-6); mel-=mel.mean(0)*0+np.percentile(mel,95)
    hop=len(y)/16000/len(lp); P=np.exp(lp-lp.max(1,keepdims=True)); P=lp-np.logaddexp.reduce(lp,1)[:,None]
    fon=[(w,k,j,p) for k,(w,e,ph) in enumerate(o) for j,p in enumerate(ph)]
    for w,k,j,p in fon:
        a,b=p[1],p[1]+p[2]; X.append(np.concatenate([trozos(P[:,1:],a-.02,b+.02,hop,2),trozos(mel,a,b,.01,3),trozos(mel,max(0,a-.05),a,.01,1),trozos(mel,b,b+.05,.01,1),[p[2]]]).astype('float32')); Y.append(p[0]); I.append((i,k,j,w))
np.savez_compressed(f'/home/claude/fon/x_{n}'+(f'_{PT}' if NT>1 else '')+'.npz',X=np.array(X),Y=np.array(Y),I=np.array(I,dtype=object)); print(n,len(Y),X[0].shape)
