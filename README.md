# Simuladores para Sistemas Informáticos · Carlos Casas

Web estática, sin servidor, que muestra el temario con sus simuladores. Está pensada para publicarse en **GitHub Pages**.

## Estructura

```
index.html              Portada (no hace falta tocarla)
css/landing.css         Estilos (tema oscuro del simulador base)
js/catalogo.js          ← CATÁLOGO: lo único que se edita para añadir contenido
js/app.js               Pinta la portada a partir del catálogo
js/scorm.js             Genera en el navegador el paquete SCORM de cada actividad
scorm/scorm_bridge.js   Puente SCORM 1.2 (se mete dentro de cada paquete)
scorm/empaquetar_scorm.py  El mismo empaquetado, por línea de comandos (opcional)
img/carrusel/           Imágenes del carrusel
temas/                  Un directorio por tema, con la teoría y las actividades
```

Dentro de cada tema los archivos siguen esta convención (solo minúsculas, sin espacios ni tildes):

```
NN_teoria_nombre.html            bloque de teoría
NN_actividad_nombre.html         actividad de un solo simulador
NN_actividad_nombre/             actividad de varios simuladores
    1_primero.html
    2_segundo.html
```

`NN` es el número de bloque. Si hay teoría y actividad con el mismo número, salen juntas en la portada.

