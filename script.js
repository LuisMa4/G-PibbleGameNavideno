// =============================================
//  CONFIGURACIÓN — cambia aquí las palabras
//  (cualquier largo, sin tildes; un espacio separa dos palabras y no se escribe)
// =============================================
const WORDS = ['PIBBLE YAY', 'REGALO', 'SABRINA', 'FORTNITE', 'FAMILIA'];
// Pista de cada palabra: a la mitad de los intentos aparece un pibble y, si le soba la pancita, la dice
const WORD_HINTS = [
  'Canción de pibbles',
  'Sinónimo de obsequio',
  'Cantante favorita de tlupli',
  'Reclamas un regalo diario ahí',
  'Lo que somos y en un futuro también formaremos',
];
// Cuánto hay que sobarle la pancita al pibble de la pista (en píxeles recorridos)
const HINT_DISTANCE = 900;
const HINT_TAP_VALUE = 150;
// Cuánto hay que sobar el regalo del inicio (en píxeles recorridos)
const PET_DISTANCE = 3000;
// Un toque cuenta como este tanto de caricia
const PET_TAP_VALUE = 150;
const MAX_TRIES = 6;

// Nivel 1, sistema de vidas: si se llenan los 6 intentos sin acertar, hay que revivir al pibble
// sobándole la Belly antes de que se acabe el tiempo (en píxeles recorridos y milisegundos)
const BELLY_DISTANCE = 1100;
const BELLY_TAP_VALUE = 150;
const REVIVE_TIME_MS = 8000;
const REVIVE_VIDEO_SRC = 'img/pibble-explota.mp4';

// Nivel 1, final: después de la última palabra hay que sobarle la pancita al pibble (sin tiempo)
const FINALE_DISTANCE = 1800;
const FINALE_TAP_VALUE = 150;
const FINALE_TITLE = '¡Arriba, lo lograste, sobémosle la belly al pibble!';

// Los pibbles navideños (suben por los costados durante los juegos)
const PIBBLES = [1, 2, 3, 4, 5, 6].map((n) => `img/navidad/n${n}.png`);
const SIDE_IMAGES = PIBBLES;

// Un mensaje por cada palabra adivinada, en orden
const SWEET_WINS = [
  '¡Eso papita!',
  '¡Muy bien amorcitoo!',
  '¡Queee otro masss!',
  '¡Muy bien tlupliii!',
  '¡Washeenle la belly a esa pibbleee!',
];

const $ = (sel) => document.querySelector(sel);

// Modo de prueba: abre la página con ?prueba para ver el botón "Saltar intro"
// TEMPORAL: en localhost los botones de prueba salen siempre (quitar la segunda condición para eliminarlo)
const TEST_MODE =
  new URLSearchParams(location.search).has('prueba') || ['localhost', '127.0.0.1'].includes(location.hostname);
const INTRO_SCREENS = ['#screen-gift', '#screen-intro', '#screen-title'];
let introSkipped = false;
// Pantallas donde se ve el perfil arriba a la derecha
const PROFILE_SCREENS = ['#screen-levels', '#screen-wordle', '#screen-emoliente', '#screen-splunke', '#screen-done', '#screen-soon'];
// Pantallas de juego: fondo celeste con piso de nieve y copos cayendo
const WINTER_SCREENS = ['#screen-wordle', '#screen-finale', '#screen-emoliente', '#screen-splunke', '#screen-soon', '#screen-xmas'];

// =============================================
//  NIVEL 2 — El emoliente de Pompompurin (Flan): servir 5 emolientes a los pibbles
// =============================================
// La historia que se cuenta al empezar (una pantalla por frase)
const EMOLIENTE_STORY = [
  'Este es Pompompurin, pero sus amigos le dicen perrito Flan. Tiene un carrito de emolientes.',
  'Pero hoy el perrito Flan se lastimó su manito y no puede servir solito.',
  'Los pibbles tienen hambre y frío. Ayúdalo a servirles emolientes para que el perrito Flan pueda volver a casa a recibir la navidad con su flaquita.',
];
// Ingredientes, en el orden de los botones (color: el de su capa en el vaso)
const EMOLIENTE_INGREDIENTS = [
  { id: 'vaso', label: 'Vaso' },
  { id: 'emoliente', label: 'Emoliente', color: '#8a4a1c' },
  { id: 'linaza', label: 'Linaza', color: '#d9a25a' },
  { id: 'sabila', label: 'Sábila', color: '#dff3c9' },
  { id: 'alfalfa', label: 'Alfalfa', color: '#4e9a2e' },
  { id: 'miel', label: 'Miel', color: '#f2b01e' },
  { id: 'limon', label: 'Limón', color: '#e3ec4a' },
];
// Los 5 pibbles: qué piden (en orden, siempre empieza con el vaso) y cómo agradecen
const EMOLIENTE_ORDERS = [
  { pibble: 'img/navidad/n2.png', say: '¡Hola perrito Flan! Un emoliente con miel, porfa', items: ['vaso', 'emoliente', 'miel'], thanks: '¡Gracias perrito Flan! Está bien calientito' },
  { pibble: 'img/navidad/n4.png', say: '¡Qué frío! Uno con linaza y limón', items: ['vaso', 'emoliente', 'linaza', 'limon'], thanks: '¡Gracias! Justo lo que necesitaba con este frío' },
  { pibble: 'img/navidad/n6.png', say: 'Uno con sábila y miel, para mi garganta', items: ['vaso', 'emoliente', 'sabila', 'miel'], thanks: '¡Muchas gracias! Ya me siento mejor' },
  { pibble: 'img/navidad/n3.png', say: '¡Yo quiero el especial! Alfalfa, linaza y limón', items: ['vaso', 'emoliente', 'alfalfa', 'linaza', 'limon'], thanks: '¡Gracias perrito Flan! Feliz navidad' },
  { pibble: 'img/navidad/n5.png', say: 'Uno con todo: sábila, alfalfa y miel', items: ['vaso', 'emoliente', 'sabila', 'alfalfa', 'miel'], thanks: '¡Gracias! Ya puedes ir a casa con tu flaquita' },
];
const EMOLIENTE_END = '¡Gracias por ayudarme! Ya puedo volver a casa a pasar la navidad con mi flaquita';

// =============================================
//  NIVEL 3 — Super Splunke reparte regalos: volar por las calles esquivando obstáculos
// =============================================
// Vidas por intento: cada golpe quita una; sin vidas se cae y hay que sobarle la pancita a un pibble
const SPLUNKE_LIVES = 5;
// La historia del inicio (imagen y frase por pantalla)
const SPLUNKE_STORY = [
  { img: 'img/splunke/splunke.png', text: 'Este es Super Splunke, el perrito superhéroe de la navidad.' },
  { img: 'img/splunke/splunke.png', text: 'Esta noche tiene que llevarles sus regalos a 3 pibbles, volando por las calles.' },
  { img: 'img/splunke/splunke.png', text: 'Toca la pantalla (o presiona espacio) para que vuele. Esquiva los gatos, los shampoos, las barreras y las abejas.' },
];
// Antes del último pibble aparece el perrito con chupete
const SPLUNKE_BOSS_INTRO = [
  { img: 'img/splunke/chupete.png', text: '¡Oh no! El perrito con chupete quiere quedarse con el último regalo.' },
  { img: 'img/splunke/chupete.png', text: 'Te va a lanzar pelotas. Esquívalas todas hasta que se canse.' },
];
const SPLUNKE_FALL_TITLE = '¡Super Splunke se cayó! Sóbale la pancita al pibble para que lo intente otra vez';
// Si esquiva todo, Super Splunke lanza su ataque final: aliento apestoso con nubes verdes
const SPLUNKE_ATTACK = '¡Ataque final: aliento apestoso!';
const SPLUNKE_BOSS_DEFEATED = '¡Puaj! ¡Qué apestoso!';
// Los 3 pibbles que esperan su regalo. seconds: lo que dura el vuelo; speed: qué tan rápido vienen
// los obstáculos; every: cada cuántos segundos sale uno; bees/combos: probabilidad de abeja sola
// o de obstáculo en el piso con abeja encima (dejando un hueco para pasar)
const SPLUNKE_STAGES = [
  { kind: 'run', pibble: 'img/navidad/n3.png', thanks: '¡Gracias, Super Splunke!', seconds: 26, speed: 230, every: [1.6, 2.2], bees: 0.3, combos: 0 },
  { kind: 'run', pibble: 'img/navidad/n6.png', thanks: '¡Un regalo para mí! Gracias, Super Splunke', seconds: 32, speed: 265, every: [1.3, 1.8], bees: 0.4, combos: 0.35 },
  { kind: 'boss', pibble: 'img/navidad/n5.png', thanks: '¡Me salvaste la navidad, Super Splunke!', seconds: 25 },
];

// Fotos para el avatar (completas, en vertical 3:4)
// "pos" ajusta qué parte de la foto se ve si el marco la recorta
const AVATARS = [1, 2, 3, 4, 5, 6].map((n) => ({ src: `img/avatars/avatar${n}.jpg`, pos: '50% 50%' }));

// =============================================
//  Utilidades de pantalla
// =============================================
function showScreen(id) {
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  document.querySelectorAll('.screen').forEach((s) => {
    s.classList.remove('active');
    // Las pantallas ocultas no reciben foco ni teclas (evita "clics" fantasma con Enter)
    s.inert = true;
  });
  $(id).classList.add('active');
  $(id).inert = false;
  $('#btn-skip-intro').classList.toggle('hidden', !(TEST_MODE && INTRO_SCREENS.includes(id)));
  $('#profile-chip').classList.toggle('hidden', !PROFILE_SCREENS.includes(id) || !Profile.get());
  // Solo se puede editar el perfil desde la selección de niveles
  $('#profile-chip').disabled = id !== '#screen-levels';
  // Pantallas de juego: cielo celeste, piso de nieve y copos
  const winter = WINTER_SCREENS.includes(id);
  document.body.classList.toggle('winter', winter);
  // El final con el arbolito es de noche
  document.body.classList.toggle('night', id === '#screen-xmas');
  if (winter) Snow.start();
  else Snow.stop();
}
document.querySelectorAll('.screen:not(.active)').forEach((s) => (s.inert = true));

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// =============================================
//  Nieve cayendo (solo en las pantallas de juego)
// =============================================
const Snow = (() => {
  const canvas = $('#snow');
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let running = false;
  let rafId = null;

  function resize() {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    // Más copos en pantallas grandes
    const want = Math.round(Math.min(160, (innerWidth * innerHeight) / 9000));
    while (flakes.length < want) flakes.push(newFlake(true));
    flakes.length = want;
  }

  function newFlake(anywhere) {
    const r = 1.2 + Math.random() * 3.3;
    return {
      x: Math.random() * innerWidth,
      y: anywhere ? Math.random() * innerHeight : -10,
      r,
      // Los copos grandes caen más rápido (parecen más cerca)
      vy: 0.35 + r * 0.22 + Math.random() * 0.3,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.018,
      alpha: 0.55 + Math.random() * 0.45,
    };
  }

  function clearAll() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function loop() {
    clearAll();
    for (const f of flakes) {
      f.sway += f.swaySpeed;
      f.x += Math.sin(f.sway) * 0.5;
      f.y += f.vy;
      if (f.y > innerHeight + 10) Object.assign(f, newFlake(false));
      if (f.x < -10) f.x = innerWidth + 10;
      if (f.x > innerWidth + 10) f.x = -10;
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();

  return {
    running: () => running,
    start() {
      if (running) return;
      running = true;
      canvas.classList.add('on');
      rafId = requestAnimationFrame(loop);
    },
    stop() {
      if (!running) return;
      running = false;
      canvas.classList.remove('on');
      cancelAnimationFrame(rafId);
      clearAll();
    },
  };
})();

// =============================================
//  Imágenes subiendo por los costados
// =============================================
(function floatingImages() {
  const bg = $('#hearts-bg');
  const perSide = 6;
  for (let i = 0; i < perSide * 2; i++) {
    const img = document.createElement('img');
    img.className = 'float-heart';
    img.src = SIDE_IMAGES[i % SIDE_IMAGES.length];
    img.alt = '';
    const size = 55 + Math.random() * 35;
    img.style.width = size + 'px';
    // Mitad a la izquierda, mitad a la derecha
    if (i % 2 === 0) img.style.left = Math.random() * 6 + 'vw';
    else img.style.right = Math.random() * 6 + 'vw';
    img.style.animationDuration = 12 + Math.random() * 8 + 's';
    img.style.animationDelay = -Math.random() * 20 + 's';
    bg.appendChild(img);
  }
})();

// =============================================
//  Confeti + serpentinas (canvas)
// =============================================
const Confetti = (() => {
  const canvas = $('#confetti');
  const ctx = canvas.getContext('2d');
  const colors = ['#ff8fb1', '#e75a8a', '#ffe066', '#a0e7e5', '#b4a7f5', '#ffffff', '#6fcf97', '#ffb4a2'];
  let particles = [];
  let running = false;
  let rainUntil = 0;
  let rainRate = 3; // piezas por cuadro (puede ser fraccionario)
  let rainAcc = 0;

  function resize() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function spawn(opts = {}) {
    const W = window.innerWidth;
    const fromBurst = opts.x !== undefined;
    const isStreamer = Math.random() < (opts.streamerRatio ?? 0.3);
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 8;
    particles.push({
      type: isStreamer ? 'streamer' : Math.random() < 0.7 ? 'rect' : 'circle',
      x: fromBurst ? opts.x : Math.random() * W,
      y: fromBurst ? opts.y : -30 - Math.random() * 100,
      vx: fromBurst ? Math.cos(angle) * speed : (Math.random() - 0.5) * 1.5,
      vy: fromBurst ? Math.sin(angle) * speed - 4 : 1.5 + Math.random() * 3,
      size: 6 + Math.random() * 7,
      len: 40 + Math.random() * 50,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2,
      color: colors[(Math.random() * colors.length) | 0],
    });
  }

  function draw(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    if (p.type === 'rect') {
      ctx.scale(1, Math.cos(p.phase));
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size / 1.5);
    } else if (p.type === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Serpentina: cinta ondulada
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const yy = t * p.len - p.len / 2;
        const xx = Math.sin(p.phase + t * 9) * 7;
        i === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Borra el lienzo entero. Con el zoom del navegador por debajo de 100 % (devicePixelRatio < 1),
  // clearRect con la escala puesta solo borraba una parte y las serpentinas se quedaban pegadas abajo y a un lado.
  function clearAll() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function loop() {
    const H = window.innerHeight;
    // Si cambió el zoom sin evento resize, ajustar el lienzo
    if (canvas.width !== Math.floor(window.innerWidth * devicePixelRatio)) resize();
    clearAll();
    if (performance.now() < rainUntil) {
      rainAcc += rainRate;
      for (; rainAcc >= 1; rainAcc--) spawn({ streamerRatio: 0.35 });
    }
    particles.forEach((p) => {
      p.vy += 0.06;
      p.vx *= 0.99;
      if (p.vy > 4.5) p.vy = 4.5;
      p.x += p.vx + Math.sin(p.phase) * 0.6;
      p.y += p.vy;
      p.rot += p.vr;
      p.phase += 0.08;
      draw(p);
    });
    particles = particles.filter((p) => p.y < H + 80);
    if (particles.length || performance.now() < rainUntil) {
      requestAnimationFrame(loop);
    } else {
      running = false;
      clearAll();
    }
  }

  function start() {
    if (!running) {
      running = true;
      requestAnimationFrame(loop);
    }
  }

  return {
    stop() {
      rainUntil = 0;
      particles = [];
      clearAll();
    },
    // rate: piezas por cuadro (3 por defecto; menos = lluvia más suave)
    rain(ms, rate = 3) {
      rainRate = rate;
      rainUntil = performance.now() + ms;
      start();
    },
    burst(x, y, count = 80) {
      for (let i = 0; i < count; i++) spawn({ x, y, streamerRatio: 0.25 });
      start();
    },
  };
})();

// =============================================
//  PANTALLA 1 — El regalo de navidad: se soba hasta que se abre
// =============================================
(function giftScreen() {
  const gift = $('#gift');
  const bar = $('#tap-bar');
  let love = 0;
  let opened = false;
  let last = null;
  let sparkDist = 0;
  let wiggleAt = 0;

  function sparkle(x, y) {
    const colors = ['#ffffff', '#ffe066', '#2fa560', '#ff5a5f'];
    for (let i = 0; i < 6; i++) {
      const h = document.createElement('span');
      h.className = 'tap-heart';
      h.style.background = colors[(Math.random() * colors.length) | 0];
      h.style.left = x + 'px';
      h.style.top = y + 'px';
      h.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
      h.style.setProperty('--dy', -40 - Math.random() * 120 + 'px');
      h.style.setProperty('--rot', (Math.random() - 0.5) * 90 + 'deg');
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 900);
    }
  }

  function wiggle() {
    // El regalo se sacude como mucho cada 350 ms
    const now = performance.now();
    if (now - wiggleAt < 350) return;
    wiggleAt = now;
    gift.classList.remove('wiggle');
    void gift.offsetWidth;
    gift.classList.add('wiggle');
  }

  function addLove(amount, e) {
    if (opened) return;
    love += amount;
    const progress = Math.min(love / PET_DISTANCE, 1);
    bar.style.width = progress * 100 + '%';
    gift.style.setProperty('--s', 1 + progress * 0.12);
    // La tapa se va soltando y empieza a brillar
    gift.style.setProperty('--glow', progress);

    // Se inclina hacia donde está la mano
    const r = gift.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    gift.style.setProperty('--tilt', Math.max(-1, Math.min(1, dx)) * 6 + 'deg');
    wiggle();

    if (love >= PET_DISTANCE) openGift();
  }

  // Tocar también cuenta
  gift.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY };
    sparkle(e.clientX, e.clientY);
    addLove(PET_TAP_VALUE, e);
  });

  // Pasar el mouse por encima (o deslizar el dedo) lo va abriendo
  gift.addEventListener('pointermove', (e) => {
    if (opened) return;
    if (e.pointerType !== 'mouse' && e.buttons === 0) return;
    if (last) {
      const d = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      sparkDist += d;
      if (sparkDist > 60) {
        sparkDist = 0;
        sparkle(e.clientX, e.clientY);
      }
      addLove(d, e);
    }
    last = { x: e.clientX, y: e.clientY };
  });

  gift.addEventListener('pointerleave', () => {
    last = null;
    gift.style.setProperty('--tilt', '0deg');
  });

  async function openGift() {
    opened = true;
    document.querySelector('#screen-gift .tap-progress').style.opacity = 0;
    gift.style.setProperty('--tilt', '0deg');
    gift.classList.remove('wiggle');
    // Sale volando la tapa y se ve la luz de adentro
    gift.classList.add('open');

    const r = gift.getBoundingClientRect();
    Confetti.burst(r.left + r.width / 2, r.top + r.height * 0.35, 140);

    await sleep(1000);
    gift.classList.add('gone');
    await sleep(400);
    gift.classList.add('hidden');
    $('#xmas-msg').classList.remove('hidden');
    // Si en ese tiempo saltó la intro (modo de prueba), no llover confeti en otra pantalla
    if (!introSkipped) Confetti.rain(7000);
  }

  $('#btn-continue').addEventListener('click', (e) => {
    e.currentTarget.disabled = true;
    startIntro();
  });
})();

// =============================================
//  PANTALLA 2 — Intro negra con máquina de escribir
// =============================================
// El mensaje del usuario. br: salto de línea · glow: palabra que brilla
const INTRO_TEXT = [
  { text: 'Perdóname amorcito...' },
  { br: true },
  { text: 'Pensé que tu regalo llegaría a tiempo, pero deben crucificar a Olva...' },
  { br: true },
  { text: 'Sin embargo... te preparé esta ' },
  { text: 'sorpresita', glow: true },
  { text: ' para que la puedas jugar unos minutitos al menos :)' },
];

async function startIntro() {
  Confetti.stop();
  document.body.classList.add('is-dark');
  showScreen('#screen-intro');
  await sleep(1200);
  if (introSkipped) return;

  const el = $('#typed');
  el.innerHTML = '';
  const cursor = document.createElement('span');
  cursor.className = 'cursor';

  for (const part of INTRO_TEXT) {
    if (part.br) {
      el.appendChild(document.createElement('br'));
      await sleep(500);
      continue;
    }
    const span = document.createElement('span');
    if (part.glow) span.className = 'glow-word';
    el.appendChild(span);
    el.appendChild(cursor);
    for (const ch of part.text) {
      if (introSkipped) return;
      span.textContent += ch;
      await sleep(ch === '.' ? 320 : ch === ',' ? 220 : 48);
    }
  }
  await sleep(2600);
  if (introSkipped) return;
  document.body.classList.remove('is-dark');
  showScreen('#screen-title');
}

// =============================================
//  PANTALLA 3 — Portada "El Pibble Juego"
// =============================================
(function titleScreen() {
  // Cada letra de "Pibble" se mueve por separado
  const word = $('#gt-pibble');
  word.innerHTML = [...word.textContent]
    .map((ch, i) => `<span style="--i:${i}">${ch}</span>`)
    .join('');

  $('#btn-play').addEventListener('click', (e) => {
    e.currentTarget.blur();
    // La primera vez debe crear su perfil
    if (Profile.get()) Levels.show();
    else Profile.edit();
  });
})();

// =============================================
//  Perfil: nombre + foto
// =============================================
// Pinta una foto de avatar dentro de un círculo (o su número si falta el archivo)
const SANTA_HAT = `<svg class="pf-hat" viewBox="0 0 64 54" aria-hidden="true">
  <path d="M9 41C12 22 25 8 41 7c10-.6 17 6 16 16-3-4-7-5-10-2l6 20z" fill="#e0242f" />
  <path d="M41 7c10-.6 17 6 16 16-3-4-7-5-10-2C46 14 44 10 41 7z" fill="#b5121f" />
  <path d="M15 30c5-11 13-18 22-20" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="3" stroke-linecap="round" />
  <rect x="3" y="37" width="56" height="13" rx="6.5" fill="#ffffff" stroke="#dbe5ee" stroke-width="1.5" />
  <circle cx="56" cy="23" r="7" fill="#ffffff" stroke="#dbe5ee" stroke-width="1.5" />
</svg>`;

function paintAvatar(el, index) {
  el.innerHTML = '';
  el.classList.remove('empty', 'missing');
  if (index == null) {
    el.classList.add('empty');
    return;
  }
  const a = AVATARS[index];
  const img = document.createElement('img');
  img.src = a.src;
  img.alt = '';
  img.draggable = false;
  img.style.objectPosition = a.pos;
  img.onerror = () => {
    el.classList.add('missing');
    el.dataset.n = index + 1;
    img.remove();
  };
  el.appendChild(img);
  // Gorrito de navidad encima de la foto
  el.insertAdjacentHTML('beforeend', SANTA_HAT);
}

const Profile = (() => {
  const KEY = 'pibblenavidad-perfil';
  const input = $('#pf-name');
  const grid = $('#pf-photos');
  const doneBtn = $('#btn-profile-done');
  let profile = null;
  let draft = { name: '', photo: null };

  try {
    if (new URLSearchParams(location.search).has('reset')) localStorage.removeItem(KEY);
    profile = JSON.parse(localStorage.getItem(KEY));
  } catch {
    profile = null;
  }

  function cleanName() {
    return input.value.trim().replace(/\s+/g, ' ');
  }

  function refresh() {
    draft.name = cleanName();
    $('#pf-preview-name').textContent = draft.name || 'Tu nombre';
    $('#pf-preview-name').classList.toggle('placeholder', !draft.name);
    doneBtn.disabled = !draft.name || draft.photo == null;
    grid.querySelectorAll('.pf-option').forEach((b) => {
      const on = Number(b.dataset.i) === draft.photo;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-checked', on);
    });
  }

  function buildGrid() {
    grid.innerHTML = '';
    AVATARS.forEach((_, i) => {
      const b = document.createElement('button');
      b.className = 'pf-option';
      b.dataset.i = i;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', `Foto ${i + 1}`);
      const circle = document.createElement('span');
      circle.className = 'pf-avatar';
      paintAvatar(circle, i);
      b.appendChild(circle);
      b.insertAdjacentHTML('beforeend', CHECK_SVG.replace('lv-check', 'lv-check pf-check'));
      b.addEventListener('click', () => {
        draft.photo = i;
        const prev = $('#pf-preview-photo');
        paintAvatar(prev, i);
        prev.classList.remove('pop');
        void prev.offsetWidth;
        prev.classList.add('pop');
        refresh();
      });
      grid.appendChild(b);
    });
  }

  function paintChip() {
    if (!profile) return;
    paintAvatar($('#chip-photo'), profile.photo);
    $('#chip-name').textContent = profile.name;
  }

  input.addEventListener('input', refresh);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !doneBtn.disabled) doneBtn.click();
  });

  doneBtn.addEventListener('click', (e) => {
    e.currentTarget.blur();
    if (doneBtn.disabled) return;
    profile = { name: draft.name, photo: draft.photo };
    try {
      localStorage.setItem(KEY, JSON.stringify(profile));
    } catch {}
    paintChip();
    Levels.show();
  });

  $('#profile-chip').addEventListener('click', () => Profile.edit());

  paintChip();

  return {
    get: () => profile,
    edit() {
      draft = profile ? { ...profile } : { name: '', photo: null };
      input.value = draft.name;
      buildGrid();
      paintAvatar($('#pf-preview-photo'), draft.photo);
      refresh();
      showScreen('#screen-profile');
      setTimeout(() => input.focus(), 600);
    },
  };
})();

// =============================================
//  Progreso guardado (qué niveles ya completó)
// =============================================
const Progress = (() => {
  const KEY = 'pibblenavidad-progreso';
  let completed = [];
  try {
    if (new URLSearchParams(location.search).has('reset')) localStorage.removeItem(KEY);
    completed = JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    completed = [];
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(completed));
    } catch {}
  }

  return {
    isDone: (i) => completed.includes(i),
    // Los niveles se desbloquean uno por uno
    isUnlocked: (i) => i === 0 || completed.includes(i - 1),
    doneCount: () => completed.length,
    // Devuelve true si es la primera vez que lo completa
    complete(i) {
      if (completed.includes(i)) return false;
      completed.push(i);
      save();
      return true;
    },
  };
})();

// =============================================
//  Partida en curso de cada nivel (para salir y volver sin perder lo avanzado)
// =============================================
const LevelSave = (() => {
  const KEY = 'pibblenavidad-partida';
  let data = {};
  try {
    if (new URLSearchParams(location.search).has('reset')) localStorage.removeItem(KEY);
    data = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    data = {};
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {}
  }

  return {
    get: (i) => data[i] || null,
    has: (i) => !!data[i],
    set(i, state) {
      data[i] = state;
      save();
    },
    // Se borra al completar el nivel, así "Jugar otra vez" empieza de cero
    clear(i) {
      delete data[i];
      save();
    },
  };
})();

// =============================================
//  PANTALLA 4 — Selección de niveles
// =============================================
// screen: pantalla del juego. play/stop: empezar y cortar el juego (sin play → pantalla "pronto")
const LEVELS = [
  {
    name: 'La pibble palabra navideña',
    screen: '#screen-wordle',
    play: () => Wordle.start(),
    stop: () => {
      Wordle.stop();
      Finale.stop();
    },
    doneTitle: '¡Encontraste tu primer regalo!',
    doneSub: 'Les enseñaste a los pibbles las 5 cosas más importantes de la navidad',
  },
  {
    name: 'El emoliente de Pompompurin',
    screen: '#screen-emoliente',
    play: () => Emoliente.start(),
    stop: () => Emoliente.stop(),
    sidePibbles: false,
    doneTitle: '¡Encontraste tu segundo regalo!',
    doneSub: 'Ayudaste al perrito Flan a servir 5 emolientes y llegó a casa para pasar la navidad con su flaquita',
  },
  {
    name: 'Super Splunke reparte regalos',
    screen: '#screen-splunke',
    play: () => Splunke.start(),
    stop: () => {
      Splunke.stop();
      Finale.stop();
    },
    sidePibbles: false,
    // Último nivel: en vez de "nivel completado" sale el arbolito con todos celebrando
    ending: () => XmasEnd.show(),
  },
];

const LOCK_SVG = `<svg class="lv-lock" viewBox="0 0 24 24" aria-hidden="true">
  <path class="shackle" d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" />
  <rect x="4.5" y="11" width="15" height="10.5" rx="3" />
</svg>`;
const CHECK_SVG = `<svg class="lv-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4 4L18.5 7.5" /></svg>`;

const Levels = (() => {
  const map = $('#level-map');
  const path = $('#level-path');
  const buddy = $('#level-buddy');
  const toastEl = $('#lv-toast');
  let pendingUnlock = null;
  let unlockToken = 0;
  let current = 0;
  let toastTimer;

  function stateOf(i) {
    if (i === pendingUnlock) return 'locked';
    if (Progress.isDone(i)) return 'done';
    if (Progress.isUnlocked(i)) return 'current';
    return 'locked';
  }

  function hintFor(i, state) {
    if (state === 'locked') return `Completa el nivel ${i}`;
    if (LevelSave.has(i)) return 'Continuar';
    if (state === 'done') return 'Jugar otra vez';
    return 'Jugar';
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  function nodeHTML(i, state) {
    return `
      <span class="lv-sticker">
        <span class="lv-num">${i + 1}</span>
        ${state === 'locked' ? LOCK_SVG : ''}
        ${state === 'done' ? CHECK_SVG : ''}
      </span>
      <span class="lv-text">
        <span class="lv-name">${LEVELS[i].name}</span>
        <span class="lv-hint">${hintFor(i, state)}</span>
      </span>`;
  }

  function setNode(node, i) {
    const state = stateOf(i);
    node.className = `lv-node ${i % 2 ? 'right' : 'left'} ${state}`;
    node.innerHTML = nodeHTML(i, state);
    node.setAttribute('aria-label', `Nivel ${i + 1}: ${LEVELS[i].name}. ${hintFor(i, state)}`);
  }

  function render() {
    map.querySelectorAll('.lv-node').forEach((n) => n.remove());
    LEVELS.forEach((_, i) => {
      const node = document.createElement('button');
      node.dataset.level = i;
      setNode(node, i);
      node.addEventListener('click', () => choose(i, node));
      map.appendChild(node);
    });
    const done = Progress.doneCount();
    $('#lv-count').textContent = `${Math.min(done, LEVELS.length)} de ${LEVELS.length} completados`;
  }

  function centerOf(el) {
    const m = map.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - m.left + r.width / 2, y: r.top - m.top + r.height / 2 };
  }

  // Dibuja el caminito punteado que une los stickers
  function drawPath() {
    const stickers = [...map.querySelectorAll('.lv-sticker')];
    const pts = stickers.map(centerOf);
    path.setAttribute('viewBox', `0 0 ${map.clientWidth} ${map.clientHeight}`);
    let d = '';
    let dDone = '';
    pts.forEach((p, i) => {
      if (i === 0) {
        d = `M${p.x} ${p.y}`;
        dDone = d;
        return;
      }
      const a = pts[i - 1];
      const midX = (a.x + p.x) / 2;
      const seg =
        Math.abs(p.x - a.x) > Math.abs(p.y - a.y)
          ? // Mapa en fila: curva en "S" que pasa entre los niveles
            ` C${midX} ${a.y} ${midX} ${p.y} ${p.x} ${p.y}`
          : // Mapa en columna: sale de lado del sticker y baja al siguiente, sin cruzar los nombres
            ` C${p.x} ${a.y} ${p.x} ${a.y} ${p.x} ${p.y}`;
      d += seg;
      if (stateOf(i) !== 'locked') dDone += seg;
    });
    path.innerHTML = `<path class="trail" d="${d}" /><path class="trail-done" d="${dDone}" />`;
  }

  // El pibble se sienta junto al nivel que toca jugar
  function placeBuddy() {
    const idx = LEVELS.findIndex((_, i) => stateOf(i) === 'current');
    if (idx === -1) {
      buddy.classList.add('away');
      return;
    }
    buddy.classList.remove('away');
    const node = map.querySelector(`.lv-node[data-level="${idx}"]`);
    const sticker = node.querySelector('.lv-sticker');
    // Sentado encima del sticker, hacia el lado contrario al caminito
    const c = centerOf(sticker);
    const side = idx % 2 ? 1 : -1;
    buddy.style.left = c.x + side * sticker.offsetWidth * 0.32 + 'px';
    buddy.style.top = c.y - sticker.offsetHeight * 0.62 + 'px';
    buddy.classList.toggle('flip', side > 0);
  }

  function layout() {
    drawPath();
    placeBuddy();
    // En pantallas bajas, mostrar el nivel que toca jugar sin que tenga que buscarlo
    const idx = LEVELS.findIndex((_, i) => stateOf(i) === 'current' || i === pendingUnlock);
    const node = map.querySelector(`.lv-node[data-level="${idx}"]`);
    if (node) {
      const r = node.getBoundingClientRect();
      if (r.bottom > innerHeight || r.top < 0) node.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
  window.addEventListener('resize', () => {
    if ($('#screen-levels').classList.contains('active')) layout();
  });

  async function playUnlock(i) {
    // Si sale del mapa o se vuelve a dibujar, esta animación se cancela
    const token = ++unlockToken;
    const stillHere = () => token === unlockToken && $('#screen-levels').classList.contains('active');
    await sleep(900);
    if (!stillHere()) return;
    const node = map.querySelector(`.lv-node[data-level="${i}"]`);
    node.classList.add('unlocking');
    await sleep(800);
    if (!stillHere()) return;
    pendingUnlock = null;
    setNode(node, i);
    node.classList.add('just-unlocked');
    const c = node.querySelector('.lv-sticker').getBoundingClientRect();
    Confetti.burst(c.left + c.width / 2, c.top + c.height / 2, 70);
    layout();
    toast(`¡Nivel ${i + 1} desbloqueado!`);
  }

  function choose(i, node) {
    // Mientras se abre el candado, esperar a que termine la animación
    if (i === pendingUnlock) return;
    const state = stateOf(i);
    if (state === 'locked') {
      node.classList.remove('nope');
      void node.offsetWidth;
      node.classList.add('nope');
      toast(`Primero completa el nivel ${i}`);
      return;
    }
    current = i;
    const level = LEVELS[i];
    if (!level.play) {
      $('#soon-title').textContent = `Nivel ${i + 1}`;
      showScreen('#screen-soon');
      return;
    }
    // Los pibbles de los costados no salen donde los pibbles son personajes (clientes de Flan)
    document.body.classList.toggle('show-pibbles', level.sidePibbles !== false);
    showScreen(level.screen);
    level.play();
  }

  return {
    // Nivel que se está jugando ahora
    current: () => current,
    show({ unlock } = {}) {
      document.body.classList.remove('show-pibbles');
      unlockToken++;
      pendingUnlock = unlock ?? null;
      render();
      $('#lv-xmas').classList.toggle('hidden', Progress.doneCount() < LEVELS.length);
      showScreen('#screen-levels');
      requestAnimationFrame(layout);
      if (pendingUnlock !== null) playUnlock(pendingUnlock);
    },
  };
})();

function stopCurrentLevel() {
  const level = LEVELS[Levels.current()];
  if (level && level.stop) level.stop();
}

document.querySelectorAll('.btn-back').forEach((b) =>
  b.addEventListener('click', (e) => {
    e.currentTarget.blur();
    stopCurrentLevel();
    Levels.show();
  })
);

$('#btn-soon-back').addEventListener('click', () => Levels.show());

// =============================================
//  PANTALLA 5 — Wordle (nivel 1)
// =============================================
const Wordle = (() => {
  const board = $('#board');
  const keyboard = $('#keyboard');
  const toastEl = $('#toast');
  const intro = $('#w-intro');
  const introBtn = $('#w-intro-go');
  let level = 0;
  let row = 0;
  let col = 0;
  let guesses = [];
  let history = []; // todos los intentos enviados de la palabra actual
  let locked = false;
  let active = false;
  let session = 0;
  let toastTimer;
  let hintShown = false; // ya le dio la pista de esta palabra
  const SAVE_ID = 0; // índice en LEVELS

  // Guarda por dónde va: palabra, intentos enviados, fila actual y lo escrito a medias
  function persist(state) {
    LevelSave.set(
      SAVE_ID,
      state || { word: level, history, row, typing: guesses[row] ? guesses[row].slice(0, col).join('') : '', hint: hintShown }
    );
  }

  const KEY_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
    ['ENVIAR', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
  ];

  function toast(msg, ms = 1600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  function buildKeyboard() {
    keyboard.innerHTML = '';
    KEY_ROWS.forEach((r) => {
      const rowEl = document.createElement('div');
      rowEl.className = 'k-row';
      r.forEach((k) => {
        const b = document.createElement('button');
        b.className = 'key' + (k.length > 1 ? ' wide' : '');
        b.textContent = k;
        b.dataset.key = k;
        b.tabIndex = -1;
        // Evita que la tecla en pantalla se quede con el foco
        b.addEventListener('mousedown', (e) => e.preventDefault());
        b.addEventListener('click', () => handleKey(k));
        rowEl.appendChild(b);
      });
      keyboard.appendChild(rowEl);
    });
  }

  // La palabra que se juega, sin espacios ("PIBBLE YAY" → "PIBBLEYAY")
  function answerOf(i) {
    return WORDS[i].replace(/ /g, '');
  }

  function wordLen() {
    return answerOf(level).length;
  }

  function buildBoard() {
    board.innerHTML = '';
    const word = WORDS[level];
    const gaps = (word.match(/ /g) || []).length;
    board.style.setProperty('--len', wordLen());
    board.style.setProperty('--gaps', gaps);
    board.classList.toggle('long', wordLen() >= 9);
    // Columnas: una por letra y una angosta por cada espacio
    const colsTpl = [...word].map((ch) => (ch === ' ' ? 'var(--gap-w)' : '1fr')).join(' ');
    for (let r = 0; r < MAX_TRIES; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'row';
      rowEl.style.gridTemplateColumns = colsTpl;
      for (const ch of word) {
        const t = document.createElement('div');
        t.className = ch === ' ' ? 'tile-gap' : 'tile';
        if (ch === ' ') t.setAttribute('aria-hidden', 'true');
        rowEl.appendChild(t);
      }
      board.appendChild(rowEl);
    }
  }

  function tilesOf(rowEl) {
    return [...rowEl.querySelectorAll('.tile')];
  }

  function buildProgress() {
    const p = $('#w-progress');
    p.innerHTML = '';
    WORDS.forEach((_, i) => {
      const s = document.createElement('span');
      if (i < level) s.classList.add('won');
      if (i === level) s.classList.add('current');
      p.appendChild(s);
    });
  }

  function resetRound() {
    row = 0;
    col = 0;
    history = [];
    Hint.update();
    guesses = Array.from({ length: MAX_TRIES }, () => Array(wordLen()).fill(''));
    buildBoard();
    buildKeyboard();
    buildProgress();
    const lvl = $('#w-level');
    lvl.textContent = `Palabra ${level + 1} de ${WORDS.length}`;
    lvl.classList.remove('bump');
    void lvl.offsetWidth;
    lvl.classList.add('bump');
    board.classList.remove('leaving');
    board.classList.add('entering');
    setTimeout(() => board.classList.remove('entering'), 600);
    locked = false;
  }

  function tileAt(r, c) {
    return tilesOf(board.children[r])[c];
  }

  function flashKey(k) {
    const b = keyboard.querySelector(`[data-key="${k}"]`);
    if (!b) return;
    b.classList.add('pressed');
    setTimeout(() => b.classList.remove('pressed'), 120);
  }

  function handleKey(k) {
    if (!active || locked) return;
    flashKey(k);
    if (k === '⌫') {
      if (col > 0) {
        col--;
        guesses[row][col] = '';
        const t = tileAt(row, col);
        t.textContent = '';
        t.classList.remove('filled');
        persist();
      }
    } else if (k === 'ENVIAR') {
      submit();
    } else if (col < wordLen()) {
      guesses[row][col] = k;
      const t = tileAt(row, col);
      t.textContent = k;
      t.classList.add('filled');
      col++;
      persist();
    }
  }

  // Lógica clásica: primero verdes, luego amarillas respetando repetidas
  function evaluate(guess, answer) {
    const n = answer.length;
    const res = Array(n).fill('absent');
    const remaining = {};
    for (let i = 0; i < n; i++) {
      if (guess[i] === answer[i]) res[i] = 'correct';
      else remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
    }
    for (let i = 0; i < n; i++) {
      if (res[i] !== 'correct' && remaining[guess[i]] > 0) {
        res[i] = 'present';
        remaining[guess[i]]--;
      }
    }
    return res;
  }

  function colorKey(letter, state) {
    const b = keyboard.querySelector(`[data-key="${letter}"]`);
    if (!b) return;
    const rank = { absent: 1, present: 2, correct: 3 };
    const current = ['correct', 'present', 'absent'].find((c) => b.classList.contains(c));
    if (!current || rank[state] > rank[current]) {
      b.classList.remove('correct', 'present', 'absent');
      b.classList.add(state);
    }
  }

  async function submit() {
    const rowEl = board.children[row];
    if (col < wordLen()) {
      rowEl.classList.remove('shake');
      void rowEl.offsetWidth;
      rowEl.classList.add('shake');
      toast('Faltan letras');
      return;
    }
    locked = true;
    const s = session;
    const guess = guesses[row].join('');
    const answer = answerOf(level);
    const result = evaluate(guess, answer);

    // Se guarda antes de la animación, por si sale a mitad del volteo
    history.push(guess);
    if (guess === answer) persist({ word: level + 1, history: [], row: 0, typing: '' });
    else persist({ word: level, history, row: Math.min(row + 1, MAX_TRIES - 1), typing: '', hint: hintShown });

    // Volteo de fichas una por una
    for (let i = 0; i < answer.length; i++) {
      const t = tileAt(row, i);
      t.classList.add('flip');
      setTimeout(() => t.classList.add(result[i]), 250);
      await sleep(300);
    }
    await sleep(250);
    if (s !== session) return;
    result.forEach((s, i) => colorKey(guess[i], s));

    if (guess === answer) {
      await winRound(rowEl);
    } else if (row === MAX_TRIES - 1) {
      // Se llenaron los 6 intentos sin acertar: sistema de vidas, hay que revivir al pibble
      loseLife();
    } else {
      row++;
      col = 0;
      locked = false;
      Hint.update();
    }
  }

  // Se llenó el tablero: hay que sobar al pibble antes de que se le acabe el tiempo.
  // No se pierde la palabra, solo se vuelve a empezar desde la primera fila.
  function loseLife() {
    active = false;
    Revive.show(() => {
      history = [];
      persist({ word: level, history: [], row: 0, typing: '', hint: hintShown });
      resetRound();
      showScreen('#screen-wordle');
      active = true;
    });
  }

  async function winRound(rowEl) {
    const s = session;
    tilesOf(rowEl).forEach((t, i) => {
      setTimeout(() => {
        t.classList.remove('flip');
        t.classList.add('win');
      }, i * 100);
    });
    toast(SWEET_WINS[level % SWEET_WINS.length], 2300);
    const r = rowEl.getBoundingClientRect();
    Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 60);

    const hearts = $('#w-progress').children;
    hearts[level].classList.remove('current');
    hearts[level].classList.add('won');

    await sleep(2400);
    if (s !== session) return;
    level++;
    hintShown = false;
    Hint.update();
    if (level >= WORDS.length) {
      active = false;
      Finale.show(() => levelComplete(SAVE_ID));
      return;
    }
    board.classList.add('leaving');
    await sleep(400);
    if (s !== session) return;
    resetRound();
  }

  document.addEventListener('keydown', (e) => {
    if (!active || e.ctrlKey || e.metaKey || e.altKey) return;
    let k = null;
    if (e.key === 'Enter') k = 'ENVIAR';
    else if (e.key === 'Backspace') k = '⌫';
    else if (/^[a-zñ]$/i.test(e.key)) k = e.key.toUpperCase();
    if (e.key === ' ' || k) e.preventDefault();
    if (k) handleKey(k);
  });

  introBtn.addEventListener('click', (e) => {
    e.currentTarget.blur();
    intro.classList.add('hidden');
    active = true;
  });

  function isValidSave(s) {
    if (!s || !Number.isInteger(s.word) || s.word < 0 || s.word > WORDS.length) return false;
    if (s.word === WORDS.length) return true;
    const len = answerOf(s.word).length;
    const letters = new RegExp(`^[A-ZÑ]{${len}}$`);
    return (
      Array.isArray(s.history) &&
      s.history.every((g) => letters.test(g)) &&
      Number.isInteger(s.row) &&
      s.row >= 0 &&
      s.row <= Math.min(s.history.length, MAX_TRIES - 1) &&
      typeof (s.typing || '') === 'string' &&
      (s.typing || '').length <= len &&
      (s.hint === undefined || typeof s.hint === 'boolean')
    );
  }

  // Vuelve a dibujar una partida guardada, sin animaciones
  function restore(saved) {
    level = saved.word;
    hintShown = !!saved.hint;
    resetRound();
    history = saved.history.slice();
    history.forEach((g) => evaluate(g, answerOf(level)).forEach((st, i) => colorKey(g[i], st)));
    row = saved.row;
    // En el tablero se ven solo los últimos intentos (las filas viejas ya salieron)
    (row > 0 ? history.slice(-row) : []).forEach((g, r) => {
      const res = evaluate(g, answerOf(level));
      [...g].forEach((ch, c) => {
        const t = tileAt(r, c);
        t.textContent = ch;
        t.classList.add('filled', res[c]);
        guesses[r][c] = ch;
      });
    });
    [...(saved.typing || '')].slice(0, wordLen()).forEach((ch, c) => {
      const t = tileAt(row, c);
      t.textContent = ch;
      t.classList.add('filled');
      guesses[row][c] = ch;
    });
    col = (saved.typing || '').length;
    Hint.update();
  }

  // ---------- Pista: a la mitad de los intentos aparece un pibble a la izquierda ----------
  const Hint = (() => {
    const box = $('#w-hint');
    const pet = $('#w-hint-pet');
    const say = $('#w-hint-say');
    const bar = $('#w-hint-bar');
    let love = 0;
    let last = null;
    let rubAt = 0;

    function render() {
      box.classList.toggle('revealed', hintShown);
      say.innerHTML = hintShown
        ? `<span class="w-hint-label">Pista</span>${WORD_HINTS[level] || ''}`
        : '¡Sóbale la pancita para una pista!';
      bar.style.width = hintShown ? '100%' : Math.min(love / HINT_DISTANCE, 1) * 100 + '%';
    }
    // Al lado izquierdo del tablero si hay espacio; si no (celular), abajo a la izquierda, sobre el teclado
    const screenEl = $('#screen-wordle');
    function place() {
      if (box.classList.contains('hidden')) {
        screenEl.style.removeProperty('--hint-h');
        screenEl.classList.remove('hint-room');
        return;
      }
      screenEl.style.removeProperty('--hint-h');
      screenEl.classList.remove('hint-room');
      const b = board.getBoundingClientRect();
      const k = keyboard.getBoundingClientRect();
      const side = b.left >= 200;
      box.classList.toggle('side', side);
      box.classList.toggle('compact', !side);
      if (side) {
        const w = Math.min(230, b.left - 24);
        box.style.width = w + 'px';
        box.style.left = Math.max(10, b.left - w - 18) + 'px';
        box.style.top = b.top + b.height / 2 - box.offsetHeight / 2 + 'px';
        box.style.bottom = '';
      } else {
        box.style.width = '';
        box.style.left = '8px';
        box.style.top = '';
        // Si no cabe entre el tablero y el teclado, el tablero se achica un poco
        let extra = 0;
        screenEl.classList.remove('hint-room');
        for (let i = 0; i < 10; i++) {
          const kb = keyboard.getBoundingClientRect();
          box.style.bottom = innerHeight - kb.top + 6 + 'px';
          const over = board.getBoundingClientRect().bottom + 4 - box.getBoundingClientRect().top;
          if (over <= 0) break;
          // Sin achicar las fichas por debajo de 26 px
          const tile = board.querySelector('.tile').getBoundingClientRect().width;
          if (tile <= 26) break;
          screenEl.classList.add('hint-room');
          extra += Math.ceil(Math.min(over, (tile - 26) * 6));
          screenEl.style.setProperty('--hint-h', extra + 'px');
        }
      }
    }
    function addLove(amount) {
      if (hintShown || !active) return;
      love += amount;
      const now = performance.now();
      if (now - rubAt > 300) {
        rubAt = now;
        pet.classList.remove('rub');
        void pet.offsetWidth;
        pet.classList.add('rub');
      }
      if (love >= HINT_DISTANCE) {
        hintShown = true;
        persist();
        pet.classList.add('happy');
        const r = pet.getBoundingClientRect();
        Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 50);
      }
      render();
      place();
    }
    pet.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      last = { x: e.clientX, y: e.clientY };
      addLove(HINT_TAP_VALUE);
    });
    pet.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.buttons === 0) return;
      if (last) addLove(Math.hypot(e.clientX - last.x, e.clientY - last.y));
      last = { x: e.clientX, y: e.clientY };
    });
    pet.addEventListener('pointerleave', () => (last = null));
    window.addEventListener('resize', place);

    return {
      // Se muestra desde la mitad de los intentos (o siempre, si ya dio la pista de esta palabra)
      update() {
        const show = level < WORDS.length && (hintShown || row >= MAX_TRIES / 2);
        const wasHidden = box.classList.contains('hidden');
        box.classList.toggle('hidden', !show);
        if (!show) {
          love = 0;
          pet.classList.remove('happy', 'rub');
          place();
          return;
        }
        if (wasHidden) {
          love = 0;
          pet.classList.toggle('happy', hintShown);
          box.classList.remove('entering');
          void box.offsetWidth;
          box.classList.add('entering');
        }
        render();
        requestAnimationFrame(place);
        // Otra vez cuando termina la animación de entrada del tablero (mientras tanto se ve más chico)
        setTimeout(place, 700);
      },
    };
  })();

  return {
    start() {
      session++;
      active = true;
      toastEl.classList.remove('show');
      let saved = LevelSave.get(SAVE_ID);
      if (saved && !isValidSave(saved)) {
        // Partida de una versión anterior (por ejemplo, cambiaron las palabras): empezar de cero
        LevelSave.clear(SAVE_ID);
        saved = null;
      }
      // Si salió justo cuando adivinaba la última palabra, solo falta sobarle la pancita al pibble
      if (saved && saved.word >= WORDS.length) {
        active = false;
        Finale.show(() => levelComplete(SAVE_ID));
        return;
      }
      intro.classList.add('hidden');
      if (saved) restore(saved);
      else {
        level = 0;
        hintShown = false;
        resetRound();
        // Partida nueva: primero la introducción
        active = false;
        intro.classList.remove('hidden');
        setTimeout(() => {
          if (!intro.classList.contains('hidden')) introBtn.focus({ preventScroll: true });
        }, 600);
      }
    },
    // Salir a mitad de partida: cancela animaciones pendientes
    stop() {
      session++;
      active = false;
      locked = true;
      toastEl.classList.remove('show');
    },
  };
})();

// =============================================
//  Nivel 1, sistema de vidas: revivir al pibble sobándole la Belly
// =============================================
const Revive = (() => {
  const stage = $('#revive-stage');
  const petEl = $('#revive-pet');
  const bar = $('#revive-bar');
  const timerFill = $('#revive-timer-fill');
  const endView = $('#revive-end');
  const video = $('#revive-video');
  const continueBtn = $('#revive-continue');
  let love = 0;
  let last = null;
  let sparkDist = 0;
  let resolved = false;
  let session = 0;
  let timerStart = 0;
  let rafId = null;
  let onDone = null;

  function sparkle(x, y) {
    const colors = ['#ffe066', '#f4c542', '#ffffff', '#ff8fb1'];
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span');
      s.className = 'tap-heart';
      s.style.background = colors[(Math.random() * colors.length) | 0];
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
      s.style.setProperty('--dy', -40 - Math.random() * 120 + 'px');
      s.style.setProperty('--rot', (Math.random() - 0.5) * 90 + 'deg');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  function addLove(amount, e) {
    if (resolved) return;
    love += amount;
    const progress = Math.min(love / BELLY_DISTANCE, 1);
    bar.style.width = progress * 100 + '%';
    petEl.style.setProperty('--s', 1 + progress * 0.12);
    if (e) {
      const r = petEl.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      petEl.style.setProperty('--tilt', Math.max(-1, Math.min(1, dx)) * 10 + 'deg');
    }
    petEl.classList.remove('rub');
    void petEl.offsetWidth;
    petEl.classList.add('rub');
    if (love >= BELLY_DISTANCE) succeed();
  }

  // Cuenta regresiva de 8 segundos: si se acaba antes de sobarlo del todo, el pibble explota
  function tick() {
    if (resolved) return;
    const elapsed = performance.now() - timerStart;
    const remain = Math.max(0, REVIVE_TIME_MS - elapsed);
    timerFill.style.width = (remain / REVIVE_TIME_MS) * 100 + '%';
    if (remain <= 0) {
      fail();
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  async function succeed() {
    resolved = true;
    cancelAnimationFrame(rafId);
    const s = session;
    petEl.classList.add('revived');
    const r = petEl.getBoundingClientRect();
    Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 70);
    await sleep(1100);
    if (s !== session) return;
    finish();
  }

  async function fail() {
    resolved = true;
    cancelAnimationFrame(rafId);
    const s = session;
    petEl.classList.add('exploding');
    await sleep(450);
    if (s !== session) return;
    stage.classList.add('hidden');
    endView.classList.remove('hidden');
    video.src = REVIVE_VIDEO_SRC;
    video.currentTime = 0;
    video.play().catch(() => {}); // si el navegador bloquea el sonido, igual queda ahí con controles
    setTimeout(() => continueBtn.focus({ preventScroll: true }), 50);
  }

  function finish() {
    const cb = onDone;
    onDone = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    stage.classList.remove('hidden');
    endView.classList.add('hidden');
    petEl.classList.remove('revived', 'exploding', 'rub');
    if (cb) cb();
  }

  petEl.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY };
    sparkle(e.clientX, e.clientY);
    addLove(BELLY_TAP_VALUE, e);
  });
  // Pasar el mouse por encima (o arrastrar el dedo) también soba
  petEl.addEventListener('pointermove', (e) => {
    if (resolved) return;
    if (e.pointerType !== 'mouse' && e.buttons === 0) return;
    if (last) {
      const d = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      sparkDist += d;
      if (sparkDist > 60) {
        sparkDist = 0;
        sparkle(e.clientX, e.clientY);
      }
      addLove(d, e);
    }
    last = { x: e.clientX, y: e.clientY };
  });
  petEl.addEventListener('pointerleave', () => (last = null));
  petEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    addLove(BELLY_TAP_VALUE * 2);
  });
  petEl.tabIndex = 0;

  continueBtn.addEventListener('click', () => finish());

  return {
    show(done) {
      session++;
      resolved = false;
      love = 0;
      last = null;
      onDone = done;
      bar.style.width = '0%';
      timerFill.style.width = '100%';
      stage.classList.remove('hidden');
      endView.classList.add('hidden');
      petEl.classList.remove('revived', 'exploding', 'rub');
      petEl.style.setProperty('--s', 1);
      petEl.style.setProperty('--tilt', '0deg');
      video.removeAttribute('src');
      document.body.classList.remove('show-pibbles');
      showScreen('#screen-revive');
      timerStart = performance.now();
      rafId = requestAnimationFrame(tick);
    },
  };
})();


// =============================================
//  NIVEL 2 — El emoliente de Pompompurin (Flan)
// =============================================
// Íconos de los ingredientes (SVG 40×40)
const EM_ICONS = (() => {
  const bottle = (c) =>
    `<rect x="15" y="4" width="10" height="7" rx="2" fill="#8a6a3a"/><path d="M14 11h12v4l4 5v14a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V20l4-5z" fill="#ffffff" stroke="#5d6b78" stroke-width="2"/><path d="M11 22h18v12a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2z" fill="${c}"/>`;
  return {
    vaso: `<path d="M9 8h22l-3 28H12z" fill="#eef6fc" stroke="#5d6b78" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 8h26" stroke="#5d6b78" stroke-width="3" stroke-linecap="round"/>`,
    emoliente: `<path d="M14 9c-2-3 2-4 0-7M20 9c-2-3 2-4 0-7M26 9c-2-3 2-4 0-7" fill="none" stroke="#9aa9b7" stroke-width="1.8" stroke-linecap="round"/><rect x="7" y="13" width="26" height="22" rx="5" fill="#a7b4c1" stroke="#5d6b78" stroke-width="2"/><ellipse cx="20" cy="13" rx="13" ry="3.5" fill="#8a4a1c" stroke="#5d6b78" stroke-width="2"/><path d="M7 19H3M33 19h4" stroke="#5d6b78" stroke-width="3" stroke-linecap="round"/>`,
    linaza: bottle('#d9a25a'),
    alfalfa: bottle('#4e9a2e'),
    sabila: `<path d="M20 37C10 28 9 14 14 3c4 9 9 21 6 34z" fill="#5fae3e" stroke="#2f6b1f" stroke-width="2"/><path d="M20 37c10-9 11-23 6-34-4 9-9 21-6 34z" fill="#78c455" stroke="#2f6b1f" stroke-width="2"/><path d="M15 12c1 7 3 14 5 21M25 12c-1 7-3 14-5 21" stroke="#dff3c9" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    miel: `<rect x="10" y="6" width="20" height="7" rx="2" fill="#c98a1a" stroke="#8a5a10" stroke-width="2"/><path d="M9 13h22v19a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z" fill="#f2b01e" stroke="#8a5a10" stroke-width="2"/><rect x="13" y="19" width="14" height="9" rx="2" fill="#fff4cf"/>`,
    limon: `<ellipse cx="20" cy="22" rx="14" ry="11" fill="#e3ec4a" stroke="#9aa320" stroke-width="2" transform="rotate(-20 20 22)"/><path d="M28 10c3-5 8-5 9-4-2 4-5 6-9 4z" fill="#5fae3e" stroke="#2f6b1f" stroke-width="1.5"/>`,
  };
})();

const Emoliente = (() => {
  const SAVE_ID = 1; // índice en LEVELS
  const ING = Object.fromEntries(EMOLIENTE_INGREDIENTS.map((x) => [x.id, x]));
  const toastEl = $('#em-toast');
  const bubble = $('#em-bubble');
  const sayEl = $('#em-say');
  const orderEl = $('#em-order');
  const endBtn = $('#em-end-btn');
  const customer = $('#em-customer');
  const customerImg = $('#em-customer-img');
  const cart = $('#em-cart');
  const cup = $('#em-cup');
  const cupLayers = $('#em-cup-layers');
  const buttons = $('#em-ingredients');
  const story = $('#em-story');
  const storyText = $('#em-story-text');
  const storyNext = $('#em-story-next');
  let served = 0;
  let step = 0;
  let storyIdx = 0;
  let active = false;
  let locked = false;
  let session = 0;
  let toastTimer;

  const order = () => EMOLIENTE_ORDERS[served];
  const persist = (state) => LevelSave.set(SAVE_ID, state || { served, step });

  function toast(msg, ms = 1600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  }

  const icon = (id, cls = '') => `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${EM_ICONS[id]}</svg>`;

  // Botones de ingredientes (con su número para usar el teclado)
  EMOLIENTE_INGREDIENTS.forEach((ing, i) => {
    const b = document.createElement('button');
    b.className = 'em-ing';
    b.dataset.ing = ing.id;
    b.innerHTML = `<span class="em-key">${i + 1}</span>${icon(ing.id, 'em-ing-icon')}<span class="em-ing-label">${ing.label}</span>`;
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => choose(ing.id));
    buttons.appendChild(b);
  });

  function renderProgress() {
    const n = EMOLIENTE_ORDERS.length;
    $('#em-count').textContent = served >= n ? '¡Todos atendidos!' : `Pibble ${served + 1} de ${n}`;
    const p = $('#em-progress');
    p.innerHTML = '';
    EMOLIENTE_ORDERS.forEach((_, i) => {
      const d = document.createElement('span');
      if (i < served) d.classList.add('won');
      if (i === served) d.classList.add('current');
      p.appendChild(d);
    });
  }

  // El pedido: lo que dice el pibble y los ingredientes en orden (se van marcando)
  function renderOrder() {
    const o = order();
    bubble.classList.remove('thanks', 'from-flan', 'hide');
    endBtn.classList.add('hidden');
    sayEl.textContent = o.say;
    orderEl.innerHTML = o.items
      .map((id, i) => {
        const cls = i < step ? 'done' : i === step ? 'next' : '';
        return `<span class="em-chip ${cls}" data-i="${i}"><span class="em-chip-n">${i + 1}</span>${icon(id, 'em-chip-icon')}<span>${ING[id].label}</span></span>`;
      })
      .join('');
  }

  // El vaso: aparece con el primer paso y se llena por capas
  function renderCup() {
    const o = order();
    cup.classList.toggle('hidden', step === 0);
    cup.classList.toggle('hot', o.items.slice(1, step).includes('emoliente'));
    const liquids = o.items.slice(1);
    const h = 35 / liquids.length;
    cupLayers.innerHTML = o.items
      .slice(1, step)
      .map((id, i) => `<rect class="em-layer" x="44" y="${(172 - (i + 1) * h).toFixed(2)}" width="46" height="${(h + 0.6).toFixed(2)}" fill="${ING[id].color}" />`)
      .join('');
  }

  function showCustomer(arrive) {
    customer.className = 'em-customer';
    customerImg.src = order().pibble;
    if (arrive) restartAnim(customer, 'arrive');
  }

  function choose(id) {
    if (!active || locked) return;
    const o = order();
    const btn = buttons.querySelector(`[data-ing="${id}"]`);
    if (id !== o.items[step]) {
      restartAnim(btn, 'wrong');
      toast(step === 0 ? 'Primero el vaso' : 'Ups, ese no va ahora');
      const next = orderEl.querySelector('.em-chip.next');
      if (next) restartAnim(next, 'nudge');
      return;
    }
    restartAnim(btn, 'pop');
    step++;
    renderOrder();
    renderCup();
    if (step >= o.items.length) completeOrder();
    else persist();
  }

  // Pedido listo: el vaso va solo hacia el pibble, agradece y se va
  async function completeOrder() {
    locked = true;
    const s = session;
    const o = order();
    // Se guarda antes de las animaciones, por si sale a mitad
    persist({ served: served + 1, step: 0 });
    await sleep(450);
    if (s !== session) return;
    const svg = cart.querySelector('svg').getBoundingClientRect();
    const scale = svg.width / 340;
    const c = cup.getBoundingClientRect();
    const t = customerImg.getBoundingClientRect();
    const dx = (t.left + t.width * 0.6 - (c.left + c.width / 2)) / scale;
    const dy = (t.top + t.height * 0.55 - (c.top + c.height / 2)) / scale;
    cup.style.setProperty('--dx', dx + 'px');
    cup.style.setProperty('--dy', dy + 'px');
    cup.classList.add('delivering');
    await sleep(750);
    if (s !== session) return;
    cup.classList.remove('delivering');
    cup.classList.add('hidden');
    restartAnim(customer, 'happy');
    bubble.classList.add('thanks');
    sayEl.textContent = o.thanks;
    orderEl.innerHTML = '';
    Confetti.burst(t.left + t.width / 2, t.top + t.height / 3, 50);
    await sleep(2000);
    if (s !== session) return;
    customer.classList.add('leave');
    bubble.classList.add('hide');
    await sleep(650);
    if (s !== session) return;
    served++;
    step = 0;
    if (served >= EMOLIENTE_ORDERS.length) {
      ending();
      return;
    }
    nextCustomer(true);
  }

  function nextCustomer(arrive) {
    renderProgress();
    renderOrder();
    renderCup();
    showCustomer(arrive);
    locked = false;
  }

  // El perrito Flan: lastimado mientras se juega, feliz cuando terminan los pedidos
  function setFlanHappy(happy) {
    $('#em-flan').setAttribute('href', happy ? 'img/flan/flan-feliz.png' : 'img/flan/flan-herido.png');
    $('#em-flan').classList.toggle('happy', happy);
    $('#em-flan-happy').classList.toggle('hidden', !happy);
  }

  // Los 5 atendidos: Flan agradece y se va a su casa con el carrito
  function ending() {
    active = false;
    locked = true;
    renderProgress();
    customer.className = 'em-customer gone';
    cup.classList.add('hidden');
    bubble.classList.remove('thanks', 'hide');
    bubble.classList.add('from-flan');
    sayEl.textContent = EMOLIENTE_END;
    orderEl.innerHTML = '';
    endBtn.classList.remove('hidden');
    setFlanHappy(true);
    buttons.classList.add('off');
    Confetti.rain(2500);
    setTimeout(() => endBtn.focus({ preventScroll: true }), 400);
  }

  endBtn.addEventListener('click', async (e) => {
    e.currentTarget.blur();
    if (endBtn.disabled) return;
    endBtn.disabled = true;
    const s = session;
    bubble.classList.add('hide');
    cart.className = 'em-cart rolling-out';
    await sleep(1800);
    if (s !== session) return;
    levelComplete(SAVE_ID);
  });

  // Historia de Flan
  function renderStory() {
    storyText.textContent = EMOLIENTE_STORY[storyIdx];
    restartAnim(storyText, 'entering');
    const last = storyIdx === EMOLIENTE_STORY.length - 1;
    storyNext.textContent = last ? '¡Ayudemos al perrito Flan!' : 'Siguiente';
    story.classList.toggle('hurt', storyIdx === 1);
    $('#em-story-dots').innerHTML = EMOLIENTE_STORY.map((_, i) => `<span class="${i < storyIdx ? 'won' : i === storyIdx ? 'current' : ''}"></span>`).join('');
  }
  storyNext.addEventListener('click', () => {
    if (story.classList.contains('hidden')) return;
    if (storyIdx < EMOLIENTE_STORY.length - 1) {
      storyIdx++;
      renderStory();
      return;
    }
    closeStory();
  });
  function closeStory() {
    story.classList.add('hidden');
    storyNext.blur();
    begin(true);
  }

  // Empieza a jugar: llega el carrito y el primer pibble
  function begin(arrive) {
    active = true;
    cart.className = 'em-cart';
    if (arrive) restartAnim(cart, 'rolling-in');
    nextCustomer(arrive);
  }

  document.addEventListener('keydown', (e) => {
    if (!active || locked || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/^[1-9]$/.test(e.key)) return;
    const ing = EMOLIENTE_INGREDIENTS[Number(e.key) - 1];
    if (!ing) return;
    e.preventDefault();
    choose(ing.id);
  });

  function isValidSave(s) {
    if (!s || !Number.isInteger(s.served) || s.served < 0 || s.served > EMOLIENTE_ORDERS.length) return false;
    if (s.served === EMOLIENTE_ORDERS.length) return s.step === 0;
    return Number.isInteger(s.step) && s.step >= 0 && s.step < EMOLIENTE_ORDERS[s.served].items.length;
  }

  return {
    start() {
      session++;
      active = false;
      locked = false;
      endBtn.disabled = false;
      buttons.classList.remove('off');
      toastEl.classList.remove('show');
      story.classList.add('hidden');
      cart.className = 'em-cart';
      cup.classList.remove('delivering');
      setFlanHappy(false);
      let saved = LevelSave.get(SAVE_ID);
      if (saved && !isValidSave(saved)) {
        LevelSave.clear(SAVE_ID);
        saved = null;
      }
      if (saved) {
        served = saved.served;
        step = saved.step;
        if (served >= EMOLIENTE_ORDERS.length) {
          ending();
          return;
        }
        begin(false);
        return;
      }
      // Partida nueva: primero la historia de Flan
      served = 0;
      step = 0;
      renderProgress();
      renderOrder();
      renderCup();
      showCustomer(false);
      customer.classList.add('gone');
      bubble.classList.add('hide');
      storyIdx = 0;
      renderStory();
      story.classList.remove('hidden');
      setTimeout(() => {
        if (!story.classList.contains('hidden')) storyNext.focus({ preventScroll: true });
      }, 600);
    },
    stop() {
      session++;
      active = false;
      locked = true;
      toastEl.classList.remove('show');
    },
    // Solo para las pruebas automáticas: sirve el pedido actual de golpe
    skip() {
      if (!story.classList.contains('hidden')) {
        story.classList.add('hidden');
        begin(false);
      }
      if (!active || locked) return;
      step = order().items.length;
      renderOrder();
      renderCup();
      completeOrder();
    },
  };
})();

// =============================================
//  NIVEL 3 — Super Splunke reparte regalos
// =============================================
// Juego en un canvas con coordenadas propias: 600 unidades de alto y el ancho que dé la pantalla.
const Splunke = (() => {
  const SAVE_ID = 2;
  const screen = $('#screen-splunke');
  const stageEl = $('#sp-stage');
  const canvas = $('#sp-canvas');
  const ctx = canvas.getContext('2d');
  const hint = $('#sp-hint');
  const bubble = $('#sp-bubble');
  const livesEl = $('#sp-lives');
  const meter = $('#sp-meter');
  const meterBar = $('#sp-meter-bar');
  const story = $('#sp-story');
  const storyImg = $('#sp-story-img');
  const storyText = $('#sp-story-text');
  const storyNext = $('#sp-story-next');

  const H = 600; // alto del mundo
  const GY = 540; // donde empieza la vereda
  const GRAVITY = 1700;
  const FLAP = -520;
  const MAX_FALL = 760;
  const DOG_H = 112;
  const DOG_R = 28; // radio de choque (más chico que el dibujo, para que sea justo)
  const INVULNERABLE = 1.6; // segundos parpadeando después de un golpe

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[(Math.random() * list.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const images = {};
  function img(src) {
    if (!images[src]) {
      const i = new Image();
      i.src = src;
      images[src] = i;
    }
    return images[src];
  }
  const loaded = (i) => i.complete && i.naturalWidth > 0;
  const aspect = (src, fallback = 1) => (loaded(img(src)) ? img(src).naturalWidth / img(src).naturalHeight : fallback);
  ['img/splunke/splunke.png', 'img/splunke/gato.png', 'img/splunke/shampoo.png', 'img/splunke/abeja.png', 'img/splunke/chupete.png', ...SPLUNKE_STAGES.map((s) => s.pibble)].forEach(img);

  const KINDS = {
    gato: { src: 'img/splunke/gato.png', h: [112, 140] },
    shampoo: { src: 'img/splunke/shampoo.png', h: [128, 165] },
    barrera: { w: 150, h: [88, 108] },
    abeja: { src: 'img/splunke/abeja.png', h: [76, 88], air: true },
  };
  const GROUND = ['gato', 'shampoo', 'barrera'];

  // Ciudad del fondo (se repite): edificios lejanos y casitas navideñas
  const FAR = [];
  const NEAR = [];
  let FAR_LEN = 0;
  let NEAR_LEN = 0;
  (() => {
    let seed = 11;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let x = 0;
    while (x < 2400) {
      const w = 80 + r() * 90;
      FAR.push({ x, w, h: 160 + r() * 150, c: ['#a9c9e6', '#9dbfdf', '#b6d3ec'][(r() * 3) | 0] });
      x += w + 4 + r() * 18;
    }
    FAR_LEN = x;
    x = 0;
    while (x < 2600) {
      const w = 130 + r() * 100;
      NEAR.push({ x, w, h: 110 + r() * 90, c: ['#c8102e', '#2fa560', '#f5ead2', '#2b6cb0', '#e9a23b'][(r() * 5) | 0], roof: r() < 0.6 });
      x += w + 40 + r() * 60;
    }
    NEAR_LEN = x;
  })();

  let session = 0;
  let raf = null;
  let lastTs = 0;
  let W = 1000;
  let scale = 1;
  let speedK = 1;
  let timeScale = 1; // solo para las pruebas automáticas

  let stage = 0;
  let lives = SPLUNKE_LIVES;
  // idle (historia) | ready (esperando el primer toque) | play | falling | goal | done
  let mode = 'idle';
  let t = 0; // segundos de vuelo en este pibble
  let clock = 0; // reloj de las animaciones
  let dist = 0; // cuánto avanzó la ciudad
  let bgSpeed = 0;
  let spawnIn = 0;
  const dog = { x: 200, y: 260, vy: 0, inv: 0, spin: 0 };
  let obstacles = [];
  let balls = [];
  let goal = null;
  let gift = null;
  let boss = null;
  let clouds = [];
  let stinkLeft = 0;
  let stinkIn = 0;
  let flakes = [];
  let storyList = null;
  let storyIdx = 0;
  let storyLast = '';
  let storyDone = null;

  // ---------- Tamaño ----------
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    scale = canvas.height / H;
    W = canvas.width / scale;
    // En pantallas angostas (celular) todo va más lento, para que alcance a reaccionar
    speedK = clamp(W / 900, 0.7, 1);
    dog.x = clamp(W * 0.22, 70, 260);
    if (flakes.length === 0) flakes = Array.from({ length: 45 }, () => ({ x: Math.random() * 2000, y: Math.random() * H, r: 1.5 + Math.random() * 2.5, v: 25 + Math.random() * 35 }));
  }
  window.addEventListener('resize', () => {
    if (screen.classList.contains('active')) resize();
  });

  // ---------- Vidas y progreso ----------
  const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21s-8.5-5.3-10.6-10.4C-0.2 6.4 2.6 1.5 7 1.5c2.2 0 3.8 1.2 5 2.9 1.2-1.7 2.8-2.9 5-2.9 4.4 0 7.2 4.9 5.6 9.1C20.5 15.7 12 21 12 21z"/></svg>';
  function renderLives() {
    livesEl.innerHTML = Array.from({ length: SPLUNKE_LIVES }, (_, i) => `<span class="sp-heart${i < lives ? '' : ' lost'}">${HEART}</span>`).join('');
    livesEl.setAttribute('aria-label', `${lives} vidas`);
  }
  function renderProgress() {
    $('#sp-count').textContent = `Pibble ${Math.min(stage + 1, SPLUNKE_STAGES.length)} de ${SPLUNKE_STAGES.length}`;
    $('#sp-progress').innerHTML = SPLUNKE_STAGES.map((_, i) => `<span class="${i < stage ? 'won' : i === stage ? 'current' : ''}"></span>`).join('');
  }
  function restartAnim(el, cls) {
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
  }

  // Coordenadas del mundo → píxeles de la pantalla, dentro del escenario
  function toCss(x, y) {
    const k = scale / (window.devicePixelRatio || 1);
    return { x: x * k, y: y * k };
  }
  function say(text, x, y) {
    const p = toCss(x, y);
    bubble.textContent = text;
    bubble.style.left = clamp(p.x, 90, stageEl.clientWidth - 90) + 'px';
    bubble.style.top = Math.max(60, p.y) + 'px';
    bubble.classList.remove('hidden');
    restartAnim(bubble, 'pop');
  }

  // ---------- Obstáculos ----------
  function makeObstacle(kind, x) {
    const k = KINDS[kind];
    const h = rand(k.h[0], k.h[1]);
    const w = k.w || h * aspect(k.src);
    const o = { kind, x, w, h, y: GY - h, base: GY - h, amp: 0, phase: Math.random() * 6.28 };
    return o;
  }
  function spawnWave() {
    const st = SPLUNKE_STAGES[stage];
    const x = W + 30;
    const r = Math.random();
    if (r < st.combos) {
      // En el piso y una abeja encima, con un hueco seguro entre los dos
      const g = makeObstacle(pick(GROUND), x);
      obstacles.push(g);
      const bee = makeObstacle('abeja', x + g.w / 2 - 40);
      bee.base = g.y - rand(215, 245) - bee.h;
      bee.amp = 10;
      if (bee.base > 30) obstacles.push(bee);
    } else if (r < st.combos + st.bees) {
      const bee = makeObstacle('abeja', x);
      bee.base = rand(60, GY - 250);
      bee.amp = rand(25, 55);
      obstacles.push(bee);
    } else {
      obstacles.push(makeObstacle(pick(GROUND), x));
    }
  }
  function hitbox(o) {
    if (o.kind === 'abeja') return { circle: true, x: o.x + o.w * 0.5, y: o.y + o.h * 0.52, r: Math.min(o.w, o.h) * 0.36 };
    const ix = o.w * 0.2;
    const it = o.h * 0.12;
    return { x: o.x + ix, y: o.y + it, w: o.w - 2 * ix, h: o.h - it };
  }
  function touches(b) {
    if (b.circle) return Math.hypot(dog.x - b.x, dog.y - b.y) < DOG_R + b.r;
    const nx = clamp(dog.x, b.x, b.x + b.w);
    const ny = clamp(dog.y, b.y, b.y + b.h);
    return Math.hypot(dog.x - nx, dog.y - ny) < DOG_R;
  }

  // ---------- El perrito con chupete ----------
  function makeBoss() {
    const size = W < 600 ? 112 : 150;
    return { x: W - size * 0.62, y: 250, size, throwIn: 1.6, leaving: false, gone: false, wobble: 0, green: 0, defeated: false, vy: 0, spin: 0 };
  }
  function throwBalls() {
    const st = SPLUNKE_STAGES[stage];
    const p = Math.min(t / st.seconds, 1);
    const speed = (330 + p * 100) * speedK;
    const sx = boss.x - boss.size * 0.45;
    const sy = boss.y + boss.size * 0.1;
    const base = Math.atan2(dog.y + rand(-30, 30) - sy, dog.x - sx);
    // Al final a veces lanza tres de golpe
    const spread = p > 0.55 && Math.random() < 0.35 ? [-0.24, 0, 0.24] : [0];
    spread.forEach((a) => balls.push({ x: sx, y: sy, vx: Math.cos(base + a) * speed, vy: Math.sin(base + a) * speed, rot: 0 }));
    boss.wobble = 0.35;
  }

  // ---------- Golpes y caída ----------
  function hurt() {
    lives--;
    renderLives();
    restartAnim(livesEl, 'shake');
    restartAnim(stageEl, 'hit');
    dog.inv = INVULNERABLE;
    dog.vy = -280;
    if (lives <= 0) fall();
  }
  async function fall() {
    mode = 'falling';
    dog.inv = 0;
    dog.vy = -200;
    hint.classList.add('hidden');
    const s = session;
    await sleep(1300);
    if (s !== session) return;
    stopLoop();
    Finale.show(() => {
      showScreen('#screen-splunke');
      requestAnimationFrame(() => {
        resize();
        beginStage(false);
      });
    }, SPLUNKE_FALL_TITLE);
  }

  // ---------- Llegada a la meta: el regalo para el pibble ----------
  function makeGoal(x) {
    const src = SPLUNKE_STAGES[stage].pibble;
    const h = 128;
    return { src, x, h, w: h * aspect(src, 0.75), happy: 0 };
  }
  async function deliver() {
    mode = 'goal';
    const s = session;
    const st = SPLUNKE_STAGES[stage];
    const next = stage + 1;
    // Se guarda antes de las animaciones: si recarga, sigue con el siguiente pibble
    LevelSave.set(SAVE_ID, { stage: next });
    meterBar.style.width = '100%';
    await sleep(600);
    if (s !== session) return;
    gift = { x0: dog.x + 20, y0: dog.y + 10, x1: goal.x + goal.w / 2, y1: GY - goal.h * 0.45, p: 0 };
    await sleep(850);
    if (s !== session) return;
    gift = null;
    goal.happy = 1;
    const c = toCss(goal.x + goal.w / 2, GY - goal.h / 2);
    const sr = stageEl.getBoundingClientRect();
    Confetti.burst(sr.left + c.x, sr.top + c.y, 80);
    say(st.thanks, goal.x + goal.w / 2, GY - goal.h - 18);
    await sleep(2300);
    if (s !== session) return;
    bubble.classList.add('hidden');
    if (next >= SPLUNKE_STAGES.length) {
      mode = 'done';
      stopLoop();
      levelComplete(SAVE_ID);
      return;
    }
    stage = next;
    beginStage(true);
  }

  // ---------- Bucle del juego ----------
  function update(dt) {
    clock += dt;
    const st = SPLUNKE_STAGES[stage];
    const runSpeed = (st.kind === 'boss' ? 140 : st.speed) * speedK;

    // El perrito
    if (mode === 'ready' || mode === 'idle') {
      dog.y = 260 + Math.sin(clock * 2.6) * 14;
      dog.vy = 0;
      bgSpeed = runSpeed * 0.5;
    } else if (mode === 'play') {
      dog.vy = Math.min(dog.vy + GRAVITY * dt, MAX_FALL);
      dog.y += dog.vy * dt;
      if (dog.y < 40) {
        dog.y = 40;
        dog.vy = Math.max(dog.vy, 0);
      }
      // El piso no hace daño: se queda caminando en la vereda
      if (dog.y > GY - 46) {
        dog.y = GY - 46;
        dog.vy = 0;
      }
      bgSpeed = runSpeed;
      t += dt;
    } else if (mode === 'falling') {
      dog.vy = Math.min(dog.vy + GRAVITY * dt, MAX_FALL * 1.4);
      dog.y += dog.vy * dt;
      dog.spin += dt * 9;
      bgSpeed *= 1 - Math.min(1, dt * 3);
    } else if (mode === 'attack') {
      // Ataque final: flota a la altura del perrito con chupete
      const target = boss && !boss.defeated ? clamp(boss.y, 90, GY - 90) : GY - 190;
      dog.y += (target - dog.y) * Math.min(1, dt * 3);
      dog.vy = 0;
      bgSpeed = runSpeed;
    } else if (mode === 'goal') {
      dog.y += (GY - 190 - dog.y) * Math.min(1, dt * 3);
      dog.vy = 0;
      bgSpeed *= 1 - Math.min(1, dt * 4);
    }
    if (dog.inv > 0) dog.inv -= dt;
    dist += bgSpeed * dt;

    if (mode === 'play') {
      if (st.kind === 'run') {
        spawnIn -= dt;
        if (spawnIn <= 0 && t < st.seconds - 2.6) {
          spawnWave();
          spawnIn = rand(st.every[0], st.every[1]);
        }
        if (t >= st.seconds && !goal) goal = makeGoal(W + 40);
        meterBar.style.width = Math.min(t / st.seconds, 1) * 100 + '%';
      } else if (boss) {
        if (!boss.leaving) {
          const target = dog.y * 0.35 + (250 + Math.sin(clock * 1.3) * 130) * 0.65;
          boss.y += (clamp(target, 100, GY - 110) - boss.y) * Math.min(1, dt * 2);
          boss.throwIn -= dt;
          if (boss.throwIn <= 0) {
            throwBalls();
            boss.throwIn = 1.35 - Math.min(t / st.seconds, 1) * 0.6;
          }
          meterBar.style.width = Math.min(t / st.seconds, 1) * 100 + '%';
          if (t >= st.seconds) finalAttack();
        }
      }
    }
    if (boss) {
      if (boss.wobble > 0) boss.wobble -= dt;
      if (boss.gone) boss.x += 320 * dt;
      // Derrotado: da vueltas y se cae
      if (boss.defeated) {
        boss.vy += 900 * dt;
        boss.y += boss.vy * dt;
        boss.x += 110 * dt;
        boss.spin += 7 * dt;
      }
    }

    // Nubes verdes del aliento apestoso
    if (stinkLeft > 0 && boss) {
      stinkLeft -= dt;
      stinkIn -= dt;
      while (stinkIn <= 0) {
        stinkIn += 0.07;
        const x = dog.x + 46;
        const y = dog.y - 8 + rand(-8, 8);
        const a = Math.atan2(boss.y + rand(-45, 45) - y, boss.x - x);
        const v = rand(400, 470) * speedK;
        clouds.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(12, 20), life: 0, hitAt: 0, phase: Math.random() * 6.28 });
      }
    }
    for (const c of clouds) {
      c.life += dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt + Math.sin(c.life * 8 + c.phase) * 24 * dt;
      c.r += 16 * dt;
      if (!c.hitAt && boss && !boss.defeated && Math.hypot(c.x - boss.x, c.y - boss.y) < boss.size * 0.45) {
        c.hitAt = c.life;
        c.vx *= 0.12;
        c.vy = rand(-70, 70);
        boss.green = Math.min(1, boss.green + 0.05);
        boss.wobble = 0.3;
      }
    }
    clouds = clouds.filter((c) => (!c.hitAt || c.life - c.hitAt < 0.9) && c.x < W + 80);

    // Obstáculos y pelotas
    const move = bgSpeed * dt;
    for (const o of obstacles) {
      o.x -= move;
      if (o.amp) o.y = o.base + Math.sin(clock * 2.4 + o.phase) * o.amp;
      else if (o.kind === 'abeja') o.y = o.base;
    }
    obstacles = obstacles.filter((o) => o.x + o.w > -40);
    for (const b of balls) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += dt * 8;
    }
    balls = balls.filter((b) => b.x > -40 && b.y > -40 && b.y < H + 40);
    if (goal) {
      // Después del perrito con chupete, el último pibble llega más rápido
      const moving = mode === 'play' || mode === 'attack';
      if (moving) goal.x -= (boss ? Math.max(runSpeed, 320 * speedK) : runSpeed) * dt;
      if (goal.happy) goal.happy += dt;
      if (moving && goal.x <= dog.x + 140) deliver();
    }
    if (gift) gift.p = Math.min(1, gift.p + dt / 0.8);

    // Choques
    if (mode === 'play' && dog.inv <= 0) {
      const hitObstacle = obstacles.some((o) => touches(hitbox(o)));
      const ballIdx = balls.findIndex((b) => Math.hypot(b.x - dog.x, b.y - dog.y) < DOG_R + 15);
      if (ballIdx >= 0) balls.splice(ballIdx, 1);
      if (hitObstacle || ballIdx >= 0) hurt();
    }

    for (const f of flakes) {
      f.y += f.v * dt;
      f.x -= (bgSpeed * 0.3 + 10) * dt;
      if (f.y > H) f.y = -5;
      if (f.x < 0) f.x += 2000;
    }
  }

  // Esquivó todo: Super Splunke lanza su aliento apestoso y las nubes verdes derrotan al perrito con chupete
  async function finalAttack() {
    boss.leaving = true;
    mode = 'attack';
    balls = [];
    meterBar.style.width = '100%';
    const s = session;
    say(SPLUNKE_ATTACK, dog.x + 60, dog.y - 75);
    await sleep(900);
    if (s !== session) return;
    stinkLeft = 1.7;
    stinkIn = 0;
    await sleep(2300);
    if (s !== session) return;
    say(SPLUNKE_BOSS_DEFEATED, boss.x, boss.y - boss.size / 2 - 10);
    await sleep(1400);
    if (s !== session) return;
    bubble.classList.add('hidden');
    boss.defeated = true;
    boss.vy = -280;
    const c = toCss(boss.x, boss.y);
    const sr = stageEl.getBoundingClientRect();
    Confetti.burst(sr.left + c.x, sr.top + c.y, 70);
    await sleep(1200);
    if (s !== session) return;
    if (!goal) goal = makeGoal(W + 40);
  }

  // ---------- Dibujo ----------
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }
  function drawCity() {
    const sky = ctx.createLinearGradient(0, 0, 0, GY);
    sky.addColorStop(0, '#8fd0f7');
    sky.addColorStop(1, '#e3f4ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // Edificios lejanos
    const farOff = (dist * 0.25) % FAR_LEN;
    for (const b of FAR) {
      for (const k of [0, FAR_LEN]) {
        const x = b.x - farOff + k;
        if (x > W || x + b.w < 0) continue;
        ctx.fillStyle = b.c;
        ctx.fillRect(x, GY - b.h, b.w, b.h);
        ctx.fillStyle = '#ffffff';
        roundRect(x - 3, GY - b.h - 6, b.w + 6, 10, 5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        for (let wy = GY - b.h + 18; wy < GY - 30; wy += 30)
          for (let wx = x + 12; wx < x + b.w - 16; wx += 24) ctx.fillRect(wx, wy, 10, 14);
      }
    }
    // Casitas con luces de navidad
    const nearOff = (dist * 0.55) % NEAR_LEN;
    const lights = ['#ff4d5e', '#ffd166', '#2fa560', '#4ea8ff'];
    for (const b of NEAR) {
      for (const k of [0, NEAR_LEN]) {
        const x = b.x - nearOff + k;
        if (x > W || x + b.w < -40) continue;
        const top = GY - b.h;
        ctx.fillStyle = b.c;
        ctx.fillRect(x, top, b.w, b.h);
        if (b.roof) {
          ctx.fillStyle = '#6b3e1f';
          ctx.beginPath();
          ctx.moveTo(x - 12, top);
          ctx.lineTo(x + b.w / 2, top - 58);
          ctx.lineTo(x + b.w + 12, top);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(x + b.w * 0.22, top - 33);
          ctx.lineTo(x + b.w / 2, top - 60);
          ctx.lineTo(x + b.w * 0.78, top - 33);
          ctx.quadraticCurveTo(x + b.w / 2, top - 40, x + b.w * 0.22, top - 33);
          ctx.fill();
        } else {
          ctx.fillStyle = '#ffffff';
          roundRect(x - 4, top - 8, b.w + 8, 12, 6);
          ctx.fill();
        }
        // Ventanas encendidas y puerta
        ctx.fillStyle = '#ffe08a';
        for (let wy = top + 18; wy < GY - 50; wy += 42)
          for (let wx = x + 16; wx < x + b.w - 30; wx += 44) ctx.fillRect(wx, wy, 22, 24);
        ctx.fillStyle = 'rgba(23, 50, 77, 0.55)';
        roundRect(x + b.w / 2 - 13, GY - 40, 26, 40, [12, 12, 0, 0]);
        ctx.fill();
        // Guirnalda de foquitos
        for (let i = 0, lx = x + 6; lx < x + b.w - 4; lx += 14, i++) {
          const on = (Math.floor(clock * 3) + i) % 3 !== 0;
          ctx.fillStyle = on ? lights[i % 4] : 'rgba(255, 255, 255, 0.6)';
          ctx.beginPath();
          ctx.arc(lx, top + 6 + Math.sin(i * 1.3) * 2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    // Vereda con nieve y pista
    ctx.fillStyle = '#eef6fc';
    ctx.fillRect(0, GY - 4, W, 16);
    ctx.fillStyle = '#5b6b7b';
    ctx.fillRect(0, GY + 12, W, H - GY - 12);
    ctx.fillStyle = '#ffffff';
    const dashOff = dist % 90;
    for (let x = -dashOff; x < W; x += 90) ctx.fillRect(x, GY + 34, 46, 6);
    // Postes de luz
    const postOff = dist % 520;
    for (let x = 120 - postOff; x < W + 40; x += 520) {
      ctx.fillStyle = '#1f6b46';
      ctx.fillRect(x - 3, GY - 150, 6, 150);
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.arc(x, GY - 156, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 224, 138, 0.25)';
      ctx.beginPath();
      ctx.arc(x, GY - 156, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c8102e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x, GY - 110, 11, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  function drawBarrier(o) {
    const { x, y, w, h } = o;
    ctx.fillStyle = '#5d6b78';
    ctx.fillRect(x + 14, y + 10, 9, h - 10);
    ctx.fillRect(x + w - 23, y + 10, 9, h - 10);
    ctx.fillRect(x + 4, GY - 7, 28, 7);
    ctx.fillRect(x + w - 32, GY - 7, 28, 7);
    for (const by of [y + 14, y + 14 + h * 0.36]) {
      const bh = h * 0.24;
      ctx.save();
      roundRect(x, by, w, bh, 5);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, by, w, bh);
      ctx.fillStyle = '#e63946';
      for (let sx = x - bh; sx < x + w; sx += 30) {
        ctx.beginPath();
        ctx.moveTo(sx, by + bh);
        ctx.lineTo(sx + 15, by + bh);
        ctx.lineTo(sx + 15 + bh, by);
        ctx.lineTo(sx + bh, by);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#8a1c25';
      ctx.lineWidth = 2;
      roundRect(x, by, w, bh, 5);
      ctx.stroke();
    }
    ctx.fillStyle = Math.floor(clock * 2.5) % 2 ? '#ffb703' : '#ffe08a';
    ctx.beginPath();
    ctx.arc(x + 18, y + 6, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawImage(src, x, y, w, h) {
    const i = img(src);
    if (loaded(i)) ctx.drawImage(i, x, y, w, h);
  }
  function drawGift(x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#c8102e';
    roundRect(-17, -14, 34, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-4, -14, 8, 30);
    ctx.fillRect(-17, -2, 34, 7);
    ctx.beginPath();
    ctx.ellipse(-7, -18, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(7, -18, 8, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawBall(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    ctx.fillStyle = '#d7f23a';
    ctx.strokeStyle = '#8ea81a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-15, 0, 11, -1.1, 1.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(15, 0, 11, Math.PI - 1.1, Math.PI + 1.1);
    ctx.stroke();
    ctx.restore();
  }
  function drawCloud(c) {
    const alpha = c.hitAt ? Math.max(0, 1 - (c.life - c.hitAt) / 0.9) : Math.min(1, c.life * 6);
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    ctx.translate(c.x, c.y);
    ctx.fillStyle = '#7cc242';
    for (const [dx, dy, k] of [[0, 0, 1], [-0.75, 0.25, 0.72], [0.75, 0.25, 0.68], [-0.25, -0.5, 0.66], [0.35, -0.45, 0.6]]) {
      ctx.beginPath();
      ctx.arc(dx * c.r, dy * c.r, k * c.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5a9e2c';
    ctx.beginPath();
    ctx.arc(-c.r * 0.2, c.r * 0.15, c.r * 0.28, 0, Math.PI * 2);
    ctx.arc(c.r * 0.35, -c.r * 0.05, c.r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawStinkLines(x, y, size, amount) {
    ctx.save();
    ctx.strokeStyle = `rgba(90, 158, 44, ${0.8 * amount})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const bx = x + i * size * 0.28;
      const rise = (clock * 40 + i * 17) % 30;
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const yy = y - size * 0.55 - k * 4 - rise;
        const xx = bx + Math.sin(k * 0.9 + clock * 6 + i) * 6;
        if (k === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDog() {
    const w = DOG_H * aspect('img/splunke/splunke.png', 0.75);
    if (mode === 'play' && dog.inv > 0 && Math.floor(dog.inv * 10) % 2 === 0) return;
    ctx.save();
    ctx.translate(dog.x, dog.y);
    // Rayitas de velocidad
    if (mode === 'play' || mode === 'ready' || mode === 'attack') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ly = -18 + i * 18;
        const len = 18 + ((clock * 60 + i * 13) % 16);
        ctx.beginPath();
        ctx.moveTo(-w / 2 - 8, ly);
        ctx.lineTo(-w / 2 - 8 - len, ly);
        ctx.stroke();
      }
    }
    const tilt = mode === 'falling' ? dog.spin : clamp(dog.vy / 1100, -0.3, 0.45);
    ctx.rotate(tilt);
    // Sombra para que el dibujo a lápiz resalte sobre los edificios claros
    ctx.shadowColor = 'rgba(23, 50, 77, 0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    drawImage('img/splunke/splunke.png', -w / 2, -DOG_H / 2, w, DOG_H);
    ctx.restore();
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawCity();
    for (const f of flakes) {
      if (f.x > W) continue;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (goal) {
      const hop = goal.happy ? Math.abs(Math.sin(goal.happy * 7)) * 22 : 0;
      // Banderita de la meta
      const fx = goal.x + goal.w + 10;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx, GY - 150, 5, 150);
      ctx.fillStyle = '#2fa560';
      ctx.beginPath();
      ctx.moveTo(fx + 5, GY - 150);
      ctx.lineTo(fx + 50, GY - 136);
      ctx.lineTo(fx + 5, GY - 120);
      ctx.fill();
      drawImage(goal.src, goal.x, GY - goal.h - hop + 4, goal.w, goal.h);
      if (goal.happy) drawGift(goal.x + goal.w * 0.75, GY - 18, 1);
    }
    for (const o of obstacles) {
      if (o.kind === 'barrera') drawBarrier(o);
      else drawImage(KINDS[o.kind].src, o.x, o.y, o.w, o.h);
    }
    if (boss && boss.x - boss.size / 2 < W + 10) {
      const wob = boss.wobble > 0 ? Math.sin(boss.wobble * 40) * 0.12 : 0;
      ctx.save();
      ctx.translate(boss.x, boss.y);
      ctx.rotate(wob + boss.spin);
      drawImage('img/splunke/chupete.png', -boss.size / 2, -boss.size / 2, boss.size, boss.size);
      // Se va poniendo verde con el aliento apestoso
      if (boss.green > 0) {
        ctx.globalAlpha = boss.green * 0.5;
        ctx.fillStyle = '#6fbf3a';
        ctx.beginPath();
        ctx.arc(0, 0, boss.size * 0.47, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      if (boss.green > 0.3 && !boss.defeated) drawStinkLines(boss.x, boss.y, boss.size, boss.green);
    }
    for (const c of clouds) drawCloud(c);
    for (const b of balls) drawBall(b);
    if (gift) {
      const p = gift.p;
      const x = gift.x0 + (gift.x1 - gift.x0) * p;
      const y = gift.y0 + (gift.y1 - gift.y0) * p - Math.sin(p * Math.PI) * 90;
      drawGift(x, y, 1 + Math.sin(p * Math.PI) * 0.2);
    }
    drawDog();
    // Mientras se juega, el regalo va en la patita
    if (mode === 'play' || mode === 'ready' || mode === 'attack' || (mode === 'goal' && !gift && !(goal && goal.happy))) drawGift(dog.x + 30, dog.y + 38, 0.75);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.033, Math.max(0, (ts - lastTs) / 1000)) * timeScale;
    lastTs = ts;
    if (canvas.width !== Math.round(canvas.getBoundingClientRect().width * (window.devicePixelRatio || 1))) resize();
    update(dt);
    draw();
  }
  function startLoop() {
    if (raf) return;
    lastTs = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  // ---------- Empezar un pibble ----------
  function beginStage(withIntro) {
    const st = SPLUNKE_STAGES[stage];
    lives = SPLUNKE_LIVES;
    t = 0;
    obstacles = [];
    balls = [];
    clouds = [];
    stinkLeft = 0;
    goal = null;
    gift = null;
    spawnIn = 1.4;
    dog.vy = 0;
    dog.inv = 0;
    dog.spin = 0;
    dog.y = 260;
    boss = st.kind === 'boss' ? makeBoss() : null;
    bubble.classList.add('hidden');
    meterBar.style.width = '0%';
    meter.classList.toggle('boss', st.kind === 'boss');
    renderLives();
    renderProgress();
    hint.textContent = st.kind === 'boss' ? 'Toca para volar y esquiva las pelotas' : 'Toca para volar';
    startLoop();
    if (withIntro && st.kind === 'boss') {
      mode = 'idle';
      hint.classList.add('hidden');
      openStory(SPLUNKE_BOSS_INTRO, '¡A esquivar!', () => getReady());
      return;
    }
    getReady();
  }
  function getReady() {
    mode = 'ready';
    hint.classList.remove('hidden');
  }

  function flap() {
    if (!story.classList.contains('hidden')) return;
    if (mode === 'ready') {
      mode = 'play';
      hint.classList.add('hidden');
    }
    if (mode !== 'play') return;
    dog.vy = FLAP;
  }
  stageEl.addEventListener('pointerdown', (e) => {
    if (!screen.classList.contains('active')) return;
    e.preventDefault();
    flap();
  });
  document.addEventListener('keydown', (e) => {
    if (!screen.classList.contains('active') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== ' ' && e.key !== 'ArrowUp' && e.key !== 'w' && e.key !== 'W') return;
    if (!story.classList.contains('hidden')) return;
    e.preventDefault();
    if (!e.repeat) flap();
  });

  // ---------- Historia (al inicio y antes del perrito con chupete) ----------
  function openStory(list, lastLabel, onDone) {
    storyList = list;
    storyIdx = 0;
    storyLast = lastLabel;
    storyDone = onDone;
    renderStory();
    story.classList.remove('hidden');
    const s = session;
    setTimeout(() => {
      if (s === session && !story.classList.contains('hidden')) storyNext.focus({ preventScroll: true });
    }, 600);
  }
  function renderStory() {
    const item = storyList[storyIdx];
    storyImg.src = item.img;
    storyImg.classList.toggle('round', item.img.includes('chupete'));
    storyText.textContent = item.text;
    restartAnim(storyText, 'entering');
    storyNext.textContent = storyIdx === storyList.length - 1 ? storyLast : 'Siguiente';
    $('#sp-story-dots').innerHTML = storyList.map((_, i) => `<span class="${i < storyIdx ? 'won' : i === storyIdx ? 'current' : ''}"></span>`).join('');
  }
  function closeStory() {
    story.classList.add('hidden');
    storyNext.blur();
    const cb = storyDone;
    storyDone = null;
    if (cb) cb();
  }
  storyNext.addEventListener('click', () => {
    if (story.classList.contains('hidden')) return;
    if (storyIdx < storyList.length - 1) {
      storyIdx++;
      renderStory();
      return;
    }
    closeStory();
  });

  function isValidSave(s) {
    return !!s && Number.isInteger(s.stage) && s.stage >= 0 && s.stage <= SPLUNKE_STAGES.length;
  }

  return {
    start() {
      session++;
      stopLoop();
      timeScale = 1;
      story.classList.add('hidden');
      bubble.classList.add('hidden');
      requestAnimationFrame(resize);
      resize();
      let saved = LevelSave.get(SAVE_ID);
      if (saved && !isValidSave(saved)) {
        LevelSave.clear(SAVE_ID);
        saved = null;
      }
      if (saved && saved.stage >= SPLUNKE_STAGES.length) {
        // Ya le dio el regalo al último pibble: falta solo el final
        mode = 'done';
        levelComplete(SAVE_ID);
        return;
      }
      stage = saved ? saved.stage : 0;
      if (saved) {
        beginStage(true);
        return;
      }
      // Partida nueva: primero la historia de Super Splunke
      beginStage(false);
      mode = 'idle';
      hint.classList.add('hidden');
      openStory(SPLUNKE_STORY, '¡A volar!', () => getReady());
    },
    stop() {
      session++;
      stopLoop();
      mode = 'idle';
      bubble.classList.add('hidden');
    },
    // Solo para las pruebas automáticas: le entrega el regalo al pibble actual de una vez
    skip() {
      if (!story.classList.contains('hidden')) {
        closeStory();
        return;
      }
      if (mode !== 'ready' && mode !== 'play') return;
      mode = 'play';
      hint.classList.add('hidden');
      obstacles = [];
      balls = [];
      if (boss) {
        boss.leaving = true;
        boss.gone = true;
      }
      goal = makeGoal(dog.x + 150);
      deliver();
    },
    // Para las pruebas automáticas
    _test: {
      state: () => ({ mode, stage, lives, t, y: dog.y, vy: dog.vy, inv: dog.inv, x: dog.x, W, obstacles: obstacles.map((o) => ({ ...hitbox(o), kind: o.kind })), balls: balls.map((b) => ({ x: b.x, y: b.y, vx: b.vx, vy: b.vy })), goal: !!goal, clouds: clouds.length, boss: boss && { green: boss.green, defeated: boss.defeated, y: boss.y } }),
      flap,
      setTimeScale: (n) => (timeScale = n),
      // Pone un obstáculo justo encima del perrito
      crash(kind = 'gato') {
        obstacles = [];
        const o = makeObstacle(kind, dog.x - 20);
        o.base = o.y = kind === 'abeja' ? dog.y - o.h / 2 : o.y;
        if (kind !== 'abeja') dog.y = GY - 60;
        obstacles.push(o);
      },
    },
  };
})();

// =============================================
//  Nivel 1, final: "¡Arriba, lo lograste!" y se soba la pancita del pibble (sin tiempo)
// =============================================
const Finale = (() => {
  const petEl = $('#finale-pet');
  const bar = $('#finale-bar');
  let love = 0;
  let last = null;
  let sparkDist = 0;
  let rubAt = 0;
  let done = false;
  let session = 0;
  let onDone = null;

  function sparkle(x, y) {
    const colors = ['#ffe066', '#ffffff', '#2fa560', '#ff5a5f'];
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span');
      s.className = 'tap-heart';
      s.style.background = colors[(Math.random() * colors.length) | 0];
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
      s.style.setProperty('--dy', -40 - Math.random() * 120 + 'px');
      s.style.setProperty('--rot', (Math.random() - 0.5) * 90 + 'deg');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  function addLove(amount, e) {
    if (done) return;
    love += amount;
    const progress = Math.min(love / FINALE_DISTANCE, 1);
    bar.style.width = progress * 100 + '%';
    petEl.style.setProperty('--s', 1 + progress * 0.12);
    if (e) {
      const r = petEl.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      petEl.style.setProperty('--tilt', Math.max(-1, Math.min(1, dx)) * 8 + 'deg');
    }
    // Se apapacha como mucho cada 300 ms
    const now = performance.now();
    if (now - rubAt > 300) {
      rubAt = now;
      petEl.classList.remove('rub');
      void petEl.offsetWidth;
      petEl.classList.add('rub');
    }
    if (love >= FINALE_DISTANCE) finish();
  }

  async function finish() {
    done = true;
    const s = session;
    petEl.classList.remove('rub');
    petEl.classList.add('happy');
    const r = petEl.getBoundingClientRect();
    Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 120);
    await sleep(1200);
    if (s !== session) return;
    const cb = onDone;
    onDone = null;
    if (cb) cb();
  }

  petEl.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY };
    sparkle(e.clientX, e.clientY);
    addLove(FINALE_TAP_VALUE, e);
  });
  // Pasar el mouse por encima (o deslizar el dedo) también soba
  petEl.addEventListener('pointermove', (e) => {
    if (done) return;
    if (e.pointerType !== 'mouse' && e.buttons === 0) return;
    if (last) {
      const d = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      sparkDist += d;
      if (sparkDist > 60) {
        sparkDist = 0;
        sparkle(e.clientX, e.clientY);
      }
      addLove(d, e);
    }
    last = { x: e.clientX, y: e.clientY };
  });
  petEl.addEventListener('pointerleave', () => {
    last = null;
    petEl.style.setProperty('--tilt', '0deg');
  });
  petEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    addLove(FINALE_TAP_VALUE * 2);
  });
  petEl.tabIndex = 0;

  return {
    // title: lo que dice arriba (por defecto, el del final del Wordle)
    show(cb, title) {
      session++;
      $('.finale-title').textContent = title || FINALE_TITLE;
      done = false;
      love = 0;
      last = null;
      onDone = cb;
      bar.style.width = '0%';
      petEl.classList.remove('happy', 'rub');
      petEl.style.setProperty('--s', 1);
      petEl.style.setProperty('--tilt', '0deg');
      document.body.classList.remove('show-pibbles');
      showScreen('#screen-finale');
    },
    // Salir con "Niveles": el final queda pendiente y se vuelve a mostrar al entrar al nivel
    stop() {
      session++;
      onDone = null;
    },
  };
})();

// =============================================
//  PANTALLA 6 — Nivel completado
// =============================================
let newlyUnlocked = null;

function levelComplete(i) {
  LevelSave.clear(i);
  const first = Progress.complete(i);
  newlyUnlocked = first && i + 1 < LEVELS.length ? i + 1 : null;
  if (LEVELS[i].ending) {
    document.body.classList.remove('show-pibbles');
    LEVELS[i].ending();
    return;
  }
  $('#done-title').textContent = LEVELS[i].doneTitle || `¡Nivel ${i + 1} completado!`;
  const sub = LEVELS[i].doneSub;
  $('#done-sub').textContent = (typeof sub === 'function' ? sub() : sub) || '';
  document.body.classList.remove('show-pibbles');
  showScreen('#screen-done');
  Confetti.rain(5000);
}

// =============================================
//  FINAL — el arbolito con el perrito Flan, los pibbles y Super Splunke
// =============================================
const XmasEnd = (() => {
  const scene = $('#xm-scene');
  $('#xm-menu').addEventListener('click', (e) => {
    e.currentTarget.blur();
    Confetti.stop();
    newlyUnlocked = null;
    Levels.show();
  });
  // Desde el mapa se puede volver a ver cuando ya completó todo
  $('#lv-xmas').addEventListener('click', (e) => {
    e.currentTarget.blur();
    XmasEnd.show();
  });
  return {
    show() {
      const p = Profile.get();
      $('#xm-name').textContent = (p && p.name) || 'amor';
      showScreen('#screen-xmas');
      scene.classList.remove('play');
      void scene.offsetWidth;
      scene.classList.add('play');
      // Lluvia suave: el usuario pidió menos serpentinas en el final
      Confetti.rain(6000, 0.8);
    },
  };
})();

// Modo de prueba: salta la intro y va directo a crear el perfil
$('#btn-skip-intro').addEventListener('click', (e) => {
  e.currentTarget.blur();
  introSkipped = true;
  Confetti.stop();
  document.body.classList.remove('is-dark');
  Profile.edit();
});
$('#btn-skip-intro').classList.toggle('hidden', !TEST_MODE);

$('#btn-next').addEventListener('click', (e) => {
  e.currentTarget.blur();
  Confetti.stop();
  Levels.show({ unlock: newlyUnlocked });
  newlyUnlocked = null;
});

// ?reset solo debe borrar una vez: se quita de la dirección para que recargar no vuelva a borrar todo
(function forgetResetParam() {
  const params = new URLSearchParams(location.search);
  if (!params.has('reset')) return;
  params.delete('reset');
  const query = params.toString().replace(/=(&|$)/g, '$1');
  try {
    history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash);
  } catch {}
})();
