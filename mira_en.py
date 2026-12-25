"""Palabras inglesas que no están en el diccionario de la voz: enseña con qué sonidos las va a decir"""
import sys,json,warnings,re; warnings.filterwarnings('ignore')
from misaki import en, espeak
F=espeak.EspeakFallback(british=False); V={}
class Espia:
    def __call__(s,tk):
        r=F(tk); V.setdefault((tk.text,r[0]),cur); return r
G=en.G2P(trf=False,british=False,fallback=Espia())
C=json.load(open('/home/claude/puente/clips_todo.json'))['en']
for i,x in C.items():
    d=x[1]; d=d[0].upper()+d[1:]; d=d if d[-1] in '.!?' else d+'.'
    cur=i; G(d)
L=sorted(V.items()); print(len(L)); print(' · '.join(f'{w} /{p}/ {i}' for (w,p),i in L))
