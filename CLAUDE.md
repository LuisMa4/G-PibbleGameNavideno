# CLAUDE.md — contexto para retomar "El Pibble Juego Navideño"

Regalo web de navidad del usuario (LuisMa4) para su enamorada. Nació como copia del juego del segundo aniversario (repo privado `LuisMa4/G-PibbleJuego`), adaptado a navidad. HTML, CSS y JS puro, sin build: `index.html` + `styles.css` + `script.js`. Repo: https://github.com/LuisMa4/G-PibbleGameNavideno (rama `main`, historial nuevo: no se trajo el del juego del aniversario, así sus fotos de los niveles quitados no quedan en este repo). Los avatares del perfil (`img/avatars/`) son fotos de ella: no enviarlas a servicios externos ni publicar el sitio sin que el usuario lo pida.

## Cómo trabajar con este usuario

- Escribe en **español** y de forma informal. Responder en español.
- **Ejecutar sin pedir confirmación** y llevar una **cola**: manda pedidos nuevos mientras trabajas. Anotarlos, terminar lo actual y atenderlos en orden. Lo pidió explícitamente.
- Al terminar cada pedido: correr las pruebas, **commit + push a `main`**. Firmar como `-c user.name="LuisMa4" -c user.email="luismaespinozar@gmail.com"` y cerrar el mensaje con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. El usuario pidió "subir todo" al repo.
- Manda bocetos dibujados a mano (rejillas, etc.) y fotos pegadas en el chat. **Las imágenes pegadas no llegan al disco**: pedirle la ruta o buscarlas en `%USERPROFILE%\Downloads` (las de WhatsApp se llaman `WhatsApp Image <fecha>.jpeg`; ordenar por fecha).
- **Nada de emojis en la interfaz** (lo pidió). Adornos con CSS, SVG o las imágenes de pibbles. El ":)" del texto de la intro es suyo y se queda.
- Prefiere que ella no vea herramientas de prueba: todo lo de prueba va detrás de `?prueba`.
- Copia sus textos tal cual (mensajes cariñosos con letras repetidas: "amorcitoo", "masss", "tlupliii"). Solo corregir erratas obvias en rótulos, y avisarle.
- Verificar con evidencia (pruebas y capturas) antes de decir que algo funciona; le importa que no haya bugs.

## Recorrido de pantallas (`<section class="screen">` en index.html)

`#screen-gift` (regalo de navidad dibujado en SVG: se **desliza** el mouse o el dedo encima, la tapa se va levantando y brilla; al llenarse la barra sale volando la tapa → "¡Feliz Navidad Amorr!!" + serpentinas) → `#screen-intro` (negro, máquina de escribir con el texto del usuario en `INTRO_TEXT`: "Perdóname amorcito... / Pensé que tu regalo llegaría a tiempo, pero deben crucificar a Olva... / Sin embargo... te preparé esta sorpresita para que la puedas jugar unos minutitos al menos :)") → `#screen-title` ("El Pibble Juego Navideño", botón *Iniciar juego*) → `#screen-profile` (solo la 1.ª vez: nombre + 1 de 6 fotos) → `#screen-levels` (mapa con 3 niveles que se desbloquean uno por uno) → nivel → `#screen-done` → vuelve al mapa con la animación de desbloqueo. `#screen-soon` ("Este regalo todavía se está envolviendo") es para niveles sin juego todavía.

- **Colores**: fondo general **rojo** con puntitos blancos; botones **verdes**; detalles dorados y blancos. Las pantallas de juego (`WINTER_SCREENS`: Wordle, final de la pancita y "pronto") ponen `body.winter`: cielo **celeste**, piso de nieve (`#snow-floor`) y copos cayendo en un canvas (`Snow.start/stop`, solo corre en esas pantallas). La pantalla de revivir sigue negra.
- **Pibbles navideños**: `img/navidad/n1..n6.png` (`PIBBLES`), bajados de los links que mandó el usuario, con el fondo quitado (n1 es una foto real: va recortada en círculo con borde blanco). Suben por los costados en los juegos, salen en la portada (n3, n5), junto al nivel actual del mapa (n2), en la introducción del Wordle (n1, n4, n6) y en "nivel completado" (n5).
- **Nivel 1, Wordle** (`#screen-wordle`, módulo `Wordle`): palabras `PIBBLE YEAY, REGALOS, SABRINA, FORTNITE, FAMILIA`. **Un espacio en la palabra** se dibuja como una columna angosta (`.tile-gap`) y no se escribe: se juega con `answerOf(i)` (la palabra sin espacios) y las letras saltan el hueco solas. Con 9 o más letras el tablero usa `.board.long` (letras más chicas). **Nunca revela la palabra.** Mensajes por palabra en `SWEET_WINS` (los mismos del juego anterior).
  - Al empezar una partida **nueva** sale la introducción `#w-intro` ("Ayuda a los pibbles a conocer las cosas importantes de navidad", botón *¡Vamos!*, también con Enter); mientras está abierta el teclado no escribe. Con partida guardada no aparece. El botón *Niveles* queda por encima de la introducción (`z-index`), para poder volver.
  - **Sistema de vidas** (`#screen-revive`, módulo `Revive`), igual que antes: al llenar los 6 intentos sin acertar hay que sobarle la belly al pibble en 8 s (`REVIVE_TIME_MS`); si no, sale `img/pibble-explota.mp4` (video local, no enlazar a YouTube). En ambos casos la palabra vuelve a empezar desde la fila 0. Para vaciar el `<video>` usar `removeAttribute('src')` + `load()`, no `video.src = ''`.
  - **Final** (`#screen-finale`, módulo `Finale`): tras la 5.ª palabra sale "¡Arriba, lo lograste, sobémosle la belly al pibble!" con `img/pibble-revive.png` para sobar (sin tiempo, `FINALE_DISTANCE`); al llenarse, confeti y `levelComplete`. Si sale o recarga a mitad, la partida guardada queda en `word === WORDS.length` y al volver al nivel aparece otra vez el final. `LEVELS[0].stop` corta también el final (`Finale.stop`).
- **Nivel 2, El emoliente de Pompompurin** y **Nivel 3, Plunke reparte regalos**: todavía **sin juego** (no tienen `play`, muestran `#screen-soon`). Idea del usuario: en uno, Pompompurin sirve emoliente a varios clientes; en el otro, Plunke (un perrito superhéroe) reparte regalos a los pibbles. Falta que el usuario cuente cómo se juegan.
- Se quitaron a pedido del usuario los niveles del aniversario (grid, momentos, conexiones, quiz) y el cofre con la carta.
- Mapa de niveles: en pantallas anchas va en **fila horizontal en zigzag**; en celular, en columna, con scroll automático al nivel actual.
- `?reset` se quita de la dirección con `history.replaceState` después de usarse.
- Las animaciones con `await` fuera de los niveles (desbloqueo en el mapa, apertura del regalo) se cancelan al cambiar de pantalla (`unlockToken`, `introSkipped`). Las partidas guardadas se **validan** al cargar; si no calzan (por ejemplo, porque cambiaron las palabras), se descartan.
- Perfil: chip **arriba a la derecha**. Botón *Niveles* (`.btn-back`) arriba a la izquierda en los juegos.
- Los pibbles laterales (`#hearts-bg`) solo se ven durante un nivel (clase `body.show-pibbles`).

## Arquitectura de script.js

- La configuración va arriba: `WORDS`, `PET_DISTANCE` (sobar el regalo), `MAX_TRIES`, `BELLY_*`/`REVIVE_*` (vidas), `FINALE_*` (pancita final), `PIBBLES`, `SWEET_WINS`, `TEST_MODE`, `SKIPPABLE_SCREENS`, `INTRO_SCREENS`, `PROFILE_SCREENS`, `WINTER_SCREENS`, `AVATARS`. El texto de la intro está en `INTRO_TEXT` (junto a `startIntro`).
- `showScreen(id)`: marca `inert` las pantallas ocultas y quita el foco (**clave**: si no, Enter "pulsa" botones de otras pantallas). También muestra u oculta el chip de perfil, los botones de prueba y el modo invierno (nieve).
- `LEVELS[]`: `{ name, screen, play, stop, doneTitle, doneSub }`. El mapa (`Levels`), los candados, el caminito SVG y el desbloqueo se generan desde aquí.
- localStorage con claves **`pibblenavidad-*`** (`-perfil`, `-progreso`, `-partida`), distintas a las del juego del aniversario para que no se pisen si los abre en el mismo navegador. `?reset` borra las tres.
- `LevelSave` (por índice de nivel): **la partida en curso se guarda en cada cambio**. Wordle guarda `{word, history, row, typing}`. Se guarda **antes** de las animaciones. `levelComplete(i)` lo borra. En el mapa, un nivel con partida guardada dice **Continuar**.
- Los módulos con `await` usan un contador **`session`**: `start()` y `stop()` lo incrementan y cada `await` lo revisa. Mantener este patrón en niveles nuevos.
- `Confetti`: canvas con `rain(ms)`, `burst(x, y, n)` y `stop()`. `Snow`: canvas de copos con `start()`, `stop()` y `running()`.

### Agregar un nivel (por ejemplo, Pompompurin o Plunke)
1. Crear `<section id="screen-x" class="screen">` con un `.btn-back`.
2. Escribir un módulo con `start()` y `stop()` y el patrón `session`. Guardar su estado con `LevelSave.set(i, …)` en cada cambio y restaurarlo en `start()`. Al terminar, `levelComplete(Levels.current())`.
3. Ponerle `screen`, `play` y `stop` a su entrada de `LEVELS`, y agregar su pantalla a `SKIPPABLE_SCREENS`, `PROFILE_SCREENS` y `WINTER_SCREENS` (fondo celeste con nieve).
4. Agregar pruebas en `tools/test_game.mjs`.

## Estilos

- `styles.css` creció **añadiendo bloques al final**: lo de abajo sobrescribe lo de arriba. El **tema navideño** es el bloque "TEMA NAVIDEÑO" del final (redefine las variables de `:root`: `--pink`/`--pink-deep` ahora son rojos, `--green*`, `--gold`). Al cambiar algo, buscar todas las reglas del selector.
- En pantallas rojas el texto es blanco (`--text: #fff`); en `body.winter` pasa a azul oscuro (`#17324d`). Lo que va sobre fondo blanco (campo del perfil, chip) tiene su color oscuro propio.
- Fuentes: Pacifico (títulos tipo sticker con `-webkit-text-stroke` blanco y `paint-order: stroke fill`) y Quicksand.
- Alturas: el tablero del Wordle usa `calc((100dvh - 340px) …)`. Verificar siempre en 1366×768 (área útil de unos 673 px de alto) y en celular de 360 px de ancho con "PIBBLE YEAY" (10 letras).

## Verificación (obligatoria antes de commit)

```
node tools/test_game.mjs index.html
```

- Abre Chrome headless (`C:/Program Files/Google/Chrome/Application/chrome.exe`) por CDP, sin dependencias (Node 22+). Juega todo el recorrido con teclado y mouse reales: abrir el regalo, la intro, perfil, introducción del Wordle, las 5 palabras (espacio de PIBBLE YEAY, repetidas, Ñ, vidas y video), el final de la pancita (también recargando a mitad), desbloqueos, "pronto", `?prueba`, `?reset`, salir a mitad de partida, tamaños de laptop y celular con cada largo de palabra, y que no haya errores de JS.
- Guarda capturas en `tools/shots/` (ignoradas por git). **Mirarlas** con Read para revisar el diseño.
- Última corrida: **178/178**.
- Para filtrar la salida: `| Select-String "FAIL|pruebas"`.

## Trampas del entorno (Windows, PowerShell 5.1)

- **No reescribir archivos con `Get-Content`/`Set-Content`** en PS 5.1: los lee como ANSI y destroza las tildes ("Ã­"). Para editar, usar Edit/Write o Python con `encoding="utf-8"`. `Add-Content -Encoding utf8` sirve para **añadir** CSS al final.
- Mensajes de commit con comillas o varias líneas: usar varios `-m` sin comillas dobles internas, o `git commit -F archivo`. Las comillas dobles dentro de un here-string rompen los argumentos.
- Python: `python -I` no ve los paquetes del usuario (como PIL); para scripts propios usar `python` sin `-I`. Pillow está instalado; no hay `rembg`.
- Al quitar el fondo de imágenes se usó un relleno desde los bordes con tolerancia al blanco (conserva los blancos interiores).
- No hay `ffmpeg` ni `yt-dlp` instalados por defecto. `yt-dlp` se instala con `python -m pip install --user yt-dlp`. YouTube ya no entrega formatos progresivos (video+audio juntos) para videos cortos, así que hace falta `ffmpeg` para mezclarlos: en vez de instalarlo en el sistema, se bajó el build portátil de `https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip`, se descomprimió en una carpeta temporal y se le pasó la ruta a `yt-dlp` con `--ffmpeg-location`. El video que se usa en el juego **no debe enlazar a YouTube**: se descarga y se guarda en `img/` (el usuario lo pidió explícitamente para la pantalla de "el pibble explotó").
- Los avisos de git "LF will be replaced by CRLF" son normales.

## Pendiente / ideas abiertas

- Los juegos 2 (Pompompurin y el emoliente) y 3 (Plunke reparte regalos): falta que el usuario explique cómo se juegan.
- No hay final del juego completo (antes era el cofre con la carta); si el usuario quiere una carta de navidad, se puede reusar esa idea.
- **TEMPORAL**: `TEST_MODE` también se activa solo en `localhost`/`127.0.0.1`. Quitar esa condición cuando lo pida.
- Antes de entregárselo: abrir con `?reset` en el dispositivo de ella para empezar de cero.
