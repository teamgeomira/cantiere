"""Graba en inglés lo que falte. voz_en.py <parte> <partes>  → tomas/en/<id>.wav (24 kHz) y <id>.txt con el texto grabado"""
import sys, os, json, time, numpy as np, onnxruntime as ort, soundfile as sf, warnings; warnings.filterwarnings('ignore')
sys.path.insert(0,'/home/claude/voz'); from genera_util import trozos, recorta, normaliza, SR
from kokoro_onnx import Kokoro; from misaki import en, espeak
p,n=map(int,sys.argv[1:3]); V='/home/claude/voz/'; D='/home/claude/puente/tomas/en/'; o=ort.SessionOptions(); o.intra_op_num_threads=1; o.inter_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession(V+'kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),V+'voices-v1.0.bin'); G=en.G2P(trf=False,british=False,fallback=espeak.EspeakFallback(british=False))
t0=time.time(); c=0
def falta(C): return [(i,x) for i,x in C.items() if not (os.path.exists(D+i+'.txt') and open(D+i+'.txt',encoding='utf-8').read()==x[1]+'|'+x[2])]
while True:
    C=json.load(open('/home/claude/puente/clips.json'))['en']; F=[y for y in falta(C) if sum(map(ord,y[0]))%n==p]
    if not F: print(p,'FIN',c,flush=True); break
    for i,(t,d,v,vel) in F:
        x=d[0].upper()+d[1:]; x=x if x[-1] in '.!?' else x+'.'; f,_=G(x); y,_=k.create(f,voice=v,speed=vel,lang='en-us',is_phonemes=True); s=trozos(y,hueco=9)
        y=normaliza(recorta(y,s[0][0],s[-1][1],antes=.06)) if s else y; sf.write(D+i+'.wav',y,SR); open(D+i+'.txt','w',encoding='utf-8').write(d+'|'+v); c+=1
        if c%100==0: print(p,c,i,round((time.time()-t0)/c,2),flush=True)
