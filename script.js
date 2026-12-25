// =============================================
//  CONFIGURACIÓN — cambia aquí las palabras
//  (cualquier largo, sin tildes; un espacio separa dos palabras y no se escribe)
// =============================================
const WORDS = ['PIBBLE YEAY', 'REGALOS', 'SABRINA', 'FORTNITE', 'FAMILIA'];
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

// Modo de prueba: abre la página con ?prueba para ver el botón "Saltar nivel"
// TEMPORAL: en localhost los botones de prueba salen siempre (quitar la segunda condición para eliminarlo)
const TEST_MODE =
  new URLSearchParams(location.search).has('prueba') || ['localhost', '127.0.0.1'].includes(location.hostname);
const SKIPPABLE_SCREENS = ['#screen-wordle', '#screen-emoliente', '#screen-soon'];
const INTRO_SCREENS = ['#screen-gift', '#screen-intro', '#screen-title'];
let introSkipped = false;
// Pantallas donde se ve el perfil arriba a la derecha
const PROFILE_SCREENS = ['#screen-levels', '#screen-wordle', '#screen-emoliente', '#screen-done', '#screen-soon'];
// Pantallas de juego: fondo celeste con piso de nieve y copos cayendo
const WINTER_SCREENS = ['#screen-wordle', '#screen-finale', '#screen-emoliente', '#screen-soon'];

// =============================================
//  NIVEL 2 — El emoliente de Pompompurin (Flan): servir 5 emolientes a los pibbles
// =============================================
// La historia que se cuenta al empezar (una pantalla por frase)
const EMOLIENTE_STORY = [
  'Este es Pompompurin, pero sus amigos le dicen Flan. Tiene un carrito de emolientes.',
  'Pero hoy Flan se lastimó su manito y no puede servir solito.',
  'Los pibbles tienen hambre y frío. Ayúdalo a servirles emolientes para que Flan pueda volver a casa a recibir la navidad con su flaquita.',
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
  { pibble: 'img/navidad/n2.png', say: '¡Hola Flan! Un emoliente con miel, porfa', items: ['vaso', 'emoliente', 'miel'], thanks: '¡Gracias Flan! Está bien calientito' },
  { pibble: 'img/navidad/n4.png', say: '¡Qué frío! Uno con linaza y limón', items: ['vaso', 'emoliente', 'linaza', 'limon'], thanks: '¡Gracias! Justo lo que necesitaba con este frío' },
  { pibble: 'img/navidad/n6.png', say: 'Uno con sábila y miel, para mi garganta', items: ['vaso', 'emoliente', 'sabila', 'miel'], thanks: '¡Muchas gracias! Ya me siento mejor' },
  { pibble: 'img/navidad/n3.png', say: '¡Yo quiero el especial! Alfalfa, linaza y limón', items: ['vaso', 'emoliente', 'alfalfa', 'linaza', 'limon'], thanks: '¡Gracias Flan! Feliz navidad' },
  { pibble: 'img/navidad/n5.png', say: 'Uno con todo: sábila, alfalfa y miel', items: ['vaso', 'emoliente', 'sabila', 'alfalfa', 'miel'], thanks: '¡Gracias! Ya puedes ir a casa con tu flaquita' },
];
const EMOLIENTE_END = '¡Gracias por ayudarme! Ya puedo volver a casa a pasar la navidad con mi flaquita';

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
  $('#btn-skip').classList.toggle('hidden', !(TEST_MODE && SKIPPABLE_SCREENS.includes(id)));
  $('#btn-skip-intro').classList.toggle('hidden', !(TEST_MODE && INTRO_SCREENS.includes(id)));
  $('#profile-chip').classList.toggle('hidden', !PROFILE_SCREENS.includes(id) || !Profile.get());
  // Solo se puede editar el perfil desde la selección de niveles
  $('#profile-chip').disabled = id !== '#screen-levels';
  // Pantallas de juego: cielo celeste, piso de nieve y copos
  const winter = WINTER_SCREENS.includes(id);
  document.body.classList.toggle('winter', winter);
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
      for (let i = 0; i < 3; i++) spawn({ streamerRatio: 0.35 });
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
    rain(ms) {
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
    // "Saltar nivel" aquí sirve el pedido del pibble actual
    skip: () => Emoliente.skip(),
    sidePibbles: false,
    doneTitle: '¡Encontraste tu segundo regalo!',
    doneSub: 'Ayudaste a Flan a servir 5 emolientes y llegó a casa para pasar la navidad con su flaquita',
  },
  // Próximo juego (sin "play" todavía: muestra "Este regalo todavía se está envolviendo")
  { name: 'Plunke reparte regalos' },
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
  const SAVE_ID = 0; // índice en LEVELS

  // Guarda por dónde va: palabra, intentos enviados, fila actual y lo escrito a medias
  function persist(state) {
    LevelSave.set(
      SAVE_ID,
      state || { word: level, history, row, typing: guesses[row] ? guesses[row].slice(0, col).join('') : '' }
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

  // La palabra que se juega, sin espacios ("PIBBLE YEAY" → "PIBBLEYEAY")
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
    else persist({ word: level, history, row: Math.min(row + 1, MAX_TRIES - 1), typing: '' });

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
    }
  }

  // Se llenó el tablero: hay que sobar al pibble antes de que se le acabe el tiempo.
  // No se pierde la palabra, solo se vuelve a empezar desde la primera fila.
  function loseLife() {
    active = false;
    Revive.show(() => {
      history = [];
      persist({ word: level, history: [], row: 0, typing: '' });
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
      (s.typing || '').length <= len
    );
  }

  // Vuelve a dibujar una partida guardada, sin animaciones
  function restore(saved) {
    level = saved.word;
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
  }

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
    storyNext.textContent = last ? '¡Ayudemos a Flan!' : 'Siguiente';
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
    // Modo de prueba: sirve el pedido actual de golpe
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
    show(cb) {
      session++;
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
  $('#done-title').textContent = LEVELS[i].doneTitle || `¡Nivel ${i + 1} completado!`;
  const sub = LEVELS[i].doneSub;
  $('#done-sub').textContent = (typeof sub === 'function' ? sub() : sub) || '';
  document.body.classList.remove('show-pibbles');
  showScreen('#screen-done');
  Confetti.rain(5000);
}

// Modo de prueba: salta la intro y va directo a crear el perfil
$('#btn-skip-intro').addEventListener('click', (e) => {
  e.currentTarget.blur();
  introSkipped = true;
  Confetti.stop();
  document.body.classList.remove('is-dark');
  Profile.edit();
});
$('#btn-skip-intro').classList.toggle('hidden', !TEST_MODE);

// Modo de prueba: da el nivel actual por completado
$('#btn-skip').addEventListener('click', (e) => {
  e.currentTarget.blur();
  const level = LEVELS[Levels.current()];
  // Niveles con partes (como el pibble grid) saltan de a una parte
  if (level && level.skip && $(level.screen).classList.contains('active')) {
    level.skip();
    return;
  }
  stopCurrentLevel();
  levelComplete(Levels.current());
});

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
