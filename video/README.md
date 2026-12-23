# Turno Noche: vídeo vertical (1080×1920, 45 s)

`turno-noche.mp4` es el vídeo final. Personajes, guion, marca, música y efectos son originales.
Los datos que aparecen (habitaciones, tareas, inventario) son ejemplos ficticios.

- `escena.html`: ábrelo en el navegador para ver la animación sin sonido.
- `escena.js`: textos (`CAPS`), nombre (`MARCA`), colores (`C`) y animación.
- `musica.py`: genera `musica.wav`. Requiere `numpy` y `scipy`.
- `render.js`: genera el MP4. Requiere Playwright y ffmpeg.

    python3 musica.py && node render.js

La tipografía es Bricolage Grotesque (licencia en `fonts/OFL.txt`).
