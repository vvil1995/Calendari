const query = new URLSearchParams(window.portal24?'?test=1':location.search);
const test = query.get('test') === '1';
const previewGift = test && query.get('premi') === '1';
const key = test ? 'penjat18-test' : 'penjat18';
const completion = test ? 'opened-18-test' : 'opened-18';
const opening = Date.parse('2026-12-17T00:00:00+01:00');
const goal = window.portal24 ? 1 : 10;
const limit = 7;
const lengths = [[7], [5], [8], [6], [9], [4], [10], [7, 8], [11], [12, 13, 14]];
const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÇ'];
const $ = id => document.getElementById(id);
const read = key => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
};
const fold = text => text.toUpperCase().replaceAll('Ç', '§').normalize('NFD')
  .replace(/\p{M}/gu, '').replaceAll('§', 'Ç');
const letters = word => fold(word).replaceAll('·', '');
let pool;
let state;

function save() {
  if (previewGift) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    if (state.wins >= goal) localStorage.setItem(completion, '1');
  } catch { /* Continue in this session if storage is unavailable. */ }
}

function newRound() {
  const tried = new Set(state.history.map(fold));
  const available = pool.filter(word => !tried.has(fold(word)));
  if (!available.length) state.history = [];
  const source = available.length ? available : pool;
  const preferred = lengths[state.history.length % lengths.length];
  const matched = source.filter(word => preferred.includes(letters(word).length));
  const choices = matched.length ? matched : source;
  state.word = choices[Math.floor(Math.random() * choices.length)];
  state.history.push(state.word);
  state.guesses = [];
  state.result = '';
  save();
}

function misses() {
  return state.guesses.filter(letter => !fold(state.word).includes(letter)).length;
}

function guess(letter) {
  if (!state || state.result || !state.freePlay && state.wins >= goal || !alphabet.includes(letter) || state.guesses.includes(letter)) return;
  state.guesses.push(letter);
  if ([...letters(state.word)].every(c => state.guesses.includes(c))) {
    state.wins++;
    state.result = 'won';
  } else if (misses() === limit) {
    state.result = 'lost';
  }
  if(window.portal24&&state.result)return window.portal24.end(state.result==="won");
  save();
  render();
}

function showGift() {
  $('game').hidden = true;
  $('message').hidden = true;
  $('gift').hidden = false;
}

function render() {
  $('game').hidden = false;
  $('message').hidden = true;
  $('score').textContent = state.freePlay ? state.wins + ' paraules encertades' :
    state.wins + ' de ' + goal + ' paraules encertades';
  $('progress').hidden = Boolean(state.freePlay);
  $('revisit').hidden = !state.freePlay;
  if(window.portal24){$('score').textContent='Una paraula per obrir el portal';$('progress').hidden=true;}
  $('progress').value = state.wins;
  const word = [...state.word.toUpperCase()];
  const content = word.map(c => c === '·' || state.result || state.guesses.includes(fold(c)) ? c : '');
  $('word').style.setProperty('--cells', word.length);
  $('word').replaceChildren(...content.map(c => {
    const cell = document.createElement('span');
    cell.textContent = c;
    return cell;
  }));
  $('word').setAttribute('aria-label', content.map(c => c || 'lletra oculta').join(', '));
  const wrong = misses();
  document.querySelectorAll('[data-part]').forEach(part => { part.style.display = Number(part.dataset.part) > wrong ? 'none' : ''; });
  $('status').textContent = state.result === 'won' ? 'Paraula encertada!' :
    state.result === 'lost' ? 'Aquesta se t’ha escapat.' : 'Errors: ' + wrong + ' de ' + limit;
  $('keyboard').hidden = Boolean(state.result);
  for (const button of $('keyboard').children) {
    const letter = button.textContent;
    button.disabled = state.guesses.includes(letter);
    button.className = button.disabled ? (fold(state.word).includes(letter) ? 'good' : 'bad') : '';
  }
  $('next').hidden = !state.result;
  $('next').textContent = !state.freePlay && state.wins >= goal ? 'Veure el regal' : 'Paraula següent';
}

function open() {
  if (!test && Date.now() < opening) {
    $('message').textContent = 'Aquesta finestreta s’obre el 17 de desembre.';
    return;
  }
  state = (previewGift ? null : read(key)) ??
    { wins: previewGift ? goal : 0, history: [], guesses: [], word: '', result: '' };
  if (read(completion) === 1 || state.wins >= goal) { save(); showGift(); return; }
  $('message').hidden = true;
  $('intro').hidden = false;
}

async function start() {
  $('intro').hidden = true;
  $('gift').hidden = true;
  $('retry').hidden = true;
  $('message').hidden = false;
  $('message').textContent = 'Carregant les paraules…';
  try {
    const [existing, extra] = await Promise.all([
      fetch('wordle-solucions.json'),
      fetch('dia18-paraules.txt')
    ]);
    if (!existing.ok || !extra.ok) throw Error('Banc de paraules no disponible');
    const words = [...Object.values(await existing.json()).flat(), ...(await extra.text()).trim().split(/\s+/)];
    pool = [...new Map(words.filter(word => typeof word === 'string' &&
      /^(?:[A-ZÇ]|L·L)+$/.test(fold(word)) && /^[A-ZÇ]{4,14}$/.test(letters(word)))
      .map(word => [fold(word), word])).values()];
    if (pool.length < goal) throw Error('Banc de paraules insuficient');
  } catch {
    $('message').textContent = 'No s’han pogut carregar les paraules.';
    $('retry').hidden = false;
    return;
  }
  if (!state.word || state.freePlay && state.result) newRound();
  render();
}

if (test) {
  $('back').href = 'index.html?test=1';
  $('gift-back').href = 'index.html?test=1';
}
for (const letter of alphabet) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = letter;
  button.addEventListener('click', () => guess(letter));
  $('keyboard').append(button);
}
$('play').addEventListener('click', start);
$('continue').addEventListener('click', () => {
  state.wins = Math.max(goal, state.wins);
  state.freePlay = true;
  start();
});
$('revisit').addEventListener('click', showGift);
$('retry').addEventListener('click', start);
$('next').addEventListener('click', () => {
  if (!state.freePlay && state.wins >= goal) showGift();
  else if (state.result) { newRound(); render(); }
});
document.addEventListener('keydown', event => {
  if ($('game').hidden || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  guess(fold(event.key));
});
open();
if(window.portal24)start();
