# Puente

App para aprender sueco e inglés desde el español, de A1 a C1: 50 unidades, 2500 palabras con frase y voz, repaso adaptado a cada persona, gramática, historias, diccionario y uso sin conexión.

La página publicada es esta misma carpeta (rama `gh-pages`). No hace falta compilar nada: son archivos estáticos.

- `index.html`, `estilo.css`, `js/`: la app.
- `datos/`: palabras, frases, historias, gramática e índice del audio.
- `audio/<idioma>/<lección>.mp3`: las grabaciones de cada lección en un solo archivo; `datos/indice.json` dice dónde empieza cada una.
- `sw.js`: uso sin conexión. Lleva la lista de archivos y la versión, así que cambia en cada publicación.

El progreso de cada persona se guarda solo en su propio aparato.

## Créditos

- Voces sintéticas: Supertonic 3 (sueco y español) y Kokoro (inglés).
- Letra: Familjen Grotesk (licencia SIL OFL 1.1).
- Iconos: Phosphor (licencia MIT).
- Repaso espaciado: algoritmo FSRS 5.
