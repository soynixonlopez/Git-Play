# Mascot images (GitBot)

En esta carpeta puedes colocar imágenes personalizadas del GitBot si lo deseas.

Por defecto, el juego dibuja al GitBot con **SVG inline** en `script.js` (funciones `gitbotStage1()` a `gitbotStage5()`), así que no es necesario ningún archivo aquí para que el juego funcione.

Si quieres usar tus propias imágenes:
- Añade archivos como `gitbot-1.png`, `gitbot-2.png`, etc.
- En `script.js`, en `renderGitBot()`, puedes cambiar la lógica para usar `<img src="mascot-images/gitbot-1.png">` en lugar del SVG según la etapa.
