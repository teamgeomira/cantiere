"""Transcribe los audios en inglés con un reconocedor y lista los que no coinciden con su texto. revisa_en.py <parte> <partes>"""
import sys, os, json, re, time, warnings; warnings.filterwarnings('ignore'); sys.path[:0]=['/home/claude/voz','/home/claude/voz/sv']
import soundfile as sf; from comun_sv import oidor, oye, dist; from num2words import num2words
p,n=map(int,sys.argv[1:3]); D='/home/claude/puente/tomas/en/'; C=json.load(open('/home/claude/puente/clips.json'))['en']; F=f'/home/claude/puente/en_oido_{p}.json'; R=json.load(open(F)) if os.path.exists(F) else {}; A=oidor(1)
def pl(s):
    s=re.sub(r'\[([^\]]+)\]\([^)]*\)',r'\1',s.lower()).replace('résumé','resume').replace('é','e').replace('%',' percent'); s=re.sub(r'\$(\d[\d,.]*)',r'\1 dollars',s).replace(',',''); s=re.sub(r'\d+(?:\.\d+)?',lambda m: num2words(float(m[0]) if '.' in m[0] else int(m[0])),s); return re.sub(r'[^a-z]','',s)
c=0; t0=time.time()
for i,x in C.items():
    if i[-1]=='w' or sum(map(ord,i))%n!=p or not os.path.exists(D+i+'.wav'): continue
    m=os.path.getmtime(D+i+'.wav')
    if i in R and R[i][3]==m: continue
    y,sr=sf.read(D+i+'.wav',dtype='float32'); o=oye(A,y,sr); a,b=pl(x[1]),pl(o); R[i]=[round(1-dist(a,b)/max(len(a),len(b),1),2),x[0],o,m]; c+=1
    if c%200==0: json.dump(R,open(F,'w')); print(p,c,round((time.time()-t0)/c,2),flush=True)
json.dump(R,open(F,'w')); print('FIN',p,c)
