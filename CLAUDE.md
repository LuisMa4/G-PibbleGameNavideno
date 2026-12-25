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

`#screen-gift` (regalo de navidad dibujado en SVG: se **desliza** el mouse o el dedo encima, la tapa se va levantando y brilla; al llenarse la barra sale volando la tapa → "¡Feliz Navidad Amorr!!" + serpentinas) → `#screen-intro` (negro, máquina de escribir con el texto del usuario en `INTRO_TEXT`: "Perdóname amorcito... / Pensé que tu regalo llegaría a tiempo, pero deben crucificar a Olva... / Sin embargo... te preparé esta sorpresita para que la puedas jugar unos minutitos al menos :)") → `#screen-title` ("El Pibble Juego Navideño", botón *Iniciar juego*) → `#screen-profile` (solo la 1.ª vez: nombre + 1 de 6 fotos) → `#screen-levels` (mapa con 3 niveles que se desbloquean uno por uno) → nivel → `#screen-done` → vuelve al mapa con la animación de desbloqueo. Al terminar el nivel 3 no sale `#screen-done` sino el **final** `#screen-xmas` (ver abajo). `#screen-soon` ("Este regalo todavía se está envolviendo") queda para niveles sin `play` (ahora ninguno).

- **Colores**: fondo general **rojo** con puntitos blancos; botones **verdes**; detalles dorados y blancos. Las pantallas de juego (`WINTER_SCREENS`: Wordle, pancita, emoliente, Super Splunke, "pronto" y el final) ponen `body.winter`: cielo **celeste**, piso de nieve (`#snow-floor`) y copos cayendo en un canvas (`Snow.start/stop`, solo corre en esas pantallas). La pantalla de revivir sigue negra.
- **Pibbles navideños**: `img/navidad/n1..n6.png` (`PIBBLES`), bajados de los links que mandó el usuario, con el fondo quitado (n1 es una foto real: va recortada en círculo con borde blanco). Suben por los costados en los juegos, salen en la portada (n3, n5), junto al nivel actual del mapa (n2), en la introducción del Wordle (n1, n4, n6) y en "nivel completado" (n5).
- **Nivel 1, Wordle** (`#screen-wordle`, módulo `Wordle`): palabras `PIBBLE YEAY, REGALOS, SABRINA, FORTNITE, FAMILIA`. **Un espacio en la palabra** se dibuja como una columna angosta (`.tile-gap`) y no se escribe: se juega con `answerOf(i)` (la palabra sin espacios) y las letras saltan el hueco solas. Con 9 o más letras el tablero usa `.board.long` (letras más chicas). **Nunca revela la palabra.** Mensajes por palabra en `SWEET_WINS` (los mismos del juego anterior).
  - Al empezar una partida **nueva** sale la introducción `#w-intro` ("Ayuda a los pibbles a conocer las cosas importantes de navidad", botón *¡Vamos!*, también con Enter); mientras está abierta el teclado no escribe. Con partida guardada no aparece. El botón *Niveles* queda por encima de la introducción (`z-index`), para poder volver.
  - **Sistema de vidas** (`#screen-revive`, módulo `Revive`), igual que antes: al llenar los 6 intentos sin acertar hay que sobarle la belly al pibble en 8 s (`REVIVE_TIME_MS`); si no, sale `img/pibble-explota.mp4` (video local, no enlazar a YouTube). En ambos casos la palabra vuelve a empezar desde la fila 0. Para vaciar el `<video>` usar `removeAttribute('src')` + `load()`, no `video.src = ''`.
  - **Final** (`#screen-finale`, módulo `Finale`): tras la 5.ª palabra sale "¡Arriba, lo lograste, sobémosle la belly al pibble!" con `img/pibble-revive.png` para sobar (sin tiempo, `FINALE_DISTANCE`); al llenarse, confeti y `levelComplete`. Si sale o recarga a mitad, la partida guardada queda en `word === WORDS.length` y al volver al nivel aparece otra vez el final. `LEVELS[0].stop` corta también el final (`Finale.stop`).
- **Nivel 2, El emoliente de Pompompurin** (`#screen-emoliente`, módulo `Emoliente`): Pompompurin, el **"perrito Flan"** (el usuario pidió que se diga así siempre, nunca solo "Flan"), se lastimó su manito y ella lo ayuda a servir emolientes a 5 pibbles para que vuelva a casa a pasar la navidad con su flaquita (idea del usuario; los textos de la historia, los pedidos y los "gracias" los escribió Claude y el usuario puede cambiarlos).
  - Partida nueva: la historia en 3 pantallas (`EMOLIENTE_STORY`, overlay `#em-story`, botón *Siguiente* / *¡Ayudemos al perrito Flan!*). Luego llega rodando el **carrito** (SVG inspirado en la foto que mandó el usuario: toldo a rayas azul y blanco con borde ondulado, letrero "Emolientes Perrito Flan", cuerpo azul oscuro con ribete blanco, rueda de madera de rayos que gira, manijas, olla con vapor). Detrás del mostrador va la **foto del perrito Flan** (`<image id="em-flan">`): `img/flan/flan-herido.png` (Pompompurin triste, la que mandó "para cuando esté lastimado"; también en la historia) mientras se juega y `img/flan/flan-feliz.png` (el peluche, "para cuando gane") en el final, que además sale en el globo (`#em-flan-happy`). Las dos van recortadas en círculo con borde blanco (el peluche es crema sobre fondo claro y no se puede separar bien del fondo). `setFlanHappy()` cambia entre ellas.
  - Llegan los pibbles de uno en uno desde la izquierda (`EMOLIENTE_ORDERS`: imagen, lo que dice, ingredientes en orden y su "gracias"). El globo `#em-bubble` muestra el pedido como fichas numeradas. Ella toca los ingredientes **en orden empezando por el vaso** (7 botones de `EMOLIENTE_INGREDIENTS`, también con las teclas 1 a 7). Si se equivoca: el botón tiembla y avisa ("Primero el vaso" / "Ups, ese no va ahora"), sin castigo. El vaso aparece en el mostrador y se llena por capas de colores; con el emoliente echa vapor.
  - Al completar el pedido, el vaso vuela solo hasta el pibble, el pibble da las gracias, salta y se va. A los 5: el perrito Flan agradece (`EMOLIENTE_END`), botón *¡Feliz navidad, perrito Flan!* → el carrito se va rodando a la derecha → nivel completado.
  - Guarda `{served, step}` (se guarda antes de las animaciones; `served === 5` = falta el final). En este nivel no suben pibbles por los costados (`sidePibbles: false` en `LEVELS`), porque los pibbles son los clientes. *Saltar nivel* (modo prueba) sirve el pedido actual de golpe.
  - Los overlays de introducción (`#w-intro`, `#em-story`) van con `z-index: 5`, debajo del botón *Niveles* (`z-index: 6`): si no, lo tapan y no se puede volver al mapa (pasó dos veces).
- **Nivel 3, Super Splunke reparte regalos** (`#screen-splunke`, módulo `Splunke`): juego tipo "volar esquivando" en un `<canvas>` (`#sp-canvas`). Coordenadas propias: **600 unidades de alto** y el ancho que dé la pantalla (`W`); la vereda empieza en `GY = 540`. Idea del usuario; los textos de la historia y los "gracias" los escribió Claude.
  - **Super Splunke** es un dibujo a lápiz del usuario (foto original en `img/avatars/SuperSplunke.jpeg`, dice "SUPER STLUPLE" pero se llama **Super Splunke**). Recortado a `img/splunke/splunke.png`: trazos detectados contra el papel, cerrados con dilatación, huecos rellenados, la cabeza completada con un polígono a mano y las nubes borradas; el lápiz se oscureció con un ajuste de niveles. En el juego se dibuja con sombra oscura para que resalte.
  - Se toca el escenario (o espacio / flecha arriba) y sube (`FLAP`); la gravedad lo baja. Antes del primer toque flota esperando ("Toca para volar"). El techo y el piso **no** hacen daño.
  - 3 pibbles (`SPLUNKE_STAGES`): los dos primeros con obstáculos que vienen por la calle (los que mandó el usuario, sin fondo, en `img/splunke/`: gato negro, shampoo Fresh Can, abeja enojada; y **barreras** dibujadas en el canvas, a rayas rojas y blancas). Las abejas vuelan y suben y bajan; en el pibble 2 hay "combos" (obstáculo en el piso con abeja encima dejando siempre un hueco de 215–245). Al acabar el tiempo llega el pibble con una banderita; Super Splunke le lanza el regalo, el pibble salta y da las gracias.
  - Pibble 3: el **perrito con chupete** (`img/splunke/chupete.png`, foto en círculo con borde rojo) a la derecha le lanza **pelotas** apuntándole (cada vez más seguido, a veces tres juntas) durante 25 s; si aguanta, dice "¡Está bien, me rindo!" y se va, y llega el último pibble. Antes sale su historia (`SPLUNKE_BOSS_INTRO`, botón *¡A esquivar!*).
  - **Vidas** (`SPLUNKE_LIVES = 5`, corazones `#sp-lives`): cada golpe quita una y deja 1.6 s parpadeando sin recibir más daño. Sin vidas se cae, sale la pantalla de la pancita (`Finale.show(cb, SPLUNKE_FALL_TITLE)`, el mismo módulo del final del Wordle con otro título) y al sobarla vuelve a empezar **el mismo pibble** con 5 vidas. (Interpretación de "5 vidas, al caer washear la pancita y reiniciar desde el nivel en que perdió".)
  - En celular (pantalla angosta) todo va más lento (`speedK`, mínimo 0.7) para que alcance a reaccionar.
  - Guarda `{stage}` al entregar cada regalo (antes de la animación); `stage === 3` = falta solo el final. `_test` expone el estado, `flap`, `crash(kind)` y `setTimeScale` para las pruebas. Un bot en las pruebas juega los 3 pibbles a doble velocidad (suele recibir 0–2 golpes).
- **Final** (`#screen-xmas`, módulo `XmasEnd`): al completar el nivel 3 (`LEVELS[2].ending`, lo revisa `levelComplete`). De noche (`body.winter.night`) con nieve: arbolito en SVG con estrella y bolitas que titilan, regalos, el perrito Flan feliz, 6 pibbles y Super Splunke saltando; "¡Feliz Navidad, *nombre del perfil*!", "El perrito Flan, los pibbles y Super Splunke te desean una feliz navidad" y "Te amo mucho". Botón *Volver al menú* → mapa (el usuario pidió "al ganar mandar al menú principal"). En el mapa, con los 3 completados, aparece *Ver la tarjeta de navidad* (`#lv-xmas`).
- Se quitaron a pedido del usuario los niveles del aniversario (grid, momentos, conexiones, quiz) y el cofre con la carta.
- Mapa de niveles: en pantallas anchas va en **fila horizontal en zigzag**; en celular, en columna, con scroll automático al nivel actual.
- `?reset` se quita de la dirección con `history.replaceState` después de usarse.
- Las animaciones con `await` fuera de los niveles (desbloqueo en el mapa, apertura del regalo) se cancelan al cambiar de pantalla (`unlockToken`, `introSkipped`). Las partidas guardadas se **validan** al cargar; si no calzan (por ejemplo, porque cambiaron las palabras), se descartan.
- Perfil: chip **arriba a la derecha**. Botón *Niveles* (`.btn-back`) arriba a la izquierda en los juegos.
- Los pibbles laterales (`#hearts-bg`) solo se ven durante un nivel (clase `body.show-pibbles`).

## Arquitectura de script.js

- La configuración va arriba: `WORDS`, `PET_DISTANCE` (sobar el regalo), `MAX_TRIES`, `BELLY_*`/`REVIVE_*` (vidas), `FINALE_*` (pancita final), `PIBBLES`, `SWEET_WINS`, `TEST_MODE`, `SKIPPABLE_SCREENS`, `INTRO_SCREENS`, `PROFILE_SCREENS`, `WINTER_SCREENS`, `EMOLIENTE_*` (historia, ingredientes, pedidos), `SPLUNKE_*` (vidas, historias, los 3 pibbles con su velocidad y duración), `AVATARS`. El texto de la intro está en `INTRO_TEXT` (junto a `startIntro`).
- `showScreen(id)`: marca `inert` las pantallas ocultas y quita el foco (**clave**: si no, Enter "pulsa" botones de otras pantallas). También muestra u oculta el chip de perfil, los botones de prueba y el modo invierno (nieve).
- `LEVELS[]`: `{ name, screen, play, stop, doneTitle, doneSub }`. El mapa (`Levels`), los candados, el caminito SVG y el desbloqueo se generan desde aquí.
- localStorage con claves **`pibblenavidad-*`** (`-perfil`, `-progreso`, `-partida`), distintas a las del juego del aniversario para que no se pisen si los abre en el mismo navegador. `?reset` borra las tres.
- `LevelSave` (por índice de nivel): **la partida en curso se guarda en cada cambio**. Wordle guarda `{word, history, row, typing}`. Se guarda **antes** de las animaciones. `levelComplete(i)` lo borra. En el mapa, un nivel con partida guardada dice **Continuar**.
- Los módulos con `await` usan un contador **`session`**: `start()` y `stop()` lo incrementan y cada `await` lo revisa. Mantener este patrón en niveles nuevos.
- `Confetti`: canvas con `rain(ms)`, `burst(x, y, n)` y `stop()`. `Snow`: canvas de copos con `start()`, `stop()` y `running()`. Los dos borran con `clearAll()` (transformación identidad): con el zoom del navegador por debajo de 100 % (`devicePixelRatio < 1`, común en laptops), `clearRect` con la escala puesta borraba solo una parte y las serpentinas se quedaban pegadas abajo y a un lado.

### Agregar un nivel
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

- Abre Chrome headless (`C:/Program Files/Google/Chrome/Application/chrome.exe`) por CDP, sin dependencias (Node 22+). Juega todo el recorrido con teclado y mouse reales: abrir el regalo, la intro, perfil, introducción del Wordle, las 5 palabras (espacio de PIBBLE YEAY, repetidas, Ñ, vidas y video), el final de la pancita (también recargando a mitad), el carrito del perrito Flan (historia, fotos, orden de ingredientes, errores, teclado, salir y recargar a mitad, final), Super Splunke (historia, toque y espacio, gravedad, choques con cada obstáculo, vidas, caída y pancita, un bot que juega los 3 pibbles, perrito con chupete, recargar a mitad, salir), el final con el arbolito, serpentinas con zoom de 80 y 90 %, desbloqueos, `?prueba`, `?reset`, salir a mitad de partida, tamaños de laptop y celular con cada largo de palabra, y que no haya errores de JS.
- Guarda capturas en `tools/shots/` (ignoradas por git). **Mirarlas** con Read para revisar el diseño.
- Última corrida: **291/291**.
- En `file://` el canvas queda "contaminado" al dibujar imágenes y `getImageData` falla: no leer píxeles de imágenes en las pruebas (verificar transparencias con Python/PIL).
- Después de navegar, la página puede tardar en ejecutar el script (la hoja de Google Fonts lo retrasa): en scripts de prueba nuevos, esperar `typeof Levels !== 'undefined'` antes de usar el juego.
- Para filtrar la salida: `| Select-String "FAIL|pruebas"`.

## Trampas del entorno (Windows, PowerShell 5.1)

- **No reescribir archivos con `Get-Content`/`Set-Content`** en PS 5.1: los lee como ANSI y destroza las tildes ("Ã­"). Para editar, usar Edit/Write o Python con `encoding="utf-8"`. `Add-Content -Encoding utf8` sirve para **añadir** CSS al final.
- Mensajes de commit con comillas o varias líneas: usar varios `-m` sin comillas dobles internas, o `git commit -F archivo`. Las comillas dobles dentro de un here-string rompen los argumentos.
- Python: `python -I` no ve los paquetes del usuario (como PIL); para scripts propios usar `python` sin `-I`. Pillow está instalado; no hay `rembg`.
- Al quitar el fondo de imágenes se usó un relleno desde los bordes con tolerancia al blanco (conserva los blancos interiores).
- No hay `ffmpeg` ni `yt-dlp` instalados por defecto. `yt-dlp` se instala con `python -m pip install --user yt-dlp`. YouTube ya no entrega formatos progresivos (video+audio juntos) para videos cortos, así que hace falta `ffmpeg` para mezclarlos: en vez de instalarlo en el sistema, se bajó el build portátil de `https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip`, se descomprimió en una carpeta temporal y se le pasó la ruta a `yt-dlp` con `--ffmpeg-location`. El video que se usa en el juego **no debe enlazar a YouTube**: se descarga y se guarda en `img/` (el usuario lo pidió explícitamente para la pantalla de "el pibble explotó").
- Los avisos de git "LF will be replaced by CRLF" son normales.

## Pendiente / ideas abiertas

- Nivel 3: confirmar con el usuario la interpretación de las vidas (cada golpe quita una; sin vidas, pancita y se repite ese pibble). Si quiere que un solo golpe lo tumbe, es cambiar `hurt()`.
- Textos escritos por Claude que el usuario puede cambiar: historias del perrito Flan y de Super Splunke, pedidos y "gracias", y la frase del final.
- **TEMPORAL**: `TEST_MODE` también se activa solo en `localhost`/`127.0.0.1`. Quitar esa condición cuando lo pida.
- Antes de entregárselo: abrir con `?reset` en el dispositivo de ella para empezar de cero.
