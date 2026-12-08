# Voces

*Detrás del cuidado, una historia.*

Experiencia narrativa web responsive para el proyecto de madres cuidadoras del grupo SINDIS.

## Cómo abrir
1. Descomprime la carpeta.
2. Abre `index.html` en un navegador moderno. Para un comportamiento más consistente, usa la extensión **Live Server** de VS Code.
3. No necesita instalar dependencias.

## Contenido real: dónde incorporarlo
- Portada: `assets/fotos/portada-madres.jpg`
- Fotos de las dos madres (retrato de cada testimonio: `testimonio-01.jpg`, `testimonio-02.jpg`) y de las dos galerías: `assets/fotos/`
- Audios: `assets/audio/testimonio-01.mp3` (María Elena), `assets/audio/testimonio-02.mp3` (Erika)
- Video: `assets/video/cuidado-01.mp4`
- Logotipos oficiales: `assets/logos/`

Los archivos multimedia no están incluidos porque deben ser materiales reales con autorización. Los nombres indicados son rutas sugeridas para reemplazar los marcadores. Hay dos galerías en el nodo Identidad (María Elena y Erika, 4 espacios cada una). Edita los botones `.gallery-item` de `index.html` para cambiar sus textos contextuales y, al incorporar fotos, asigna `background-image` en `styles.css` o reemplaza los marcadores por etiquetas `<img>` con texto alternativo real.

## Importante
- No se incluyen testimonios, fotografías documentales ni logotipos ficticios.
- Las frases del collage están identificadas como demostración.
- Antes de publicar, confirma permisos de uso de imágenes, voces y cualquier información personal, especialmente si aparecen menores.
- Los controles de audio/video funcionan al sustituir las rutas por archivos reales.
- El collage permite seleccionar, colocar, arrastrar, retirar, reiniciar, finalizar y descargar una composición PNG.

## Pantallas por nodos (archivos añadidos)
- `pantallas.css` y `pantallas.js` convierten el recorrido en 7 pantallas: Inicio, La ruta, los 4 nodos y Créditos. No modifican `styles.css` ni `script.js`.
- Navegación: solo con los enlaces del encabezado (Ruta, 4 nodos, Créditos), el logo y los enlaces internos de cada pantalla; también funciona el botón Atrás del navegador. No hay navegación por scroll, rueda, teclado ni deslizamiento.
- Para volver al scroll continuo original, quita las líneas de `pantallas.css` y `pantallas.js` en `index.html`.

## Fotos de las galerías y collage
- Para poner una foto real en una galería, agrega `data-photo="assets/fotos/archivo.jpg"` al botón `.gallery-item` correspondiente en `index.html`. Esa misma foto aparece al ampliarla y en el collage de Transformación.
- El collage tiene dos colecciones: **Fotografías** (muestra todas las fotos de las dos galerías) y **Símbolos** (los cuatro símbolos de los nodos).

## Créditos: logotipos
- `assets/logos/politecnico.png`, `sindis.png` y `yo-cuido-con-amor.svg` ya están integrados en la sección Créditos (`index.html`, bloque `.logo-slots`).
- `yo-cuido-con-amor.svg` es una versión vectorial redibujada a partir de la fotografía del Día Nacional del Cuidador; si tienes el archivo oficial, reemplázalo con el mismo nombre.
