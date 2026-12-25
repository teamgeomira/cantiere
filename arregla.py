"""arregla.py <archivo>: aplica correcciones de una lista «viejo => nuevo» leída por la entrada; cada «viejo» debe estar una sola vez."""
import sys
f=sys.argv[1]; s=open(f,encoding='utf-8').read(); n=0
for l in sys.stdin.read().split('\n'):
    if not l.strip(): continue
    a,b=l.split(' => '); c=s.count(a)
    if c!=1: print('¡OJO!',c,'veces:',a[:90]); continue
    s=s.replace(a,b); n+=1
open(f,'w',encoding='utf-8').write(s); print(f,n,'cambios')
