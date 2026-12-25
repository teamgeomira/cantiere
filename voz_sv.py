"""Graba en sueco lo que falte (primera toma). voz_sv.py <parte> <partes>  → tomas/sv/<id>.wav y <id>.txt"""
import sys, os, json, time, re, warnings; warnings.filterwarnings('ignore')
sys.path[:0]=['/home/claude/voz','/home/claude/voz/sv','/home/claude/fon']
import numpy as np, soundfile as sf, soxr; from comun_sv import super3,habla; from genera_util import trozos,recorta,normaliza,SR; from res import escribe
p,n=map(int,sys.argv[1:3]); D='/home/claude/puente/tomas/sv/'; S=super3(1); t0=time.time(); c=0
def falta(C): return [(i,x) for i,x in C.items() if not (os.path.exists(D+i+'.txt') and open(D+i+'.txt',encoding='utf-8').read()==x[1]+'|'+x[2])]
while True:
    C=json.load(open('/home/claude/puente/clips.json'))['sv']; F=[y for y in falta(C) if sum(map(ord,y[0]))%n==p]
    if not F: print(p,'FIN',c,flush=True); break
    for i,(t,d,v,vel) in F:
        x=escribe(d,0); x=x[0].upper()+x[1:]; x=x if x[-1] in '.!?' else x+'.'
        y,sr=habla(S,x,int(v),vel,8); y=soxr.resample(y,sr,SR); s=trozos(y,hueco=9); y=normaliza(recorta(y,s[0][0],s[-1][1],antes=.07)) if s else y; sf.write(D+i+'.wav',y,SR); open(D+i+'.txt','w',encoding='utf-8').write(d+'|'+v); c+=1
        if c%100==0: print(p,c,i,round((time.time()-t0)/c,2),flush=True)
