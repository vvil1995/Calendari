import { Round, directions, specials } from './laberint.js';
import { drawMaze, drawTree, loadSprites } from './art.js?v=3';
import { AudioGame } from './so.js';

const $ = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const test = query.get('test') === '1';
const suffix = test ? '-test' : '';
const opened = 'opened-11' + suffix;
const ending = 'dia11-final' + suffix;
const soundKey = 'dia11-so' + suffix;
const startTime = Date.parse('2026-12-11T00:00:00+01:00');
const allowed = test || Date.now() >= startTime;
const rewardMessage = 'Has recuperat totes les boles, però encara en falten algunes al nostre arbre de casa... Demana-li al Víctor!';
const passwordDigest = 'f051755e672849028895eb190107a661a2566d0c10fa51daf9e3edc27121fe6f';
const canvas = $('maze');
const context = canvas.getContext('2d');
const tree = $('tree-art');
const treeContext = tree.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const dirButtons = [...document.querySelectorAll('[data-dir]')];
const audio = new AudioGame(read(soundKey) !== 'off');
let mode = 'intro';
let beforePause = 'active';
let round;
let level = 0;
let remaining = 0;
let phaseTime = 0;
let lastSecond = null;
let lastNotice;
let previousFrame = 0;
let pointer = null;
let sessionWon = false;
let sessionOpened = false;
let unlockPending = false;

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The local session remains playable if browser storage is disabled.
  }
}

function show(name, focus) {
  for (const id of ['intro', 'game', 'tree', 'lost']) $(id).hidden = id !== name;
  document.body.classList.toggle('playing', name === 'game');
  if (name !== 'game') window.scrollTo(0, 0);
  if (focus) $(focus).focus({ preventScroll: true });
}

function resizeBoard() {
  const box = $('arena').getBoundingClientRect();
  const side = Math.floor(Math.min(box.width, box.height) - 2);
  if (side <= 0) return;
  canvas.style.width = side + 'px';
  canvas.style.height = side + 'px';
  const resolution = Math.round(side * Math.min(devicePixelRatio, 2));
  if (canvas.width !== resolution) canvas.width = canvas.height = resolution;
}
new ResizeObserver(resizeBoard).observe($('arena'));

function updateHud() {
  $('level').textContent = 'Nivell ' + (level + 1) + '/3';
  $('count').textContent = 'Boles ' + (round.total - round.balls.size) + '/' + round.total;
  $('lives').textContent = '♥'.repeat(round.lives) + '♡'.repeat(3 - round.lives);
  $('lives').setAttribute('aria-label', round.lives + ' vides');
  for (const [i, mark] of [...$('letters').children].entries()) {
    const found = round.collected.has(specials[i]);
    mark.classList.toggle('found', found);
    mark.setAttribute('aria-label', specials[i] + (found ? ' recollida' : ' pendent'));
  }
  $('protection').hidden = !round.protection;
  $('power-bar').value = round.protection;
  $('timer').textContent = 'Hulk · ' + Math.ceil(round.protection) + ' s';
}

function countdown(seconds, message) {
  mode = 'countdown';
  remaining = seconds;
  lastSecond = Math.ceil(seconds);
  lastNotice = message;
  $('message').textContent = message;
  $('countdown').textContent = lastSecond;
  $('resume').hidden = true;
  $('overlay').hidden = false;
  updateHud();
}

function beginLevel(nextLevel, lives) {
  level = nextLevel;
  round = new Round(level, lives);
  for (const button of dirButtons) button.classList.remove('active');
  $('pause').setAttribute('aria-label', 'Pausa');
  show('game');
  resizeBoard();
  countdown(3, 'Nivell ' + (level + 1));
  audio.effect('tick');
}

function start() {
  audio.unlock();
  beginLevel(0, 3);
}

function togglePause() {
  if (mode === 'paused') {
    mode = beforePause;
    $('resume').hidden = true;
    $('overlay').hidden = mode === 'active';
    if (mode === 'countdown') {
      $('message').textContent = lastNotice;
      $('countdown').textContent = Math.ceil(remaining);
    }
    $('pause').setAttribute('aria-label', 'Pausa');
    $('pause').focus({ preventScroll: true });
  } else if (mode === 'active' || mode === 'countdown') {
    beforePause = mode;
    mode = 'paused';
    $('message').textContent = 'Partida en pausa';
    $('countdown').textContent = '';
    $('resume').hidden = false;
    $('overlay').hidden = false;
    $('pause').setAttribute('aria-label', 'Continua la partida');
    $('resume').focus({ preventScroll: true });
    audio.update(false);
  }
}

function steer(direction) {
  if (mode !== 'active' && mode !== 'countdown') return;
  round.steer(direction);
  for (const button of dirButtons) button.classList.toggle('active', button.dataset.dir === direction);
}

function decorate() {
  mode = 'decoration';
  phaseTime = 0;
  $('tree-title').textContent = 'Nivell ' + (level + 1) + ' superat!';
  $('tree-message').textContent = 'Les boles recuperades tornen a l’arbre.';
  tree.setAttribute('aria-label', 'L’arbre es decora amb les boles del nivell ' + (level + 1));
  $('lock').hidden = $('replay').hidden = $('complete').hidden = true;
  $('next').hidden = true;
  show('tree', 'tree-title');
}

function showEnding() {
  mode = 'victory';
  phaseTime = 0;
  const completed = sessionOpened || read(opened) === '1';
  $('tree-title').textContent = 'Has salvat el Nadal!';
  $('tree-message').textContent = rewardMessage;
  tree.setAttribute('aria-label', 'Arbre decorat amb JAN i un cor. La Patri i el Hulk celebren la victòria i el Grinch queda derrotat.');
  $('lock').hidden = completed;
  $('lock-status').textContent = '';
  $('code').value = '';
  $('complete').hidden = !completed;
  $('next').hidden = true;
  $('replay').hidden = false;
  show('tree', 'tree-title');
}

function processEvents(events) {
  for (const event of events) {
    audio.effect(event);
    if (event === 'caught') {
      round.resetActors();
      countdown(2, 'El Grinch t’ha atrapat. Torna-hi!');
    } else if (event === 'lost') {
      mode = 'lost';
      show('lost', 'lost-title');
    } else if (event === 'level') {
      if (level === 2) {
        sessionWon = true;
        write(ending, '1');
      }
      decorate();
    }
  }
}

function frame(timestamp) {
  const elapsed = Math.min(.035, (timestamp - (previousFrame || timestamp)) / 1000);
  previousFrame = timestamp;
  if (mode === 'countdown') {
    remaining -= elapsed;
    const second = Math.max(0, Math.ceil(remaining));
    if (second !== lastSecond) {
      $('countdown').textContent = second || '';
      lastSecond = second;
      audio.effect(second ? 'tick' : 'go');
    }
    if (remaining <= 0) {
      mode = 'active';
      $('overlay').hidden = true;
    }
  }
  if (mode === 'active' && !document.hidden) {
    processEvents(round.tick(elapsed));
    if (mode === 'active') updateHud();
  }
  if (round && !$('game').hidden) {
    drawMaze(context, canvas.width, round, level, mode === 'paused' || reducedMotion.matches ? 0 : timestamp / 1000);
  }
  if (mode === 'decoration' || mode === 'victory') {
    phaseTime += elapsed;
    const final = mode === 'victory';
    drawTree(treeContext, tree.width, tree.height, final ? 3 : level + 1,
      reducedMotion.matches ? final ? 0 : 2 : phaseTime, final);
    if (!final && phaseTime >= (reducedMotion.matches ? .15 : 1.17)) {
      if (level === 2) {
        showEnding();
        audio.effect('win');
      } else $('next').hidden = false;
    }
  }
  audio.update(mode === 'active' || mode === 'countdown');
  requestAnimationFrame(frame);
}

function displaySound() {
  $('sound').setAttribute('aria-pressed', String(audio.enabled));
}

function optionalArt(image, path, onLoad) {
  image.addEventListener('load', () => {
    image.hidden = false;
    onLoad?.();
  }, { once: true });
  image.src = path;
}

const keys = {
  ArrowUp: 'up', ArrowRight: 'right', ArrowDown: 'down', ArrowLeft: 'left',
  w: 'up', d: 'right', s: 'down', a: 'left',
};
document.addEventListener('keydown', event => {
  if ($('game').hidden || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key in keys) {
    event.preventDefault();
    steer(keys[key]);
  } else if (!event.repeat && (key === 'Escape' || key === 'p')) {
    event.preventDefault();
    togglePause();
  }
});
$('arena').addEventListener('pointerdown', event => {
  if (event.target !== canvas || pointer) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  const dx = event.clientX - pointer.x;
  const dy = event.clientY - pointer.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
  steer(Math.abs(dx) >= Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up');
  Object.assign(pointer, { x: event.clientX, y: event.clientY });
});
canvas.addEventListener('lostpointercapture', () => { pointer = null; });
for (const button of dirButtons) {
  button.addEventListener('pointerdown', () => steer(button.dataset.dir));
  button.addEventListener('click', event => {
    if (event.detail === 0) steer(button.dataset.dir);
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (mode === 'active' || mode === 'countdown')) togglePause();
});
$('sound').addEventListener('click', () => {
  audio.enabled = !audio.enabled;
  write(soundKey, audio.enabled ? 'on' : 'off');
  audio.unlock();
  audio.update(mode === 'active' || mode === 'countdown');
  displaySound();
});
$('start').addEventListener('click', start);
$('retry').addEventListener('click', start);
$('replay').addEventListener('click', start);
$('pause').addEventListener('click', togglePause);
$('resume').addEventListener('click', togglePause);
$('next').addEventListener('click', () => beginLevel(level + 1, round.lives));
$('saved').addEventListener('click', showEnding);
$('lock').addEventListener('submit', async event => {
  event.preventDefault();
  if (mode !== 'victory' || unlockPending) return;
  unlockPending = true;
  try {
    const code = new TextEncoder().encode('dia11:' + $('code').value);
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', code));
    const hex = [...digest].map(x => x.toString(16).padStart(2, '0')).join('');
    if (hex === passwordDigest) {
      write(opened, '1');
      sessionOpened = true;
      $('lock').hidden = true;
      $('complete').hidden = false;
    } else {
      $('code').value = '';
      $('lock-status').textContent = 'El cadenat no s’ha obert. Torna-ho a provar.';
      $('code').focus();
    }
  } catch {
    $('lock-status').textContent = 'No s’ha pogut comprovar el codi. Recarrega la pàgina i torna-ho a provar.';
  } finally {
    unlockPending = false;
  }
});

async function initialize() {
  if (test) $('back').href = 'index.html?test=1';
  if (!allowed) {
    $('load').textContent = 'El repte s’obre l’11 de desembre.';
    return;
  }
  optionalArt($('cover'), 'portada11.webp');
  optionalArt($('start').querySelector('img'), 'jugar11.webp', () => {
    $('start').querySelector('span').hidden = true;
  });
  try {
    await loadSprites();
  } catch {
    $('load').textContent = 'No s’han carregat els personatges. Recarrega la pàgina per tornar-ho a provar.';
    return;
  }
  $('sound').hidden = false;
  displaySound();
  $('start').disabled = false;
  $('load').hidden = true;
  $('saved').hidden = !(sessionWon || read(ending) === '1' || read(opened) === '1');
  if (test && query.get('premi') === '1') showEnding();
  requestAnimationFrame(frame);
}
initialize();
