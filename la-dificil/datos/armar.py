# junta todo en preguntas.js y revisa el formato
import json,random,re,sys,collections
sys.path.insert(0,'.');from tablas import *
R=random.Random(1810);C=['deportes','geografia','television','historia','random','ciencia'];Q={c:[] for c in C};bad=[]
for c in C:
    for l in open(c+'.txt').read().splitlines():
        if not l.strip():continue
        p=l.split('|')
        if len(p) not in(5,6) or not p[0].endswith(('?','..."?')) or len(set(x.lower() for x in p[1:5]))<4 or max(map(len,p[1:5]))>62 or len(p[0])>125:bad.append((c,l))
        Q[c].append(p[:6])
def d(r,pool,no=()):
    o=[x for x in dict.fromkeys(pool) if x!=r and x not in no];return R.sample(o,3)
pv=list(CAP)+['Córdoba','Salta','San Juan','San Luis','La Rioja'];caps=list(CAP.values())
for a,b in CAP.items():
    if a in b or b in a:continue
    if not any(f'De qué provincia es capital {b}' in x[0] or f'es capital de {a}' in x[0] for x in Q['geografia']):
        Q['geografia'].append([f'¿Cuál es la capital de {a}?',b]+d(b,caps))
for a,b in CIU.items():Q['geografia'].append([f'¿En qué provincia está {a}?',b]+d(b,pv))
for a,b in PRE.items():Q['historia'].append([f'¿Quién asumió la presidencia en {b}?',a]+d(a,PRE))
for a,b in CLU.items():Q['deportes'].append([f'¿Con qué barrio porteño se identifica a {a}?',b]+d(b,CLU.values()))
for a,b in CL2.items():Q['deportes'].append([f'¿De qué provincia es el club {a}?',b]+d(b,pv))
for a,b in OBR.items():Q['random'].append([f'¿Quién escribió "{a}"?',b]+d(b,OBR.values()))
G=[{'Soda Stereo','Gustavo Cerati'},{'Charly García','Sui Generis','Serú Girán'},{'Los Abuelos de la Nada','Andrés Calamaro','Charly García'},{'Sumo','Divididos'}]
for a,b in CAN.items():Q['random'].append([f'¿Quién canta "{a}"?',b]+d(b,CAN.values(),set().union(*[g for g in G if b in g])))
for a,y in ANO.items():
    s=set()
    while len(s)<3:
        z=y+R.choice([-1,1])*R.randint(3,16)
        if z<2026 and all(abs(z-k)>2 for k in s):s.add(z)
    Q['historia'].append([f'¿En qué año {a}?',str(y)]+[str(z) for z in s])
dup=[k for k,n in collections.Counter(re.sub(r'\W','',q[0].lower()) for c in C for q in Q[c]).items() if n>1]
print({c:len(Q[c]) for c in C},'total',sum(map(len,Q.values())),'mal',bad,'repetidas',dup)
open('../preguntas.js','w').write('// Banco de preguntas: [pregunta, correcta, otra, otra, otra, dato opcional]\nconst PREGUNTAS='+json.dumps(Q,ensure_ascii=False,separators=(',',':')).replace('],[','],\n[')+';\n')
