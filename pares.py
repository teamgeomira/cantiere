"""Parejas de palabras que un hispanohablante confunde → web/datos/pares.json {idioma:[[[palabra,significado],[palabra,significado],explicación],…]}"""
import json
SV='''vila|descansar|villa|casa con jardín|Una sola l alarga la vocal: «viila». Con dos l, la vocal es corta: «vil-la».
glas|vidrio, vaso|glass|helado|«Glaas» lleva la a larga y oscura. «Glass» la lleva corta y clara.
tak|techo|tack|gracias|«Taak» con a larga es techo. «Takk» con a corta es gracias.
ful|feo|full|lleno|«Füül» con vocal larga es feo. «Full» con vocal corta es lleno.
väg|camino|vägg|pared|La g doble acorta la vocal: «vegg».
hat|odio|hatt|sombrero|«Jaat» con a larga, «jatt» con a corta.
mat|comida|matt|sin brillo|«Maat» con a larga es comida.
sil|colador|sill|arenque|«Siil» larga, «sill» corta.
kal|calvo, pelado|kall|frío|«Kaal» larga, «kall» corta.
bok|libro|bock|macho cabrío|«Buuk» suena casi como u larga. «Bock» es una o corta.
byta|cambiar|bita|trozo de, en compuestos; morder se dice «bita»|La y se dice como una i con los labios redondos.
hus|casa|hos|en casa de|La u sueca se dice adelantada, entre u e i. La o de «hos» suena como nuestra u.
mus|ratón|mos|puré|«Müüs» con u sueca. «Muus» con o sueca.
ny|nuevo|nu|ahora|La y tiene la lengua muy adelante. La u es algo más cerrada, con los labios juntos.
rum|habitación|rom|ron|«Rum» lleva u corta. «Rom» lleva o corta y abierta.
lön|salario|län|provincia|La ö se dice con labios redondos. La ä, con los labios abiertos.
hör|oye|här|aquí|«Jöör» con labios redondos, «jäär» con labios abiertos.
öl|cerveza|ål|anguila|La ö está entre o y e. La å larga es una o cerrada.
mål|meta|mal|polilla|«Mool» con å, «maal» con a oscura.
skön|agradable|kön|género, sexo|Sk ante ö sopla desde atrás, casi como nuestra j. K ante ö es una «sh» suave.
skära|cortar|kära|querida|Sk ante ä suena casi como nuestra j. K ante ä, «sh» suave.
stjärna|estrella|kärna|núcleo|Stj suena casi como nuestra j. K ante ä, «sh» suave.
kjol|falda|sol|sol|Kj es una «sh» suave. S es siempre una s.
barn|niño|ban|vía, pista|R y n se funden en un solo sonido, con la lengua hacia atrás.
fort|rápido|fot|pie|«Fort» lleva la vocal corta y r con t fundidas. «Foot», vocal larga.
vän|amigo|ven|vena|«Venn» corta y abierta, «veen» larga y cerrada.
gul|amarillo|kul|divertido|G con voz, k con un golpe de aire.
lus|piojo|ljus|luz|En «ljus» la l no se dice: «yüüs».'''
EN='''ship|barco|sheep|oveja|La i de «ship» es corta y relajada. En «sheep» es larga y tensa.
live|vivir|leave|irse|«Liv» corta, «liiv» larga.
sit|sentarse|seat|asiento|«Sit» corta, «siit» larga.
fill|llenar|feel|sentir|«Fil» corta, «fiil» larga.
hit|golpear|heat|calor|«Jit» corta, «jiit» larga.
full|lleno|fool|tonto|La u de «full» es corta y relajada. En «fool» es larga.
pull|tirar de|pool|piscina|«Pul» corta, «puul» larga.
cat|gato|cut|cortar|En «cat» la boca se abre entre a y e. En «cut» es una a corta y central.
hat|sombrero|hut|cabaña|«Hat» con la boca muy abierta. «Hut» con una a corta y central.
cap|gorra|cup|taza|«Cap» con la boca muy abierta. «Cup» con una a corta y central.
bad|malo|bed|cama|«Bad» con la boca abierta, entre a y e. «Bed» con una e normal.
man|hombre|men|hombres|El singular lleva la boca abierta. El plural, una e normal.
pan|sartén|pen|bolígrafo|«Pan» con la boca abierta. «Pen» con una e normal.
boat|barco|bought|compró|«Bout» termina en u. «Bought» es una o abierta y fija.
work|trabajar|walk|caminar|En «work» la vocal es casi una e con r. En «walk» es una o abierta y la l no suena.
berry|baya|very|muy|La v se dice con los dientes sobre el labio y vibra.
boat|barco|vote|votar|B junta los labios. V apoya los dientes en el labio.
think|pensar|sink|hundirse|Th se dice con la lengua entre los dientes, como la z de España.
three|tres|tree|árbol|Th deja pasar el aire. T lo corta.
thin|delgado|tin|estaño, lata|Th deja pasar el aire. T lo corta.
they|ellos|day|día|Th suave, como la d de «cada». D firme, como la de «dedo».
share|compartir|chair|silla|Sh es un soplo continuo. Ch empieza con un golpe.
shop|tienda|chop|picar, cortar|Sh es un soplo continuo. Ch empieza con un golpe.
wash|lavar|watch|reloj|Sh sopla al final. Tch termina con un golpe.
yet|todavía|jet|avión a reacción|Y es una i rápida. J empieza con un golpe, como «dch».
rice|arroz|rise|subir|S sin voz alarga menos la vocal. En «rise» vibra como un zumbido.
ice|hielo|eyes|ojos|«Ice» termina en s. «Eyes» termina con un zumbido.
bear|oso|beer|cerveza|«Ber» con e abierta. «Bir» con i.
want|querer|won't|no, en futuro|«Want» con una a oscura. «Won't» con «ou».
thirteen|trece|thirty|treinta|En «thirteen» la fuerza va al final. En «thirty», al principio.'''
R={}
for l,t in (('sv',SV),('en',EN)):
    R[l]=[]
    for x in t.split('\n'): a,b,c,d,e=x.split('|'); R[l].append([[a,b],[c,d],e])
R['sv'][10]=[['byta','cambiar'],['bita','morder'],'La y se dice como una i, pero con los labios redondos.']
for x in R['sv']:
    if (x[0][0],x[1][0]) in {('ful','full'),('gul','kul')}: x.append(1)   # la voz no las distingue bien: no se preguntan
json.dump(R,open('/home/claude/puente/web/datos/pares.json','w'),ensure_ascii=False,separators=(',',':')); print({l:len(x) for l,x in R.items()})
