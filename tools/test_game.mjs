// Prueba end-to-end del Pibble Juego Navideño usando Chrome headless + CDP
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PAGE = pathToFileURL(path.resolve(process.argv[2])).href;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
// Carpeta real de este script (fileURLToPath decodifica los espacios del nombre del proyecto)
const HERE = path.dirname(fileURLToPath(import.meta.url));
// Perfil de Chrome temporal, fuera del proyecto; se borra al terminar
const profile = path.join(os.tmpdir(), 'pibble-navidad-test-chrome-' + Date.now());

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--window-size=1366,768', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`);
}

async function getWs() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const p = list.find((t) => t.type === 'page');
      if (p) return p.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('Chrome no respondió');
}

const ws = new WebSocket(await getWs());
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const consoleErrors = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push(msg.params.exceptionDetails.exception?.description);
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push(JSON.stringify(msg.params.args));
};
const send = (method, params = {}) => new Promise((res) => {
  const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params }));
});
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(expr + '\n' + JSON.stringify(r.result.exceptionDetails));
  return r.result.result.value;
};
async function waitFor(expr, ms = 15000, label = expr) {
  const t = Date.now();
  while (Date.now() - t < ms) { if (await ev(expr)) return true; await sleep(100); }
  throw new Error('Timeout esperando: ' + label);
}

// Teclado físico real (incluye acciones por defecto del navegador, como activar botones con foco)
async function key(k) {
  const map = { Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
                Backspace: { key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 },
                ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 },
                ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 } };
  const d = map[k] || { key: k.toLowerCase(), text: k.toLowerCase(), windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...d });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...d });
}
async function typeWord(w) { for (const c of w) await key(c); }
async function clickSel(sel) {
  // Si el elemento está fuera de la pantalla, hacer scroll como haría una persona
  const r = await ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); let b = el.getBoundingClientRect();
    if (b.bottom > innerHeight || b.top < 0) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); b = el.getBoundingClientRect(); }
    return {x: b.x + b.width/2, y: b.y + b.height/2}; })()`);
  for (const type of ['mousePressed', 'mouseReleased'])
    await send('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
}
async function clickWord(w) {
  for (const c of w) await clickSel(`.key[data-key="${c}"]`);
}

import { writeFileSync, rmSync } from 'node:fs';
const SHOTS = path.join(HERE, 'shots');
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.result.data, 'base64'));
}
import { mkdirSync } from 'node:fs';
mkdirSync(SHOTS, { recursive: true });

// Solo las fichas con letra (los espacios entre palabras son .tile-gap)
const rowTiles = (r) => `[...document.querySelectorAll('#board .row')[${r}].querySelectorAll('.tile')]`;
const rowState = (r) => ev(`${rowTiles(r)}.map(t => ['correct','present','absent'].find(c => t.classList.contains(c)) || '-')`);
const rowText = (r) => ev(`${rowTiles(r)}.map(t => t.textContent).join('')`);
const levelText = () => ev(`document.querySelector('#w-level').textContent`);
const cols = () => ev(`document.querySelectorAll('#board .row')[0].querySelectorAll('.tile').length`);
const keyState = (k) => ev(`['correct','present','absent'].find(c => document.querySelector('.key[data-key="${k}"]').classList.contains(c)) || '-'`);
const pibbleOpacity = () => ev(`getComputedStyle(document.querySelector('#hearts-bg')).opacity`);
const active = (sel) => ev(`document.querySelector('${sel}').classList.contains('active')`);
const winter = () => ev(`document.body.classList.contains('winter') && Snow.running()`);
const introShown = () => ev(`!document.querySelector('#w-intro').classList.contains('hidden')`);
const confettiPixels = () => ev(`(() => { const c = document.querySelector('#confetti'); const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for (let i=3;i<d.length;i+=4) if (d[i]) n++; return n; })()`);
const snowPixels = () => ev(`(() => { const c = document.querySelector('#snow'); const d = c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n=0; for (let i=3;i<d.length;i+=4) if (d[i]) n++; return n; })()`);
const spState = () => ev(`Splunke._test.state()`);
const WRONG6 = ['ZZZZZZ', 'MMMMMM', 'TTTTTT', 'UUUUUU', 'QQQQQQ', 'WWWWWW'];
const hintVisible = () => ev(`!document.querySelector('#w-hint').classList.contains('hidden')`);
const hintSay = () => ev(`document.querySelector('#w-hint-say').textContent`);

async function submitAndWait(r) {
  await key('Enter');
  // espera a que la última ficha de la fila tenga color
  await waitFor(`(() => { const row = document.querySelectorAll('#board .row')[${r}]; const t = row && row.lastElementChild; return t && /correct|present|absent/.test(t.className); })()`, 9000, 'flip fila ' + r);
  await sleep(500);
}
// Pasa el mouse de lado a lado por encima de un elemento (sobar)
async function rubOver(sel, times = 1) {
  const b = await ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return {x: r.x, y: r.y, w: r.width, h: r.height}; })()`);
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  for (let t = 0; t < times; t++)
    for (let i = 0; i <= 10; i++)
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cx - b.w * 0.3 + i * b.w * 0.06, y: cy + (t % 2 ? 15 : -15) });
}
// Abre el nivel 1 y cierra la introducción si aparece
async function openWordle() {
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1200);
  if (await introShown()) { await clickSel('#w-intro-go'); await sleep(300); }
}
async function freshWithProfile(query = '') {
  await send('Page.navigate', { url: PAGE + '?reset' });
  await sleep(1000);
  await ev(`localStorage.setItem('pibblenavidad-perfil', JSON.stringify({ name: 'Prueba', photo: 0 }))`);
  await send('Page.navigate', { url: PAGE + query });
  await sleep(1200);
}

try {
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.navigate', { url: PAGE });
  await sleep(1500);

  // ---------- Pantalla del regalo ----------
  check('Título de la pestaña', (await ev('document.title')) === 'El Pibble Juego Navideño');
  check('Pibbles ocultos en la pantalla del regalo', (await pibbleOpacity()) === '0');
  check('Sin nieve en la pantalla del regalo (fondo rojo)', !(await winter()));
  check('Sin ?prueba no aparece "Saltar intro"', await ev(`document.querySelector('#btn-skip-intro').classList.contains('hidden')`));
  check('Hay un regalo dibujado en lugar del pibble', await ev(`!!document.querySelector('#gift .gift-lid') && !!document.querySelector('#gift .gift-box') && !document.querySelector('#pet')`));
  await shot('regalo-pc');
  const bar = () => ev(`parseFloat(document.querySelector('#tap-bar').style.width) || 0`);
  for (let i = 0; i < 20; i++)
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 20 + i * 5, y: 20 });
  check('Mover el mouse fuera del regalo no cuenta', (await bar()) === 0);
  await rubOver('#gift');
  const afterOne = await bar();
  check('Deslizar el mouse sobre el regalo llena la barra', afterOne > 0 && afterOne < 100, `${afterOne}%`);
  check('El regalo se sacude al sobarlo', await ev(`document.querySelector('#gift').classList.contains('wiggle')`));
  check('La tapa se empieza a levantar', (await ev(`parseFloat(getComputedStyle(document.querySelector('#gift')).getPropertyValue('--glow'))`)) > 0);
  const before = await bar();
  await clickSel('#gift');
  check('Tocar el regalo también cuenta', (await bar()) > before);
  let strokes = 0;
  for (; strokes < 40 && (await ev(`!document.querySelector('#gift').classList.contains('open')`)); strokes++) await rubOver('#gift');
  check('Con suficiente sobada se abre el regalo', await ev(`document.querySelector('#gift').classList.contains('open')`), `${strokes} pasadas`);
  await sleep(500);
  await shot('regalo-abriendo');
  await waitFor(`!document.querySelector('#xmas-msg').classList.contains('hidden')`, 3000, 'mensaje de navidad');
  check('El regalo desaparece al abrirse', await ev(`document.querySelector('#gift').classList.contains('hidden')`));
  check('Mensaje "¡Feliz Navidad Amorr!!"', (await ev(`document.querySelector('.anniv-title').textContent.replace(/\\s+/g,' ').trim()`)) === '¡Feliz Navidad Amorr!!');
  check('Sin mensaje de aniversario', !(await ev(`document.body.innerText`)).includes('Aniversario'));
  await sleep(2500);
  check('Serpentinas cayendo', (await confettiPixels()) > 0);
  await shot('regalo-abierto');

  await clickSel('#btn-continue');
  await sleep(400);
  check('Serpentinas se detienen en pantalla negra', (await confettiPixels()) === 0);
  check('Pibbles ocultos en pantalla negra', (await pibbleOpacity()) === '0');
  const INTRO = 'Perdóname amorcito...Pensé que tu regalo llegaría a tiempo, pero deben crucificar a Olva...Sin embargo... te preparé esta sorpresita para que la puedas jugar unos minutitos al menos :)';
  await sleep(6000);
  check('La intro se va escribiendo en líneas', (await ev(`document.querySelectorAll('#typed br').length`)) >= 1);
  await waitFor(`document.querySelector('#typed').textContent === ${JSON.stringify(INTRO)}`, 25000, 'texto intro');
  check('Texto de la intro (perdóname amorcito... Olva... sorpresita)', true);
  check('"sorpresita" brilla', (await ev(`document.querySelector('#typed .glow-word').textContent`)) === 'sorpresita');
  await shot('intro');
  await waitFor(`document.querySelector('#screen-title').classList.contains('active')`, 6000, 'portada');
  check('Pasa sola a la portada', await ev(`!document.body.classList.contains('is-dark')`));
  check('Portada "El Pibble Juego Navideño"', (await ev(`document.querySelector('.game-title').textContent.replace(/\\s+/g,' ').trim()`)) === 'El Pibble Juego Navideño');
  check('Botón "Iniciar juego"', (await ev(`document.querySelector('#btn-play').textContent`)) === 'Iniciar juego');
  check('Pibbles navideños en la portada cargados', await ev(`[...document.querySelectorAll('.title-mascot')].every(i => i.complete && i.naturalWidth > 0 && i.src.includes('navidad'))`));
  await sleep(1200);
  await clickSel('#btn-play');
  await sleep(1000);

  // ---------- Crear perfil ----------
  check('Iniciar juego abre "Crea tu perfil"', await active('#screen-profile'));
  check('Hay 6 fotos para elegir', (await ev(`document.querySelectorAll('.pf-option').length`)) === 6);
  check('Las 6 fotos cargan', await ev(`[...document.querySelectorAll('.pf-option img')].every(i => i.complete && i.naturalWidth > 0) && document.querySelectorAll('.pf-option img').length === 6`));
  check('"Listo" desactivado sin nombre ni foto', await ev(`document.querySelector('#btn-profile-done').disabled`));
  check('Perfil oculto antes de crearlo', await ev(`document.querySelector('#profile-chip').classList.contains('hidden')`));
  check('El cursor queda en el nombre', await ev(`document.activeElement === document.querySelector('#pf-name')`));
  await typeWord('Pibble');
  check('El nombre se ve en la vista previa', (await ev(`document.querySelector('#pf-preview-name').textContent`)) === 'pibble');
  await key('Enter');
  check('Enter sin foto no avanza', await active('#screen-profile'));
  await clickSel('.pf-option[data-i="2"]');
  await sleep(300);
  check('Foto elegida marcada', await ev(`document.querySelector('.pf-option[data-i="2"]').classList.contains('selected') && document.querySelectorAll('.pf-option.selected').length === 1`));
  check('Las 6 fotos y la vista previa tienen gorrito de navidad', await ev(`document.querySelectorAll('.pf-option .pf-hat').length === 6 && !!document.querySelector('#pf-preview-photo .pf-hat')`));
  await shot('perfil-gorritos');
  await ev(`document.querySelector('#pf-name').value = '   '; document.querySelector('#pf-name').dispatchEvent(new Event('input'))`);
  check('Un nombre de puros espacios no vale', await ev(`document.querySelector('#btn-profile-done').disabled`));
  await ev(`document.querySelector('#pf-name').value = '  Mi   Pibble '; document.querySelector('#pf-name').dispatchEvent(new Event('input'))`);
  await clickSel('#btn-profile-done');
  await sleep(1000);
  check('Listo abre la selección de niveles', await active('#screen-levels'));
  check('Perfil arriba con nombre', (await ev(`document.querySelector('#chip-name').textContent`)) === 'Mi Pibble' && !(await ev(`document.querySelector('#profile-chip').classList.contains('hidden')`)));
  check('Perfil con la foto elegida', (await ev(`document.querySelector('#chip-photo img')?.getAttribute('src')`)) === 'img/avatars/avatar3.jpg');

  // ---------- Mapa ----------
  const nodeClass = (i) => ev(`document.querySelector('.lv-node[data-level="${i}"]').className`);
  const nodeName = (i) => ev(`document.querySelector('.lv-node[data-level="${i}"] .lv-name').textContent`);
  check('Hay 3 niveles', (await ev(`document.querySelectorAll('.lv-node').length`)) === 3);
  check('Nombres de los niveles', (await nodeName(0)) === 'La pibble palabra navideña' && (await nodeName(1)) === 'El emoliente de Pompompurin' && (await nodeName(2)) === 'Super Splunke reparte regalos');
  check('Nivel 1 disponible', (await nodeClass(0)).includes('current'));
  check('Nivel 2 bloqueado con candado', (await nodeClass(1)).includes('locked') && (await ev(`!!document.querySelector('.lv-node[data-level="1"] .lv-lock')`)));
  check('Contador 0 de 3', (await ev(`document.querySelector('#lv-count').textContent`)) === '0 de 3 completados');
  check('Sin nieve en el mapa', !(await winter()));
  check('Pibble navideño junto al nivel 1', await ev(`!document.querySelector('#level-buddy').classList.contains('away') && document.querySelector('#level-buddy').src.includes('navidad')`));
  check('Sin cofre ni carta', await ev(`!document.querySelector('#chest-entry, #screen-chest, #letter')`));
  await clickSel('.lv-node[data-level="1"] .lv-sticker');
  await sleep(300);
  check('Tocar nivel bloqueado no entra y avisa', (await active('#screen-levels')) && (await ev(`document.querySelector('#lv-toast').textContent`)) === 'Primero completa el nivel 1');
  await sleep(1500);
  await shot('niveles-pc');

  // ---------- Nivel 1: introducción ----------
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1200);
  check('Nivel 1 abre la palabra navideña', await active('#screen-wordle'));
  check('Fondo celeste con nieve en el juego', await winter());
  await sleep(800);
  check('Los copos de nieve se dibujan', (await snowPixels()) > 0);
  check('Piso de nieve visible', (await ev(`getComputedStyle(document.querySelector('#snow-floor')).opacity`)) === '1');
  check('Pibbles navideños subiendo por los costados', (await pibbleOpacity()) === '1' && (await ev(`[...document.querySelectorAll('.float-heart')].every(i => i.src.includes('img/navidad/'))`)));
  check('Primera vez: aparece la introducción', await introShown());
  check('Texto de la introducción', (await ev(`document.querySelector('.w-intro-text').textContent`)) === 'Ayuda a los pibbles a conocer las cosas importantes de navidad');
  check('Pibbles de la introducción cargados', await ev(`[...document.querySelectorAll('.w-intro-pibbles img')].every(i => i.complete && i.naturalWidth > 0)`));
  await shot('wordle-intro-pc');
  await typeWord('ABC');
  check('Con la introducción abierta el teclado no escribe', (await rowText(0)) === '');
  // Salir durante la introducción y volver: se vuelve a mostrar
  await clickSel('#btn-back');
  await sleep(900);
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1200);
  check('Salir sin empezar y volver: la introducción sigue', await introShown());
  // Enter con el botón enfocado empieza el juego
  await key('Enter');
  await sleep(400);
  check('Enter en "¡Vamos!" empieza el juego', !(await introShown()) && (await active('#screen-wordle')));
  check('El perfil se ve también en el juego', !(await ev(`document.querySelector('#profile-chip').classList.contains('hidden')`)));
  const overlap = await ev(`(() => { const a = document.querySelector('#profile-chip').getBoundingClientRect(), b = document.querySelector('#btn-back').getBoundingClientRect(), t = document.querySelector('.w-title').getBoundingClientRect();
    const hit = (x, y) => x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom; return hit(a, b) || hit(a, t) || hit(b, t); })()`);
  check('Perfil, botón Niveles y título no se enciman', !overlap);
  check('Título "La pibble palabra navideña"', (await ev(`document.querySelector('.w-title').textContent`)) === 'La pibble palabra navideña');
  check('5 puntos de progreso sin emojis', await ev(`(() => { const s = [...document.querySelectorAll('#w-progress span')]; return s.length === 5 && s.every(x => x.textContent === ''); })()`));

  // ---------- Palabra 1: PIBBLE YAY (9 letras + espacio) ----------
  check('P1: 9 fichas con letra (PIBBLE YAY)', (await cols()) === 9);
  check('P1: un espacio entre PIBBLE y YAY', await ev(`(() => { const ch = [...document.querySelectorAll('#board .row')[0].children]; return ch.length === 10 && ch[6].classList.contains('tile-gap') && ch.filter(c => c.classList.contains('tile-gap')).length === 1; })()`));
  check('P1: 6 filas', (await ev(`document.querySelectorAll('#board .row').length`)) === 6);
  await shot('wordle-pibble-yay-pc');
  // Un intento fallido completo + letras a medias, y salir
  await typeWord('ZZZZZZZZZ');
  await key('Enter');
  await sleep(4200);
  await typeWord('PIB');
  await clickSel('#btn-back');
  await sleep(1400);
  check('Volver a niveles a mitad de partida', await active('#screen-levels'));
  check('Al salir del juego se apaga la nieve', !(await winter()) && (await snowPixels()) === 0);
  check('El nivel dice "Continuar"', (await ev(`document.querySelector('.lv-node[data-level="0"] .lv-hint').textContent`)) === 'Continuar');
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1500);
  check('Partida guardada: sin introducción al volver', !(await introShown()));
  check('Al volver sigue el intento enviado con sus colores', (await rowText(0)) === 'ZZZZZZZZZ' && JSON.stringify(await rowState(0)) === JSON.stringify(Array(9).fill('absent')));
  check('Al volver siguen las letras a medias', (await rowText(1)) === 'PIB' && (await levelText()) === 'Palabra 1 de 5');
  check('Al volver el teclado conserva colores', (await keyState('Z')) === 'absent');
  await typeWord('BLE');
  check('Las letras saltan el espacio solas', await ev(`(() => { const ch = [...document.querySelectorAll('#board .row')[1].children]; return ch[5].textContent === 'E' && ch[6].textContent === '' && ch[7].textContent === ''; })()`));
  await typeWord('YAY');
  check('Se puede seguir escribiendo donde quedó', (await rowText(1)) === 'PIBBLEYAY');
  // Salir justo mientras se voltean las fichas de la palabra correcta
  await key('Enter');
  await sleep(300);
  await clickSel('#btn-back');
  await sleep(4500);
  check('Una animación pendiente no saca de los niveles', (await active('#screen-levels')) && !(await ev(`document.querySelector('#toast').classList.contains('show')`)));
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1500);
  check('Acertar y salir a mitad cuenta: sigue en la palabra 2', (await levelText()) === 'Palabra 2 de 5' && (await rowText(0)) === '' && (await ev(`document.querySelectorAll('#w-progress span.won').length`)) === 1);
  check('P2: REGALO tiene 6 fichas y ningún espacio', (await cols()) === 6 && (await ev(`!document.querySelector('#board .tile-gap')`)));
  // Recargar la página también conserva la partida
  await send('Page.reload');
  await sleep(1500);
  await ev(`(() => { document.body.classList.remove('is-dark'); Levels.show(); })()`);
  await sleep(900);
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1500);
  check('Tras recargar sigue en la palabra 2', (await levelText()) === 'Palabra 2 de 5');
  // Para el resto de pruebas, empezar el nivel de cero
  await clickSel('#btn-back');
  await sleep(800);
  await ev(`LevelSave.clear(0)`);
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1500);
  check('Sin partida guardada vuelve la introducción', await introShown());
  await clickSel('#w-intro-go');
  await sleep(300);
  check('Sin partida guardada empieza limpio', (await rowText(0)) === '' && (await levelText()) === 'Palabra 1 de 5');

  await typeWord('PIB');
  await key('Enter');
  await sleep(600);
  check('P1: Enter con letras incompletas no avanza', (await levelText()) === 'Palabra 1 de 5' && (await rowText(0)) === 'PIB');
  check('P1: aviso "Faltan letras"', (await ev(`document.querySelector('#toast').textContent`)) === 'Faltan letras');
  for (let i = 0; i < 4; i++) await key('Backspace');
  check('P1: borrar de más no rompe la fila', (await rowText(0)) === '');
  await typeWord('BBBBBBBBBBBB');
  check('P1: no se puede escribir más de 9 letras', (await rowText(0)) === 'BBBBBBBBB');
  await submitAndWait(0);
  check('P1: BBBBBBBBB vs PIBBLE YAY', JSON.stringify(await rowState(0)) === JSON.stringify(['absent','absent','correct','correct','absent','absent','absent','absent','absent']), JSON.stringify(await rowState(0)));
  check('P1: tecla B en verde', (await keyState('B')) === 'correct');
  await typeWord('PIBBLEYAY');
  await submitAndWait(1);
  check('P1: PIBBLE YAY todo verde', (await rowState(1)).every((s) => s === 'correct'));
  check('P1: mensaje "¡Eso papita!"', (await ev(`document.querySelector('#toast').textContent`)) === '¡Eso papita!');
  await waitFor(`document.querySelector('#w-level').textContent === 'Palabra 2 de 5'`, 7000);
  check('P1→P2: avanza y marca 1 punto', (await ev(`document.querySelectorAll('#w-progress span.won').length`)) === 1);
  check('P2: teclado reiniciado', (await keyState('B')) === '-');

  // ---------- Palabra 2: REGALO (6), pista y sistema de vidas ----------
  await typeWord('QQQQ'); // durante animación de entrada
  for (let i = 0; i < 4; i++) await key('Backspace');
  for (let r = 0; r < 2; r++) { await typeWord(WRONG6[r]); await submitAndWait(r); }
  check('Pista: antes de la mitad de los intentos no aparece', !(await hintVisible()));
  await typeWord(WRONG6[2]);
  await submitAndWait(2);
  await sleep(700);
  check('Pista: a la mitad de los intentos aparece un pibble', (await hintVisible()) && (await hintSay()) === '¡Sóbale la pancita para una pista!');
  check('Pista: el pibble está a la izquierda del tablero, sin taparlo', await ev(`(() => { const h = document.querySelector('#w-hint').getBoundingClientRect(), b = document.querySelector('#board').getBoundingClientRect(); return h.right <= b.left && h.left >= 0 && h.top >= 0 && h.bottom <= innerHeight; })()`));
  await shot('wordle-pista-pc');
  await rubOver('#w-hint-pet', 24);
  await sleep(300);
  check('Pista: al sobarle la pancita dice la pista de REGALO', (await hintSay()) === 'PistaSinónimo de obsequio', await hintSay());
  check('Pista: no revela la palabra', !(await ev(`document.body.innerText`)).includes('REGALO'));
  check('Pista: queda guardada', await ev(`JSON.parse(localStorage.getItem('pibblenavidad-partida'))[0].hint === true`));
  await sleep(500);
  await shot('wordle-pista-dada-pc');
  for (let r = 3; r < 6; r++) { await typeWord(WRONG6[r]); await submitAndWait(r); }
  await waitFor(`document.querySelector('#screen-revive').classList.contains('active')`, 4000, 'pantalla de revivir al pibble');
  check('P2: al llenar los 6 intentos NO revela la palabra', !(await ev(`document.body.innerText`)).includes('REGALO'));
  check('P2: mensaje "¡Oh no! Rápido washeenle la Belly al pibble para que reviva"', (await ev(`document.querySelector('.revive-title').textContent`)) === '¡Oh no! Rápido washeenle la Belly al pibble para que reviva');
  check('P2: el pibble a revivir tiene foto cargada', await ev(`(() => { const i = document.querySelector('#revive-pet img'); return i.complete && i.naturalWidth > 0; })()`));
  check('P2: la pantalla de revivir es negra (sin nieve)', !(await winter()));
  await sleep(1000);
  await shot('revive');
  const reviveBox = await ev(`(() => { const b = document.querySelector('#revive-pet').getBoundingClientRect(); return {x: b.x + b.width / 2, y: b.y + b.height / 2}; })()`);
  for (let i = 0; i < 8; i++) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: reviveBox.x, y: reviveBox.y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: reviveBox.x, y: reviveBox.y, button: 'left', clickCount: 1 });
  }
  await waitFor(`document.querySelector('#screen-wordle').classList.contains('active')`, 4000, 'vuelve al wordle tras revivir');
  await sleep(300);
  check('P2: al revivir a tiempo, la palabra 2 empieza de cero', (await rowText(0)) === '' && (await levelText()) === 'Palabra 2 de 5');
  check('P2: vuelve la nieve al volver al juego', await winter());
  check('Pista: tras revivir sigue la pista a la vista', (await hintVisible()) && (await hintSay()).includes('obsequio'));
  for (let r = 0; r < 6; r++) { await typeWord(WRONG6[r]); await submitAndWait(r); }
  await waitFor(`document.querySelector('#screen-revive').classList.contains('active')`, 4000, 'pantalla de revivir otra vez');
  await waitFor(`!document.querySelector('#revive-end').classList.contains('hidden')`, 9500, 'se acaba el tiempo sin sobarlo');
  check('P2: sin sobarlo a tiempo, el pibble explotó', (await ev(`document.querySelector('.revive-end-msg').textContent`)) === 'El pibble explotó por falta de cariño.');
  check('P2: se carga el video local', (await ev(`document.querySelector('#revive-video').src`)).includes('pibble-explota.mp4'));
  await clickSel('#revive-continue');
  await waitFor(`document.querySelector('#screen-wordle').classList.contains('active')`, 4000, 'vuelve al wordle tras el video');
  await sleep(300);
  check('P2: tras "Continuar", la palabra 2 empieza de cero', (await rowText(0)) === '' && (await levelText()) === 'Palabra 2 de 5');
  check('P2: el video se apaga al volver', (await ev(`document.querySelector('#revive-video').src`)) === '');
  await typeWord('REGALZ');
  await key('Backspace');
  await typeWord('O');
  await submitAndWait(0);
  check('P2: REGALO todo verde', (await rowState(0)).every((s) => s === 'correct'));
  check('P2: mensaje "¡Muy bien amorcitoo!"', (await ev(`document.querySelector('#toast').textContent`)) === '¡Muy bien amorcitoo!');
  await waitFor(`document.querySelector('#w-level').textContent === 'Palabra 3 de 5'`, 7000);
  check('Pista: con la palabra nueva el pibble de la pista se va', !(await hintVisible()));

  // ---------- Palabra 3: SABRINA (7), letras repetidas con teclado en pantalla ----------
  await sleep(700);
  await clickWord('AAAAAAA');
  await clickSel('.key[data-key="ENVIAR"]');
  await waitFor(`/correct|present|absent/.test(document.querySelectorAll('#board .row')[0].lastElementChild.className)`, 9000);
  await sleep(500);
  check('P3: AAAAAAA vs SABRINA', JSON.stringify(await rowState(0)) === JSON.stringify(['absent','correct','absent','absent','absent','absent','correct']), JSON.stringify(await rowState(0)));
  await clickWord('ABSABSA');
  await submitAndWait(1);
  check('P3: ABSABSA vs SABRINA (repetidas)', JSON.stringify(await rowState(1)) === JSON.stringify(['present','present','present','absent','absent','absent','correct']), JSON.stringify(await rowState(1)));
  check('P3: Enter tras teclado en pantalla no duplica', (await rowText(2)) === '');
  await clickWord('SABRIN');
  await clickSel('.key[data-key="⌫"]');
  await clickWord('NA');
  check('P3: borrar con ⌫ en pantalla', (await rowText(2)) === 'SABRINA');
  await clickSel('.key[data-key="ENVIAR"]');
  await waitFor(`document.querySelector('#toast').textContent === '¡Queee otro masss!'`, 7000, 'mensaje P3');
  check('P3: mensaje "¡Queee otro masss!"', true);
  await waitFor(`document.querySelector('#w-level').textContent === 'Palabra 4 de 5'`, 10000);

  // ---------- Palabra 4: FORTNITE (8) ----------
  await sleep(700);
  check('P4: 8 columnas', (await cols()) === 8);
  await typeWord('FORTNITEX');
  check('P4: no deja escribir 9 letras', (await rowText(0)) === 'FORTNITE');
  for (let i = 0; i < 8; i++) await key('Backspace');
  await typeWord('ñañañaña');
  await submitAndWait(0);
  check('P4: acepta la Ñ', (await rowText(0)) === 'ÑAÑAÑAÑA');
  await typeWord('FORTNITE');
  await submitAndWait(1);
  check('P4: mensaje "¡Muy bien tlupliii!"', (await ev(`document.querySelector('#toast').textContent`)) === '¡Muy bien tlupliii!');
  await waitFor(`document.querySelector('#w-level').textContent === 'Palabra 5 de 5'`, 7000);

  // ---------- Palabra 5: FAMILIA (7) y el final: sobarle la pancita al pibble ----------
  await sleep(700);
  check('P5: 7 columnas', (await cols()) === 7);
  await typeWord('FAMILIA');
  await submitAndWait(0);
  check('P5: mensaje "¡Washeenle la belly a esa pibbleee!"', (await ev(`document.querySelector('#toast').textContent`)) === '¡Washeenle la belly a esa pibbleee!');
  await waitFor(`document.querySelector('#screen-finale').classList.contains('active')`, 7000, 'final de la pancita');
  check('Final: aparece el pibble para sobarle la pancita', true);
  check('Final: mensaje "¡Arriba, lo lograste, sobémosle la belly al pibble!"', (await ev(`document.querySelector('.finale-title').textContent`)) === '¡Arriba, lo lograste, sobémosle la belly al pibble!');
  check('Final: el pibble es el del inicio del juego anterior', await ev(`(() => { const i = document.querySelector('#finale-pet img'); return i.complete && i.naturalWidth > 0 && i.src.includes('pibble-revive.png'); })()`));
  check('Final: fondo celeste con nieve', await winter());
  await sleep(1000);
  await shot('final-pancita-pc');
  // Recargar a mitad del final: al volver al nivel, sigue el final
  await send('Page.reload');
  await sleep(1500);
  await ev(`(() => { document.body.classList.remove('is-dark'); Levels.show(); })()`);
  await sleep(900);
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1200);
  check('Final: tras recargar, el nivel sigue en la pancita', await active('#screen-finale'));
  await clickSel('#finale-pet');
  await sleep(300);
  check('Final: un toque no basta', await active('#screen-finale'));
  check('Final: el pibble reacciona', await ev(`document.querySelector('#finale-pet').classList.contains('rub')`));
  let rubs = 0;
  for (; rubs < 40 && (await active('#screen-finale')) && !(await ev(`document.querySelector('#finale-pet').classList.contains('happy')`)); rubs++) await rubOver('#finale-pet');
  check('Final: sobándolo se pone feliz', await ev(`document.querySelector('#finale-pet').classList.contains('happy')`), `${rubs} pasadas`);
  await waitFor(`document.querySelector('#screen-done').classList.contains('active')`, 4000, 'nivel completado');
  check('Fin: pantalla de nivel completado', (await ev(`document.querySelector('#done-title').textContent`)) === '¡Encontraste tu primer regalo!');
  check('Fin: texto de completado', (await ev(`document.querySelector('#done-sub').textContent`)) === 'Les enseñaste a los pibbles las 5 cosas más importantes de la navidad');
  check('Fin: fondo rojo otra vez', !(await winter()));
  await sleep(1200);
  check('Fin: pibbles ocultos al terminar', (await pibbleOpacity()) === '0');
  await shot('completado-pc');
  await key('A'); await key('Enter');
  await sleep(300);
  check('Fin: el teclado ya no afecta al juego', await active('#screen-done'));

  // ---------- Desbloqueo del nivel 2 ----------
  await clickSel('#btn-next');
  await sleep(300);
  check('Ver niveles: el nivel 2 aún muestra el candado', (await nodeClass(1)).includes('locked'));
  await sleep(2200);
  check('Nivel 2 se desbloquea con animación', (await nodeClass(1)).includes('current') && (await nodeClass(1)).includes('just-unlocked'));
  check('Nivel 1 marcado como completado', (await nodeClass(0)).includes('done'));
  check('Contador 1 de 3', (await ev(`document.querySelector('#lv-count').textContent`)) === '1 de 3 completados');
  check('Aviso de desbloqueo', (await ev(`document.querySelector('#lv-toast').textContent`)) === '¡Nivel 2 desbloqueado!');
  await sleep(1000);
  await shot('niveles-desbloqueado');
  await clickSel('.lv-node[data-level="1"] .lv-sticker');
  await sleep(1200);
  // ---------- Nivel 2: El emoliente de Pompompurin ----------
  const emCount = () => ev(`document.querySelector('#em-count').textContent`);
  const emSay = () => ev(`document.querySelector('#em-say').textContent`);
  const emChips = () => ev(`[...document.querySelectorAll('#em-order .em-chip')].map(c => c.classList.contains('done') ? 'x' : c.classList.contains('next') ? '>' : '-').join('')`);
  const cupVisible = () => ev(`!document.querySelector('#em-cup').classList.contains('hidden')`);
  const ORDERS = await ev('EMOLIENTE_ORDERS');
  const INGS = await ev('EMOLIENTE_INGREDIENTS.map(x => x.id)');
  check('Nivel 2 abre el carrito de emolientes', await active('#screen-emoliente'));
  check('Fondo celeste con nieve en el nivel 2', await winter());
  check('Sin pibbles en los costados (los pibbles son los clientes)', (await pibbleOpacity()) === '0');
  check('Primera vez: aparece la historia de Flan', await ev(`!document.querySelector('#em-story').classList.contains('hidden')`));
  check('Historia: Pompompurin, al que le dicen perrito Flan', (await ev(`document.querySelector('#em-story-text').textContent`)).includes('le dicen perrito Flan'));
  check('Historia: sale la foto del perrito Flan lastimado', await ev(`(() => { const i = document.querySelector('#em-story .em-story-flan'); return i.complete && i.naturalWidth > 0 && i.getAttribute('src') === 'img/flan/flan-herido.png'; })()`));
  await sleep(600);
  await shot('em-historia-pc');
  await key('1');
  check('Con la historia abierta los números no sirven ingredientes', !(await cupVisible()));
  await clickSel('#em-story-next');
  await sleep(300);
  check('Historia 2: se lastimó su manito', (await ev(`document.querySelector('#em-story-text').textContent`)).includes('manito'));
  await key('Enter');
  await sleep(300);
  check('Historia 3: volver a casa con su flaquita', (await ev(`document.querySelector('#em-story-text').textContent`)).includes('flaquita') && (await ev(`document.querySelector('#em-story-next').textContent`)) === '¡Ayudemos al perrito Flan!');
  await clickSel('#em-story-next');
  await sleep(1400);
  check('Al cerrar la historia llega el carrito y el primer pibble', (await ev(`document.querySelector('#em-story').classList.contains('hidden')`)) && (await emCount()) === 'Pibble 1 de 5');
  check('El carrito tiene toldo, rueda, olla y al perrito Flan lastimado', await ev(`!!document.querySelector('#em-cart .em-wheel') && !!document.querySelector('#em-cart .em-pot') && document.querySelector('#em-flan').getAttribute('href') === 'img/flan/flan-herido.png'`));
  check('El letrero dice Emolientes Perrito Flan', (await ev(`document.querySelector('.em-sign-text').textContent`)) === 'Emolientes Perrito Flan');
  check('Los pibbles le dicen perrito Flan', (await emSay()).includes('perrito Flan'));
  check('El pibble cliente carga', await ev(`(() => { const i = document.querySelector('#em-customer-img'); return i.complete && i.naturalWidth > 0 && i.src.includes('img/navidad/'); })()`));
  check('Pedido 1: lo que dice el pibble', (await emSay()) === ORDERS[0].say);
  check('Pedido 1: ingredientes en orden, empezando por el vaso', (await emChips()) === '>' + '-'.repeat(ORDERS[0].items.length - 1) && (await ev(`document.querySelector('#em-order .em-chip').textContent.includes('Vaso')`)));
  check('7 ingredientes para elegir', (await ev(`document.querySelectorAll('.em-ing').length`)) === 7);
  await shot('em-pedido-pc');
  await clickSel('.em-ing[data-ing="miel"]');
  check('Sin vaso no se puede empezar', (await ev(`document.querySelector('#em-toast').textContent`)) === 'Primero el vaso' && !(await cupVisible()));
  await clickSel('.em-ing[data-ing="vaso"]');
  check('El vaso aparece en el carrito', (await cupVisible()) && (await emChips()).startsWith('x>'));
  await sleep(500);
  await clickSel('.em-ing[data-ing="limon"]');
  check('Un ingrediente equivocado avisa y no cuenta', (await ev(`document.querySelector('#em-toast').textContent`)) === 'Ups, ese no va ahora' && (await emChips()).startsWith('x>'));
  await clickSel('.em-ing[data-ing="emoliente"]');
  await sleep(400);
  check('El vaso se llena con el emoliente y echa vapor', (await ev(`document.querySelectorAll('#em-cup-layers rect').length`)) === 1 && (await ev(`document.querySelector('#em-cup').classList.contains('hot')`)));
  await shot('em-vaso-pc');
  // Salir a mitad del pedido y volver
  await clickSel('#btn-back-emoliente');
  await sleep(900);
  check('El nivel 2 dice "Continuar"', (await ev(`document.querySelector('.lv-node[data-level="1"] .lv-hint').textContent`)) === 'Continuar');
  await clickSel('.lv-node[data-level="1"] .lv-sticker');
  await sleep(1200);
  check('Al volver: sin historia y el pedido sigue a medias', (await ev(`document.querySelector('#em-story').classList.contains('hidden')`)) && (await emChips()) === 'xx>' && (await cupVisible()));
  await clickSel('.em-ing[data-ing="miel"]');
  await sleep(1300);
  check('Pedido listo: el vaso se entrega solo y el pibble agradece', (await emSay()) === ORDERS[0].thanks && !(await cupVisible()));
  await shot('em-gracias-pc');
  await waitFor(`document.querySelector('#em-count').textContent === 'Pibble 2 de 5'`, 5000, 'pibble 2');
  await sleep(900);
  check('Se va el pibble y llega el siguiente', (await emSay()) === ORDERS[1].say && (await ev(`document.querySelector('#em-customer-img').src`)).endsWith(ORDERS[1].pibble.split('/').pop()));
  check('Progreso: 1 pibble atendido', (await ev(`document.querySelectorAll('#em-progress span.won').length`)) === 1);
  // Pedido 2 con el teclado (números 1 a 7)
  for (const id of ORDERS[1].items) { await key(String(INGS.indexOf(id) + 1)); await sleep(120); }
  check('Con el teclado también se arma el pedido', true);
  await sleep(1300);
  check('Pedido 2 entregado', (await emSay()) === ORDERS[1].thanks);
  // Salir durante el "gracias": cuenta como atendido
  await clickSel('#btn-back-emoliente');
  await sleep(2600);
  check('Salir durante el agradecimiento no saca de los niveles', await active('#screen-levels'));
  await clickSel('.lv-node[data-level="1"] .lv-sticker');
  await sleep(1200);
  check('Al volver sigue con el pibble 3', (await emCount()) === 'Pibble 3 de 5' && (await emSay()) === ORDERS[2].say && (await emChips()).startsWith('>'));
  async function serve(i) {
    for (const id of ORDERS[i].items) await clickSel(`.em-ing[data-ing="${id}"]`);
  }
  await serve(2);
  await waitFor(`document.querySelector('#em-count').textContent === 'Pibble 4 de 5'`, 6000, 'pibble 4');
  await sleep(900);
  await serve(3);
  await waitFor(`document.querySelector('#em-count').textContent === 'Pibble 5 de 5'`, 6000, 'pibble 5');
  await sleep(900);
  await serve(4);
  await waitFor(`!document.querySelector('#em-end-btn').classList.contains('hidden')`, 6000, 'final de Flan');
  check('Al ganar, el perrito Flan sale feliz (foto del peluche)', (await ev(`document.querySelector('#em-flan').getAttribute('href')`)) === 'img/flan/flan-feliz.png' && (await ev(`!document.querySelector('#em-flan-happy').classList.contains('hidden') && document.querySelector('#em-flan-happy').naturalWidth > 0`)));
  check('El botón final dice perrito Flan', (await ev(`document.querySelector('#em-end-btn').textContent`)) === '¡Feliz navidad, perrito Flan!');
  check('Al atender a los 5, Flan agradece', (await emSay()) === '¡Gracias por ayudarme! Ya puedo volver a casa a pasar la navidad con mi flaquita' && (await ev(`document.querySelector('#em-bubble').classList.contains('from-flan')`)));
  check('Los 5 puntos de progreso completos', (await ev(`document.querySelectorAll('#em-progress span.won').length`)) === 5 && (await emCount()) === '¡Todos atendidos!');
  await sleep(1200);
  await shot('em-final-pc');
  // Recargar en el final: vuelve a aparecer el final
  await send('Page.reload');
  await sleep(1800);
  await ev(`Levels.show()`);
  await sleep(900);
  await clickSel('.lv-node[data-level="1"] .lv-sticker');
  await sleep(1200);
  check('Tras recargar en el final, sigue el final de Flan', !(await ev(`document.querySelector('#em-end-btn').classList.contains('hidden')`)));
  await clickSel('#em-end-btn');
  await sleep(700);
  check('Flan se va con su carrito', await ev(`document.querySelector('#em-cart').classList.contains('rolling-out')`));
  await waitFor(`document.querySelector('#screen-done').classList.contains('active')`, 4000, 'nivel 2 completado');
  check('Nivel 2 completado', (await ev(`document.querySelector('#done-title').textContent`)) === '¡Encontraste tu segundo regalo!');
  await clickSel('#btn-next');
  await sleep(2400);
  check('Nivel 3 se desbloquea', (await nodeClass(2)).includes('current') && (await ev(`document.querySelector('#lv-count').textContent`)) === '2 de 3 completados');
  await clickSel('.lv-node[data-level="2"] .lv-sticker');
  await sleep(1000);
  check('Nivel 3 abre el juego de Super Splunke', await active('#screen-splunke'));
  check('Nivel 3 con fondo celeste y nieve', await winter());
  check('Nivel 3: primera vez sale la historia de Super Splunke', await ev(`!document.querySelector('#sp-story').classList.contains('hidden') && document.querySelector('#sp-story-text').textContent.includes('Super Splunke')`));
  await clickSel('#btn-back-splunke');
  await sleep(900);
  check('Niveles desde la historia vuelve al mapa', (await active('#screen-levels')) && (await nodeClass(2)).includes('current'));

  // ---------- El progreso se guarda al recargar ----------
  await send('Page.reload');
  await sleep(1500);
  await ev(`Levels.show()`);
  await sleep(800);
  check('Tras recargar, el progreso sigue guardado', (await nodeClass(0)).includes('done') && (await nodeClass(1)).includes('done') && (await nodeClass(2)).includes('current'));
  check('Tras recargar, el perfil sigue guardado', (await ev(`document.querySelector('#chip-name').textContent`)) === 'Mi Pibble');
  check('Se guarda con claves nuevas (no pisa el juego del aniversario)', await ev(`localStorage.getItem('pibblenavidad-progreso') === '[0,1]' && localStorage.getItem('pibblesorpresa-progreso') === null`));
  await clickSel('#profile-chip');
  await sleep(900);
  check('Tocar el perfil permite editarlo', (await active('#screen-profile')) && (await ev(`document.querySelector('#pf-name').value`)) === 'Mi Pibble');
  await clickSel('.pf-option[data-i="4"]');
  await clickSel('#btn-profile-done');
  await sleep(900);
  check('La foto de perfil tiene gorrito de navidad', await ev(`!!document.querySelector('#chip-photo .pf-hat')`));
  check('Cambiar la foto actualiza el perfil', (await ev(`document.querySelector('#chip-photo img')?.getAttribute('src')`)) === 'img/avatars/avatar5.jpg');
  await send('Page.navigate', { url: PAGE + '?reset' });
  await sleep(1500);
  await ev(`Levels.show()`);
  await sleep(800);
  check('Con ?reset se vuelve a bloquear', (await nodeClass(1)).includes('locked'));


  // ---------- Nivel 3: Super Splunke reparte regalos ----------
  await freshWithProfile();
  await ev(`localStorage.setItem('pibblenavidad-progreso', '[0,1]')`);
  await send('Page.reload');
  await waitFor(`typeof Levels !== 'undefined'`);
  await sleep(1000);
  await ev(`Levels.show()`);
  await sleep(900);
  await clickSel('.lv-node[data-level="2"] .lv-sticker');
  await sleep(1300);
  check('N3: abre con la historia', await ev(`!document.querySelector('#sp-story').classList.contains('hidden')`));
  check('N3: carga el dibujo de Super Splunke', await ev(`(() => { const i = document.querySelector('#sp-story-img'); return i.complete && i.naturalWidth > 0 && i.getAttribute('src') === 'img/splunke/splunke.png'; })()`));
  check('N3: sin pibbles en los costados', (await pibbleOpacity()) === '0');
  check('N3: 5 vidas', (await ev(`document.querySelectorAll('#sp-lives .sp-heart:not(.lost)').length`)) === 5);
  await key(' ');
  check('N3: espacio con la historia abierta no hace volar', (await spState()).mode === 'idle');
  await shot('sp-historia-pc');
  await clickSel('#sp-story-next');
  await sleep(300);
  await key('Enter');
  await sleep(300);
  check('N3: historia 3 explica cómo volar', (await ev(`document.querySelector('#sp-story-text').textContent`)).includes('espacio') && (await ev(`document.querySelector('#sp-story-next').textContent`)) === '¡A volar!');
  await clickSel('#sp-story-next');
  await sleep(500);
  check('N3: espera el primer toque ("Toca para volar")', (await spState()).mode === 'ready' && (await ev(`!document.querySelector('#sp-hint').classList.contains('hidden')`)));
  const y0 = (await spState()).y;
  await sleep(800);
  check('N3: antes de tocar no se cae', Math.abs((await spState()).y - y0) < 40 && (await spState()).mode === 'ready');
  await clickSel('#sp-stage');
  await sleep(60);
  let st3 = await spState();
  check('N3: al tocar empieza y sube', st3.mode === 'play' && st3.vy < 0 && (await ev(`document.querySelector('#sp-hint').classList.contains('hidden')`)));
  await sleep(900);
  check('N3: la gravedad lo baja', (await spState()).y > st3.y);
  await key(' ');
  await sleep(40);
  check('N3: espacio también lo hace volar', (await spState()).vy < 0);
  await sleep(1500);
  check('N3: el piso no hace daño', (await spState()).lives === 5);
  await sleep(2200);
  check('N3: salen obstáculos', (await spState()).obstacles.length > 0);
  await shot('sp-vuelo-pc');
  await ev(`Splunke._test.crash('gato')`);
  await sleep(150);
  st3 = await spState();
  check('N3: chocar con un gato quita una vida', st3.lives === 4 && (await ev(`document.querySelectorAll('#sp-lives .sp-heart.lost').length`)) === 1);
  check('N3: después del golpe parpadea (no pierde dos vidas seguidas)', st3.inv > 0);
  await sleep(400);
  check('N3: sigue con 4 vidas durante el parpadeo', (await spState()).lives === 4);
  for (const kind of ['abeja', 'shampoo', 'barrera']) {
    await waitFor(`Splunke._test.state().inv <= 0`, 4000, 'fin del parpadeo');
    await ev(`Splunke._test.crash('${kind}')`);
    await sleep(150);
  }
  check('N3: abejas, shampoos y barreras también quitan vidas', (await spState()).lives === 1);
  await waitFor(`Splunke._test.state().inv <= 0`, 4000, 'fin del parpadeo');
  await ev(`Splunke._test.crash('gato')`);
  await sleep(200);
  check('N3: sin vidas, Super Splunke se cae', (await spState()).mode === 'falling');
  await waitFor(`document.querySelector('#screen-finale').classList.contains('active')`, 4000, 'pancita');
  check('N3: al caer hay que sobarle la pancita a un pibble', (await ev(`document.querySelector('.finale-title').textContent`)).includes('Super Splunke se cayó'));
  await sleep(700);
  await shot('sp-pancita-pc');
  await rubOver('#finale-pet', 14);
  await waitFor(`document.querySelector('#screen-splunke').classList.contains('active')`, 5000, 'vuelve al nivel');
  await sleep(300);
  st3 = await spState();
  check('N3: tras la pancita vuelve al mismo pibble con 5 vidas', st3.stage === 0 && st3.lives === 5 && st3.mode === 'ready' && st3.obstacles.length === 0);
  check('N3: la pancita del Wordle conserva su título', await ev(`(() => { Finale.show(() => {}); const t = document.querySelector('.finale-title').textContent; Finale.stop(); showScreen('#screen-splunke'); return t === '¡Arriba, lo lograste, sobémosle la belly al pibble!'; })()`));
  // Un bot juega de verdad (a doble velocidad) para comprobar que se puede ganar
  const BOT = `window.__hits = 0; window.__lastLives = Splunke._test.state().lives; clearInterval(window.__bot); window.__bot = setInterval(() => {
    const s = Splunke._test.state();
    if (s.mode !== 'play') return;
    if (s.lives < window.__lastLives) window.__hits++;
    window.__lastLives = s.lives;
    const blocks = [];
    for (const o of s.obstacles) {
      const l = o.circle ? o.x - o.r : o.x, r = o.circle ? o.x + o.r : o.x + o.w;
      if (r < s.x - 40 || l > s.x + 300) continue;
      blocks.push(o.circle ? [o.y - o.r, o.y + o.r] : [o.y, 600]);
    }
    for (const b of s.balls) {
      if (b.x < s.x - 30 || b.x > s.x + 420) continue;
      const tt = (b.x - s.x) / -b.vx; if (tt < 0) continue;
      const y = b.y + b.vy * tt; blocks.push([y - 45, y + 45]);
    }
    blocks.sort((a, b) => a[0] - b[0]);
    let cur = 40; const gaps = [];
    for (const [a, b] of blocks) { if (a > cur) gaps.push([cur, a]); cur = Math.max(cur, b); }
    if (cur < 494) gaps.push([cur, 494]);
    let target = 300;
    const big = gaps.filter((g) => g[1] - g[0] >= 90);
    const pool = big.length ? big : gaps;
    if (pool.length) { pool.sort((g1, g2) => Math.abs((g1[0] + g1[1]) / 2 - s.y) - Math.abs((g2[0] + g2[1]) / 2 - s.y)); target = (pool[0][0] + pool[0][1]) / 2 + 15; }
    if (s.y > target && s.vy > -120) Splunke._test.flap();
  }, 12)`;
  await ev(`Splunke._test.setTimeScale(2)`);
  await ev(BOT);
  await clickSel('#sp-stage');
  await waitFor(`['goal', 'falling'].includes(Splunke._test.state().mode)`, 40000, 'pibble 1 con el bot');
  check('N3: el bot llega al pibble 1', (await spState()).mode === 'goal', `golpes: ${await ev('window.__hits')}`);
  check('N3: al llegar se guarda el siguiente pibble', await ev(`JSON.parse(localStorage.getItem('pibblenavidad-partida'))[2].stage === 1`));
  await sleep(900);
  await shot('sp-regalo-pc');
  await waitFor(`!document.querySelector('#sp-bubble').classList.contains('hidden')`, 4000, 'gracias del pibble');
  check('N3: el pibble da las gracias', (await ev(`document.querySelector('#sp-bubble').textContent`)) === '¡Gracias, Super Splunke!');
  await waitFor(`Splunke._test.state().mode === 'ready' && Splunke._test.state().stage === 1`, 6000, 'pibble 2');
  check('N3: va por el siguiente pibble', (await ev(`document.querySelector('#sp-count').textContent`)) === 'Pibble 2 de 3' && (await ev(`document.querySelectorAll('#sp-progress span.won').length`)) === 1);
  // Salir y recargar a mitad: sigue en el pibble 2
  await clickSel('#sp-stage');
  await sleep(500);
  await send('Page.reload');
  await waitFor(`typeof Levels !== 'undefined'`);
  await sleep(900);
  await ev(`Levels.show()`);
  await sleep(900);
  check('N3: en el mapa dice Continuar', (await ev(`document.querySelector('.lv-node[data-level="2"]').textContent`)).includes('Continuar'));
  await clickSel('.lv-node[data-level="2"] .lv-sticker');
  await sleep(1200);
  check('N3: tras recargar sigue en el pibble 2, sin historia', (await spState()).stage === 1 && (await spState()).mode === 'ready' && (await ev(`document.querySelector('#sp-story').classList.contains('hidden')`)));
  await ev(`Splunke._test.setTimeScale(2)`);
  await ev(BOT);
  await clickSel('#sp-stage');
  await sleep(6000);
  check('N3: en el pibble 2 salen abejas', await ev(`window.__sawBee || Splunke._test.state().obstacles.some(o => o.kind === 'abeja')`));
  await waitFor(`['goal', 'falling'].includes(Splunke._test.state().mode)`, 40000, 'pibble 2 con el bot');
  check('N3: el bot llega al pibble 2', (await spState()).mode === 'goal', `golpes: ${await ev('window.__hits')}`);
  await waitFor(`!document.querySelector('#sp-story').classList.contains('hidden')`, 8000, 'historia del perrito con chupete');
  check('N3: antes del pibble 3 aparece el perrito con chupete', (await ev(`document.querySelector('#sp-story-text').textContent`)).includes('perrito con chupete') && (await ev(`document.querySelector('#sp-story-img').getAttribute('src')`)) === 'img/splunke/chupete.png');
  await sleep(500);
  await shot('sp-chupete-historia-pc');
  await clickSel('#sp-story-next');
  await sleep(300);
  check('N3: el botón dice ¡A esquivar!', (await ev(`document.querySelector('#sp-story-next').textContent`)) === '¡A esquivar!');
  await clickSel('#sp-story-next');
  await sleep(400);
  check('N3: el perrito con chupete tiene su barra (roja)', await ev(`document.querySelector('#sp-meter').classList.contains('boss')`) && (await spState()).stage === 2);
  await ev(`Splunke._test.setTimeScale(2)`);
  await ev(BOT);
  await clickSel('#sp-stage');
  await sleep(2500);
  check('N3: el perrito con chupete lanza pelotas', await ev(`Splunke._test.state().balls.length > 0`));
  await shot('sp-chupete-pc');
  await waitFor(`['attack', 'falling'].includes(Splunke._test.state().mode)`, 30000, 'ataque final');
  check('N3: si lo esquiva todo, Super Splunke lanza su ataque final', (await spState()).mode === 'attack' && (await ev(`document.querySelector('#sp-bubble').textContent`)) === '¡Ataque final: aliento apestoso!', `golpes: ${await ev('window.__hits')}`);
  check('N3: el perrito con chupete deja de lanzar pelotas', (await spState()).balls.length === 0);
  await waitFor(`Splunke._test.state().clouds > 5`, 4000, 'nubes verdes');
  check('N3: salen nubes verdes de aliento apestoso', true);
  await sleep(500);
  await shot('sp-aliento-pc');
  await waitFor(`Splunke._test.state().boss.green > 0.4`, 5000, 'se pone verde');
  check('N3: las nubes le llegan al perrito con chupete y se pone verde', true);
  await waitFor(`document.querySelector('#sp-bubble').textContent === '¡Puaj! ¡Qué apestoso!'`, 6000, 'puaj');
  check('N3: el perrito con chupete dice "¡Puaj! ¡Qué apestoso!"', true);
  await shot('sp-puaj-pc');
  await waitFor(`Splunke._test.state().boss.defeated`, 5000, 'derrotado');
  check('N3: el perrito con chupete queda derrotado y se cae', true);
  await waitFor(`Splunke._test.state().mode === 'goal'`, 15000, 'pibble 3');
  check('N3: el bot llega al pibble 3', true, `golpes: ${await ev('window.__hits')}`);
  await ev(`clearInterval(window.__bot)`);
  await waitFor(`document.querySelector('#screen-xmas').classList.contains('active')`, 8000, 'arbolito final');
  check('Final: sale el arbolito con todos celebrando', await ev(`!!document.querySelector('#xm-scene .xm-tree') && document.querySelectorAll('#xm-scene .xm-char').length === 8 && [...document.querySelectorAll('#xm-scene .xm-char')].every(i => i.complete && i.naturalWidth > 0)`));
  check('Final: están el perrito Flan y Super Splunke', await ev(`!!document.querySelector('.xm-flan[src="img/flan/flan-feliz.png"]') && !!document.querySelector('.xm-splunke[src="img/splunke/splunke.png"]')`));
  check('Final: Feliz Navidad con su nombre', (await ev(`document.querySelector('.xm-title').textContent`)) === '¡Feliz Navidad, Prueba!');
  check('Final: dice que la ama mucho', (await ev(`document.querySelector('.xm-love').textContent`)) === 'Te amo mucho');
  check('Final: de noche con nieve', await ev(`document.body.classList.contains('night') && document.body.classList.contains('winter') && Snow.running()`));
  check('Final: nivel 3 completado y partida borrada', await ev(`JSON.parse(localStorage.getItem('pibblenavidad-progreso')).includes(2) && !JSON.parse(localStorage.getItem('pibblenavidad-partida') || '{}')[2]`));
  await sleep(1500);
  await shot('final-arbolito-pc');
  await clickSel('#xm-menu');
  await sleep(1200);
  check('Final: "Volver al menú" lleva al mapa de niveles', (await active('#screen-levels')) && (await ev(`document.querySelector('#lv-count').textContent`)) === '3 de 3 completados' && !(await ev(`document.body.classList.contains('night')`)));
  check('Mapa: con todo completado aparece "Ver la tarjeta de navidad"', await ev(`!document.querySelector('#lv-xmas').classList.contains('hidden')`));
  await clickSel('#lv-xmas');
  await sleep(900);
  check('Mapa: la tarjeta se puede volver a ver', await active('#screen-xmas'));
  await clickSel('#xm-menu');
  await sleep(900);
  // Jugar otra vez el nivel 3 empieza de cero
  await clickSel('.lv-node[data-level="2"] .lv-sticker');
  await sleep(1200);
  check('N3: jugar otra vez empieza con la historia', (await spState()).stage === 0 && (await ev(`!document.querySelector('#sp-story').classList.contains('hidden')`)));
  await clickSel('#btn-back-splunke');
  await sleep(800);
  // Salir a mitad del vuelo no deja el juego corriendo
  await ev(`LevelSave.set(2, { stage: 1 })`);
  await clickSel('.lv-node[data-level="2"] .lv-sticker');
  await sleep(1000);
  await clickSel('#sp-stage');
  await sleep(600);
  await clickSel('#btn-back-splunke');
  await sleep(300);
  const tStop = (await spState()).t;
  await sleep(700);
  check('N3: al salir con Niveles el juego se detiene', (await spState()).t === tStop && (await spState()).mode === 'idle');
  await ev(`LevelSave.clear(2)`);

  // ---------- Modo de prueba ----------
  const skipVisible = () => ev(`!!document.querySelector('#btn-skip')`);
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(800);
  check('Sin ?prueba no aparece "Saltar nivel"', !(await skipVisible()));
  await send('Page.navigate', { url: PAGE + '?reset&prueba' });
  await sleep(1500);
  const introVisible = () => ev(`!document.querySelector('#btn-skip-intro').classList.contains('hidden')`);
  check('Con ?prueba no aparece "Saltar nivel" en el regalo', !(await skipVisible()));
  check('Con ?prueba aparece "Saltar intro" en el regalo', await introVisible());
  await clickSel('#btn-skip-intro');
  await sleep(900);
  check('Saltar intro va directo a crear el perfil', await active('#screen-profile'));
  await send('Page.navigate', { url: PAGE + '?prueba' });
  await sleep(1200);
  await ev(`startIntro()`);
  await sleep(2000);
  check('"Saltar intro" aparece en la pantalla negra', await introVisible());
  await clickSel('#btn-skip-intro');
  await sleep(5000);
  check('Saltar a mitad del texto no regresa a la portada', (await active('#screen-profile')) && !(await ev(`document.body.classList.contains('is-dark')`)));
  await send('Page.navigate', { url: PAGE + '?reset&prueba' });
  await sleep(1500);
  await ev(`localStorage.setItem('pibblenavidad-perfil', JSON.stringify({ name: 'Prueba', photo: 0 })); Levels.show()`);
  await sleep(800);
  check('Ya no existe el botón "Saltar nivel", ni con ?prueba', !(await skipVisible()));
  await openWordle();
  check('Tampoco dentro de un nivel', !(await skipVisible()));
  await clickSel('#btn-back');
  await sleep(800);
  await ev(`[0, 1, 2].forEach((i) => Progress.complete(i))`);

  // ---------- Tamaños de pantalla: cada palabra real ----------
  for (const [w, h, mobile] of [[1366, 657, false], [1920, 937, false], [390, 844, true], [360, 640, true], [414, 736, true]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
    for (const word of [0, 1, 3]) {
      await ev(`(() => { Wordle.stop(); LevelSave.set(0, { word: ${word}, history: [], row: 0, typing: '' }); showScreen('#screen-wordle'); Wordle.start(); })()`);
      await sleep(900);
      const m = await ev(`(() => {
        const kb = document.querySelector('#keyboard').getBoundingClientRect();
        const bd = document.querySelector('#board').getBoundingClientRect();
        const hd = document.querySelector('.w-header').getBoundingClientRect();
        const t = document.querySelector('#board .tile').getBoundingClientRect();
        return { kbBottom: kb.bottom, kbRight: kb.right, bdTop: bd.top, bdBottom: bd.bottom, hdBottom: hd.bottom, kbTop: kb.top, bdRight: bd.right, bdLeft: bd.left, tile: Math.round(t.width), W: innerWidth, H: innerHeight };
      })()`);
      const ok = m.kbBottom <= m.H + 1 && m.kbRight <= m.W + 1 && m.bdRight <= m.W && m.bdLeft >= 0 && m.bdTop >= m.hdBottom - 1 && m.bdBottom <= m.kbTop + 1 && m.tile >= 26;
      check(`Diseño ${w}x${h}, palabra ${word + 1}: todo visible sin encimarse`, ok, JSON.stringify(m));
      if (word === 0 && w === 390) await shot('wordle-pibble-yay-cel');
    }
    // La pista a la mitad de los intentos, ya dada (el globo más grande)
    for (const [hw, hist] of [[4, ['ZZZZZZZ', 'MMMMMMM', 'TTTTTTT']], [0, ['ZZZZZZZZZ', 'MMMMMMMMM', 'TTTTTTTTT']]]) {
    await ev(`(() => { Wordle.stop(); LevelSave.set(0, { word: ${hw}, history: ${JSON.stringify(hist)}, row: 3, typing: '', hint: true }); showScreen('#screen-wordle'); Wordle.start(); })()`);
    await sleep(1100);
    const hm = await ev(`(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const h = r('#w-hint'), kb = r('#keyboard'), bd = r('#board'), back = r('#btn-back');
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return { visible: !document.querySelector('#w-hint').classList.contains('hidden'), side: document.querySelector('#w-hint').classList.contains('side'), left: Math.round(h.left), right: Math.round(h.right), top: Math.round(h.top), bottom: Math.round(h.bottom), hitsKb: hit(h, kb), hitsBoard: hit(h, bd), hitsBack: hit(h, back), tile: Math.round(document.querySelector('#board .tile').getBoundingClientRect().width), W: innerWidth, H: innerHeight };
    })()`);
    const okH = hm.visible && hm.left >= 0 && hm.right <= hm.W && hm.top >= 0 && hm.bottom <= hm.H && !hm.hitsKb && !hm.hitsBack && !hm.hitsBoard && hm.tile >= 24;
    check(`Pista ${w}x${h}, palabra ${hw + 1}: el pibble se ve sin tapar el teclado ni el tablero`, okH, JSON.stringify(hm));
    if (w === 390) await shot('wordle-pista-cel-' + hw);
    if (w === 360) await shot('wordle-pista-cel360-' + hw);
    }
  }
  for (const [w, h, mobile] of [[1366, 657, false], [1920, 937, false], [390, 844, true], [360, 640, true], [414, 736, true]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
    await ev(`(() => { stopCurrentLevel(); LevelSave.set(1, { served: 4, step: 2 }); showScreen('#screen-emoliente'); Emoliente.start(); })()`);
    await sleep(1000);
    const m = await ev(`(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const hd = r('#screen-emoliente .w-header'), bb = r('#em-bubble'), st = r('#em-stage'), cart = r('#em-cart svg'), cu = r('#em-customer-img'), ing = r('#em-ingredients'), back = r('#btn-back-emoliente');
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return { ingBottom: Math.round(ing.bottom), ingRight: Math.round(ing.right), cartTop: Math.round(cart.top), cartBottom: Math.round(cart.bottom), cartW: Math.round(cart.width), cuW: Math.round(cu.width), bbBottom: Math.round(bb.bottom), bbTop: Math.round(bb.top), hdBottom: Math.round(hd.bottom), ingTop: Math.round(ing.top), backHitsTitle: hit(back, r('#screen-emoliente .w-title')), cartHitsCustomer: hit(cart, cu), chipsOut: [...document.querySelectorAll('#em-order .em-chip')].some(c => c.getBoundingClientRect().bottom > bb.bottom), W: innerWidth, H: innerHeight };
    })()`);
    const ok = m.ingBottom <= m.H && m.ingRight <= m.W && m.bbTop >= m.hdBottom - 1 && m.cartTop >= m.bbBottom - 30 && m.cartBottom <= m.ingTop + 2 && m.cartW >= 200 && m.cuW >= 70 && !m.backHitsTitle && !m.cartHitsCustomer && !m.chipsOut;
    check(`Diseño del carrito ${w}x${h}: todo visible sin encimarse`, ok, JSON.stringify(m));
    if (w === 390) await shot('em-pedido-cel');
    if (w === 360) await shot('em-pedido-cel360');
  }
  await ev(`(() => { stopCurrentLevel(); LevelSave.clear(1); })()`);
  for (const [w, h, mobile] of [[1366, 657, false], [1920, 937, false], [390, 844, true], [360, 640, true], [414, 736, true]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
    await ev(`(() => { stopCurrentLevel(); LevelSave.set(2, { stage: 0 }); Levels.show(); })()`);
    await sleep(500);
    await ev(`document.querySelector('.lv-node[data-level="2"]').click()`);
    await sleep(1200);
    await clickSel('#sp-stage');
    await sleep(1300);
    const m = await ev(`(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const st = r('#sp-stage'), hd = r('#screen-splunke .w-header'), back = r('#btn-back-splunke'), lives = r('#sp-lives'), title = r('#screen-splunke .w-title');
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return { stTop: Math.round(st.top), stBottom: Math.round(st.bottom), stH: Math.round(st.height), stW: Math.round(st.width), stRight: Math.round(st.right), hdBottom: Math.round(hd.bottom), livesRight: Math.round(lives.right), backHitsTitle: hit(back, title), canvasOk: document.querySelector('#sp-canvas').width > 0, W: innerWidth, H: innerHeight };
    })()`);
    const ok = m.stBottom <= m.H && m.stRight <= m.W && m.stTop >= m.hdBottom - 1 && m.stH >= 230 && m.livesRight <= m.W && !m.backHitsTitle && m.canvasOk;
    check(`Diseño de Super Splunke ${w}x${h}: todo visible sin encimarse`, ok, JSON.stringify(m));
    if (w === 390) await shot('sp-vuelo-cel');
    if (w === 360) await shot('sp-vuelo-cel360');
    await ev(`(() => { stopCurrentLevel(); XmasEnd.show(); })()`);
    await sleep(1600);
    const f = await ev(`(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      const sc = r('#xm-scene'), t = r('.xm-title'), btn = r('#xm-menu'), love = r('.xm-love');
      return { scTop: Math.round(sc.top), scBottom: Math.round(sc.bottom), tTop: Math.round(t.top), btnBottom: Math.round(btn.bottom), loveRight: Math.round(love.right), tRight: Math.round(t.right), tLeft: Math.round(t.left), W: innerWidth, H: innerHeight };
    })()`);
    const okF = f.scTop >= 0 && f.btnBottom <= f.H && f.tTop >= f.scBottom - 12 && f.loveRight <= f.W && f.tRight <= f.W && f.tLeft >= 0;
    check(`Diseño del final ${w}x${h}: todo visible`, okF, JSON.stringify(f));
    if (w === 390) await shot('final-arbolito-cel');
    if (w === 360) await shot('final-arbolito-cel360');
    await ev(`Confetti.stop()`);
  }
  await ev(`(() => { stopCurrentLevel(); LevelSave.clear(2); })()`);
  await send('Emulation.clearDeviceMetricsOverride');

  // =====================================================================
  //  ESCENARIOS DE BUGS: casos raros entre pantallas y juegos
  // =====================================================================
  await send('Page.navigate', { url: PAGE + '?reset&prueba' });
  await sleep(1000);
  check('Esc: ?reset se quita de la dirección (queda ?prueba)', (await ev(`location.search`)) === '?prueba');
  await send('Page.navigate', { url: PAGE + '?reset' });
  await sleep(1000);
  check('Esc: con solo ?reset la dirección queda limpia', (await ev(`location.search`)) === '');
  await ev(`localStorage.setItem('pibblenavidad-progreso', '[0]')`);
  await send('Page.reload');
  await sleep(1000);
  check('Esc: recargar después de ?reset ya no borra el progreso', (await ev(`localStorage.getItem('pibblenavidad-progreso')`)) === '[0]');

  // Salir del mapa durante la animación de desbloqueo
  await freshWithProfile();
  await ev(`(() => { Progress.complete(0); Levels.show({ unlock: 1 }); })()`);
  await sleep(300);
  await clickSel('.lv-node[data-level="1"] .lv-sticker');
  await sleep(200);
  check('Esc: tocar el nivel mientras se abre el candado no da aviso falso', (await active('#screen-levels')) && !(await ev(`document.querySelector('#lv-toast').classList.contains('show')`)));
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(2500);
  check('Esc: entrar a un nivel durante el desbloqueo no muestra el aviso en otra pantalla', (await active('#screen-wordle')) && !(await ev(`document.querySelector('#lv-toast').classList.contains('show')`)));
  await clickSel('#btn-back');
  await sleep(900);
  check('Esc: al volver, el nivel 2 ya está desbloqueado', (await nodeClass(1)).includes('current'));

  // Doble clic rápido en un nivel
  await ev(`(() => { const n = document.querySelector('.lv-node[data-level="0"]'); n.click(); n.click(); })()`);
  await sleep(900);
  check('Esc: doble clic en un nivel abre una sola partida', (await active('#screen-wordle')) && (await ev(`document.querySelectorAll('#board .row').length`)) === 6);
  await clickSel('#w-intro-go');
  await sleep(300);
  // Teclear durante la animación de acierto no ensucia la palabra siguiente
  await typeWord('PIBBLEYAY');
  await key('Enter');
  await sleep(3500);
  await typeWord('XYZ');
  await waitFor(`document.querySelector('#w-level').textContent === 'Palabra 2 de 5'`, 6000, 'palabra 2');
  await sleep(700);
  check('Esc: teclear durante el festejo no escribe en la palabra siguiente', (await rowText(0)) === '');
  await clickSel('#btn-back');
  await sleep(900);

  // El teclado en pantallas que no son de juego no hace nada
  await typeWord('ABC');
  await key('Enter');
  await sleep(500);
  check('Esc: escribir y Enter en el mapa no abren nada', await active('#screen-levels'));

  // Partidas guardadas inválidas (por ejemplo, si se cambian las palabras)
  await ev(`LevelSave.set(0, { word: 0, history: ['PIBBLE'], row: 1, typing: '' })`);
  await clickSel('.lv-node[data-level="0"] .lv-sticker');
  await sleep(1200);
  check('Esc: partida vieja (palabras del aniversario) empieza de cero sin romperse', (await introShown()) && (await rowText(0)) === '');
  await clickSel('#btn-back');
  await sleep(800);

  await ev(`(() => { Progress.complete(0); LevelSave.set(1, { served: 2, step: 99 }); Levels.show(); })()`);
  await sleep(900);
  await clickSel('.lv-node[data-level="1"] .lv-sticker');
  await sleep(1200);
  check('Esc: partida inválida del emoliente empieza de cero con la historia', (await active('#screen-emoliente')) && (await ev(`!document.querySelector('#em-story').classList.contains('hidden')`)));
  await clickSel('#btn-back-emoliente');
  await sleep(800);
  check('Esc: con la historia abierta, el botón Niveles vuelve al mapa', await active('#screen-levels'));

  // Serpentinas con el zoom del navegador por debajo de 100 % (laptop): no deben quedarse pegadas
  for (const dpr of [0.8, 0.9, 1.25]) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 657, deviceScaleFactor: dpr, mobile: false });
    await sleep(300);
    await ev(`(() => { Confetti.rain(1200); Confetti.burst(innerWidth / 2, innerHeight / 2, 120); })()`);
    await sleep(1000);
    const during = await confettiPixels();
    await waitFor(`(() => { const c = document.querySelector('#confetti'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; })()`, 15000, 'serpentinas zoom ' + dpr);
    check(`Esc: con zoom ${Math.round(dpr * 100)} % las serpentinas se borran del todo al terminar`, during > 0);
  }
  await send('Emulation.clearDeviceMetricsOverride');

  // Salir con "Niveles" justo cuando aparece el final no completa el nivel por su cuenta
  await ev(`LevelSave.set(0, { word: 4, history: [], row: 0, typing: '' })`);
  await openWordle();
  await typeWord('FAMILIA');
  await key('Enter');
  await waitFor(`document.querySelector('#screen-finale').classList.contains('active')`, 7000, 'final');
  await ev(`(() => { const p = document.querySelector('#finale-pet'), r = p.getBoundingClientRect();
    for (let i = 0; i < 30; i++) p.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true })); })()`);
  await ev(`(() => { stopCurrentLevel(); Levels.show(); })()`);
  await sleep(2000);
  check('Esc: cortar el final a mitad de la animación no salta a "completado"', await active('#screen-levels'));

  // Saltar intro (modo prueba) justo al abrir el regalo: sin lluvia de confeti en el perfil
  await send('Page.navigate', { url: PAGE + '?reset&prueba' });
  await sleep(1200);
  await ev(`(() => { const p = document.querySelector('#gift'), r = p.getBoundingClientRect();
    for (let i = 0; i < 25; i++) p.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, bubbles: true })); })()`);
  await sleep(200);
  await clickSel('#btn-skip-intro');
  await sleep(6000);
  const px = await confettiPixels();
  check('Esc: saltar intro al abrir el regalo no deja confeti lloviendo', (await active('#screen-profile')) && px === 0, px + ' px');

  // ---------- Capturas para revisar el diseño ----------
  for (const [w, h, mobile, tag] of [[1366, 768, false, 'pc'], [390, 844, true, 'cel']]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
    await send('Page.navigate', { url: PAGE + '?reset' });
    await sleep(1800);
    if (tag === 'cel') await shot('regalo-cel');
    await ev(`showScreen('#screen-title')`);
    await sleep(2000);
    await shot('portada-' + tag);
    await ev(`Profile.edit()`);
    await ev(`(() => { document.querySelector('#pf-name').value = 'Pibble'; document.querySelector('#pf-name').dispatchEvent(new Event('input')); document.querySelector('.pf-option[data-i="0"]').click(); })()`);
    await sleep(1200);
    await shot('perfil-' + tag);
    await ev(`document.querySelector('#btn-profile-done').click()`);
    await sleep(1500);
    await shot('niveles-' + tag);
    if (tag === 'cel') {
      await ev(`document.querySelector('.lv-node[data-level="0"]').click()`);
      await sleep(1500);
      await shot('wordle-intro-cel');
      await ev(`Finale.show(() => {})`);
      await sleep(1500);
      await shot('final-pancita-cel');
    }
  }

  check('Sin errores de JavaScript', consoleErrors.length === 0, consoleErrors.join(' | '));
} catch (e) {
  check('Ejecución completa', false, e.message);
} finally {
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} pruebas pasaron`);
  ws.close();
  chrome.kill();
  // Esperar a que Chrome suelte los archivos y borrar su perfil temporal
  for (let i = 0; i < 20; i++) {
    try {
      rmSync(profile, { recursive: true, force: true });
      break;
    } catch {
      await sleep(250);
    }
  }
  process.exit(failed ? 1 : 0);
}

