"""Convierte la transcripción del léxico (WS-SAMPA) a los fonemas que entienden las voces Piper (IPA de espeak) y a los del alineador (MFA)."""
import re, sys
sys.path.insert(0,'/home/claude/fon')
V={'i:':'iː','I':'ɪ','u0':'ɵ','}:':'ʉː','a':'a','A:':'ɑː','a:':'aː','u:':'uː','U':'ʊ','E:':'ɛː','{:':'æː','E':'ɛ','{':'æ','au':'aʊ','y:':'yː','Y':'ʏ','e:':'eː','e':'ɛ','2:':'øː','9:':'œː','2':'œ','9':'œ','o:':'oː','O':'ɔ','@':'ə','eu':'ɛʊ'}
C={'p':'p','b':'b','t':'t','rt':'ʈ','m':'m','n':'n','d':'d','rd':'ɖ','k':'k','g':'ɡ','N':'ŋ','rn':'ɳ','f':'f','v':'v','C':'ɕ','rs':'ʂ','r':'r','l':'l','s':'s','x':'ɧ','h':'h','rl':'ɭ','j':'j','w':'w','S':'ʃ'}
# alineador: sin schwa ni æ, dentales marcadas
M=dict(V); M.update({'æː':'ɛː'}); 
def a_ipa(t):
    """'"" g r E: v . m a . % x i: n' → lista de fonemas con acento delante de la vocal."""
    o=[]; ac=''
    for s in t.split():
        if s in ('"','""'): ac='ˈ'
        elif s=='%': ac='ˌ'
        elif s in ('.','|'): pass
        elif s in V: o+=([ac] if ac else [])+[V[s]]; ac=''
        elif s in C: o.append(C[s])
        else: raise ValueError(s)
    return o
def a_mfa(t):
    o=[]
    for s in t.split():
        if s in ('"','""','%','.','|'): continue
        x=V.get(s) or C[s]; o+=[{'æː':'ɛː','æ':'ɛ','ə':'ɛ','œː':'øː','aː':'ɑː','d':'d̪','t':'t̪','n':'n̪','l':'l̪','s':'s̪','v':'ʋ','ʃ':'ʂ'}.get(x,x)] if x not in ('aʊ','ɛʊ') else ({'aʊ':['a','ɵ'],'ɛʊ':['ɛ','ɵ']}[x])
    return o
