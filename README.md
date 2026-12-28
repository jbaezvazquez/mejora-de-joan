# mejora-de-joan

## Estudio AFQT (`asvab/`)

App en español para estudiar las cuatro secciones del ASVAB que forman el AFQT. Abre `asvab/index.html` en el navegador; no hay que instalar nada.

- Las preguntas son originales, con el estilo del ASVAB. No son ítems del examen real, que son confidenciales.
- `preguntas.js` tiene las preguntas fijas; `generadores.js`, las que cambian de números; `explicaciones.js` y `lecciones.js`, las explicaciones desde cero.
- `repaso.js` tiene el repaso intenso de 7 días y los enlaces a los videos de YouTube.
- Para mostrar las 10 secciones, cambia `SOLO_AFQT` a `false` en `app.js`.
- `node asvab/prueba.js` revisa todas las preguntas.
