"""Alinea con el diccionario correcto solamente (para saber dónde cae cada sonido esperado). alinea_ok.py <nombre> <lista.json>"""
import sys, json; sys.path.insert(0,'/home/claude/fon'); import audita as A
from canon import canon; from fonemas import a_mfa
A.variantes=lambda w: {tuple(a_mfa(t)):'bien' for t in canon(w)}
if __name__=='__main__':
    L=json.load(open(sys.argv[2])); S=A.corre(L,'ok_'+sys.argv[1]); json.dump(S,open(f'/home/claude/fon/ok_{sys.argv[1]}.json','w'),ensure_ascii=False); print(sys.argv[1],len(S),sum(v is None for v in S.values()))
