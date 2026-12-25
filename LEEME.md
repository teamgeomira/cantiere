# Puente: material para seguir ampliándola

La app publicada está en la rama `gh-pages`. Aquí está todo lo que hace falta para cambiarla: textos, programas y pruebas. Los audios no están; se vuelven a grabar con los programas de `voz/` y `fon/`.

## Qué hay

| Carpeta | Contenido |
| --- | --- |
| `contenido/` | 2500 palabras en 50 unidades. Una línea por palabra: español, sueco, inglés y una frase en cada idioma, separados por barras. |
| `textos/` | Historias y gramática. |
| `web/` | La app: `index.html`, `estilo.css`, `js/`, iconos y letra. `web/datos/` lo generan los programas. |
| `pruebas/` | Un robot que usa la app como una persona y avisa de fallos. |
| `fon/` | Control de la pronunciación sueca: cómo hay que escribirle cada palabra a la voz (`res.py`), pronunciación de referencia (`canon.py`) y medida de cada audio (`mide.sh`). |
| `voz/` | Funciones comunes de las voces. |

## Cambiar palabras o textos

1. Edita `contenido/`, `textos/`, `notas.txt` o `iconos.txt`.
2. `python3 compila.py` comprueba el contenido.
3. `python3 historias.py; python3 gramatica.py; python3 cifras.py; python3 pares.py`
4. `python3 enriquece.py` añade formas, lectura, iconos y notas.
5. `python3 clips.py a1 a2 b1 b2 c1` prepara la lista de audios. `voz_sv.py`, `voz_en.py` y `voz_es.py` graban solo los que faltan o han cambiado.
6. `python3 empaqueta.py a1 a2 b1 b2 c1` crea `dist/`, que es lo que se publica en `gh-pages`.

No cambies el orden de las unidades, lecciones y palabras: el progreso de cada persona se guarda por posición. `a10110` es nivel A1, unidad 01, lección 1, palabra 0. Para corregir una palabra, cámbiala en su sitio.

## Pronunciación sueca

`fon/mide.sh <nombre> <lista>` compara cada audio con el diccionario, sonido por sonido. `revisa_sv.py nota` guarda la mejor toma, `plan` prepara tomas nuevas para lo dudoso y `gen` las graba. Lo aprendido se guarda en `fon/res.py`: por ejemplo, para que diga bien «hon» hay que escribirle «hoon».

## Voces y diccionarios

Supertonic 3 (sueco y español), Kokoro (inglés), Montreal Forced Aligner con el modelo sueco, y los diccionarios Braxen y NST.
