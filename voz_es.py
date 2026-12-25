"""Graba en español lo que falte (primera toma). voz_sv.py <parte> <partes>  → tomas/es/<id>.wav y <id>.txt"""
import sys, os, json, time, re, warnings; warnings.filterwarnings('ignore')
sys.path[:0]=['/home/claude/voz','/home/claude/voz/sv','/home/claude/fon']
import sherpa_onnx, numpy as np, soundfile as sf, soxr; from comun_sv import super3; from genera_util import trozos,recorta,normaliza,SR
p,n=map(int,sys.argv[1:3]); D='/home/claude/puente/tomas/es/'; S=super3(1); t0=time.time(); c=0
def falta(C): return [(i,x) for i,x in C.items() if not (os.path.exists(D+i+'.txt') and open(D+i+'.txt',encoding='utf-8').read()==x[1]+'|'+x[2])]
while True:
    C=json.load(open('/home/claude/puente/clips.json'))['es']; F=[y for y in falta(C) if sum(map(ord,y[0]))%n==p]
    if not F: print(p,'FIN',c,flush=True); break
    for i,(t,d,v,vel) in F:
        x=d; x=x[0].upper()+x[1:]; x=x if x[-1] in '.!?' else x+'.'
        g=sherpa_onnx.GenerationConfig(); g.sid=int(v); g.speed=vel; g.num_steps=8; g.extra={'lang':'es'}; a=S.generate(x,g); y=np.array(a.samples,dtype='float32'); sr=a.sample_rate; y=soxr.resample(y,sr,SR); s=trozos(y,hueco=9); y=normaliza(recorta(y,s[0][0],s[-1][1],antes=.07)) if s else y; sf.write(D+i+'.wav',y,SR); open(D+i+'.txt','w',encoding='utf-8').write(d+'|'+v); c+=1
        if c%100==0: print(p,c,i,round((time.time()-t0)/c,2),flush=True)
