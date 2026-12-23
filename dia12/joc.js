import { apply, initialState, products, names, slots, exhausted, needsHelp, hand, suitSymbols,
  rouletteNumbers, colorOf, roundLimit, maxBet, extendRounds, fundLimit, canFund } from './regles.js?v=7';

const $ = id => document.getElementById(id);
const query = new URLSearchParams(window.portal24?'?test=1':location.search);
const test = query.get('test') === '1';
const allow = test || Date.now() >= Date.parse('2026-12-11T00:00:00+01:00');
const suffix = test ? '-test' : '';
const key = 'dia12-partida' + suffix;
const opened = 'opened-12' + suffix;
const soundKey = 'dia12-so' + suffix;
const victorDigest = '5b1fe950cc2118f04d0a3823e04d5da80f9a6e6749d8e871a12c428f4b7dd1e2';
const view = $('view');
const format = new Intl.NumberFormat('ca-ES');
const coins = n => format.format(n);
const labels = { regal:'Regal', campana:'Campana', arbre:'Arbre', bola:'Bola de Nadal', hulk:'Hulk', jan:'Jan' };
const icons = { slots:'bola', roulette:'campana', blackjack:'jan', raffle:'regal' };
const descriptions = {
  slots:'Dos símbols iguals ×1,5, tres iguals ×5 i tres Jans ×10.',
  roulette:'Tria un color, un grup de quatre números o un número exacte. El 0 és verd.',
  blackjack:'Acosta’t a 21 sense passar-te. Victòria ×2, empat ×1 i blackjack natural ×2,5. El Jan es planta a partir de 17.',
  raffle:'Les sis caixes amaguen ×0, ×0,5, ×0,75, ×1, ×1,5 i ×2. Tria’n una.',
};
let state;
let screen = 'hub';
let game = 'slots';
let repeatBet;
let previewPrize = null;
let confirmAction;
let fundAmount;
let checkingCode = false;
let writing = false;
let timer;
let audio;
let muted = false;

function readState() {
  const saved = localStorage.getItem(key);
  return saved === null ? null : extendRounds(JSON.parse(saved));
}

function persist(next) {
  localStorage.setItem(key, JSON.stringify(next));
  state = next;
  if (state.prize) localStorage.setItem(opened, '1');
}

function sound(type) {
  if (muted) return;
  try {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    audio ??= new Audio();
    audio.resume().catch(() => {});
    const notes = { bet:[440,554], win:[523,659,784,1047], loss:[392,294], click:[660], jackpot:[523,659,784,1047,1319,1568] };
    for (const [i, hz] of (notes[type] ?? notes.click).entries()) {
      const o = audio.createOscillator(), gain = audio.createGain();
      const t = audio.currentTime + i * .075;
      o.type = 'triangle';
      o.frequency.value = hz;
      gain.gain.setValueAtTime(.055, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .17);
      o.connect(gain); gain.connect(audio.destination);
      o.start(t); o.stop(t + .18);
    }
  } catch {
    // Audio is optional.
  }
}

async function transaction(run) {
  if (writing) return;
  writing = true;
  $('error').textContent = '';
  try {
    const change = () => {
      const latest = readState() ?? initialState();
      run(latest);
    };
    if (navigator.locks) await navigator.locks.request(key, change);
    else change();
  } catch {
    $('error').textContent = 'No s’ha pogut desar la partida. Comprova l’emmagatzematge del navegador i torna-ho a provar.';
  } finally {
    writing = false;
  }
}

function play(action) {
  return transaction(latest => {
    const previousRound = latest.pending;
    const result = apply(latest, action);
    if (!result) {
      state = latest;
      render();
      $('error').textContent = 'Aquesta acció ja no està disponible.';
      return;
    }
    persist(latest);
    if (action.type === 'close') {
      repeatBet = action.repeat && !exhausted(latest) ? previousRound : null;
      screen = repeatBet ? 'game' : 'hub';
      if (repeatBet) game = repeatBet.game;
    }
    if (action.type === 'bet') sound('bet');
    else if (latest.prize) sound('jackpot');
    else if (latest.pending?.phase === 'result' && !animating(latest.pending)) {
      sound(latest.pending.payout > latest.pending.bet ? 'win' : latest.pending.payout < latest.pending.bet ? 'loss' : 'click');
    } else sound('click');
    render();
    if (action.type === 'close') {
      focusTitle();
    }
  });
}

const image = (name, alt = '', cls = '') => '<img class="' + cls + '" src="dia12/' + name + '.webp" alt="' + alt + '">';
const symbol = (name, cls = '') => image('simbol-' + name, labels[name], cls);
const button = (action, text, cls = 'secondary') => '<button class="' + cls + '" type="button" data-do="' + action + '">' + text + '</button>';
const back = () => button('hub', '← Torna al casino');
const factorText = n => '×' + String(n).replace('.', ',');
const animating = p => p?.phase === 'result' && p.revealAt > Date.now();
const resultTitle = p => p.payout > p.bet ? 'Has guanyat!' : p.payout === p.bet ? 'Recuperes l’aposta' : 'Aquesta vegada no hi ha hagut sort';

function hub() {
  return `<section class="panel lobby">
      <div class="scene">${image('casino', 'El Jan espera darrere la taula amb el Hulk de segurata')}<h1>Royal Casino<br>Nadalenc</h1></div>
      <div class="games">${Object.entries(names).map(([id, name]) =>
        `<button data-do="game:${id}" type="button" ${exhausted(state) ? 'disabled' : ''}>${symbol(icons[id])}<span>${name}</span></button>`).join('')}</div>
      <div class="body">
        ${exhausted(state) ? '<p class="notice">S’han acabat les rondes. Tria el teu regal o demana un préstec al Víctor per obtenir 100 rondes més.</p>' : ''}
        ${button('shop', 'Entra a la botiga del Víctor', 'primary wide')}
        ${history()}
      </div>
    </section>`;
}

function history() {
  if (!state.history.length) return '';
  return `<details class="history"><summary>Resultats de les rondes</summary><ol>${[...state.history].reverse().map(r =>
    `<li>${names[r.game]} · ${coins(r.bet)} apostades · ${coins(r.payout)} retornades (${factorText(r.factor)})</li>`).join('')}</ol></details>`;
}

function shop() {
  return `<section class="panel"><div class="scene">${image('botiga', 'El Víctor a la botiga de roba amb decoració de Nadal')}<h1>Botiga del Víctor</h1></div>
    <div class="body"><div class="products">
    ${products.map(p => {
      const missing = p.price - state.balance;
      return `<article>${image('producte-' + p.id, p.name)}
        <h2>${p.name}</h2><p class="price">${coins(p.price)} monedes</p>
        ${missing > 0 ? '<p class="missing">Te’n falten ' + coins(missing) + '</p>' : button('buy:' + p.id, 'Tria el regal', 'primary')}
      </article>`;
    }).join('')}</div><div class="actions">${back()}</div></div></section>`;
}

function prize(id, preview) {
  const p = products.find(item => item.id === id);
  return `<section class="panel prize">${Array.from({ length: 18 }, (_, i) =>
      `<i class="confetti" aria-hidden="true" style="--i:${i};--left:${i*37%100}%"></i>`).join('')}
    ${image('premi-' + id, 'La Patri amb la peça escollida', 'prize-art')}
    <div class="body"><h1>${p.name}</h1>
    <p>${preview ? 'Previsualització de prova.' : 'És el teu regal! Demana-l’hi al Víctor.'}</p>
    ${preview ? button('leave-preview', 'Tanca la previsualització')
      : '<p class="notice">Dia 12 completat.</p>' + (test ? '' : button('reset-prize', 'Reiniciar partida'))}
    </div></section>`;
}

function help() {
  const title = state.balance ? 'Se t’han acabat les rondes' : 'Ups, t’has quedat sense diners!';
  return `<section class="panel help"><div class="scene">${image('casino', '')}<h1>${title}</h1></div>
    <div class="body">
    <p>Vols més diners? Negocia amb el Víctor per aconseguir-ne més.</p>
    ${button('fund', 'Donar diners', 'primary')}
    </div></section>`;
}

function wheel(p) {
  const moving = animating(p);
  const number = p?.number ?? 0;
  const step = 360 / rouletteNumbers.length;
  const angle = 1440 - rouletteNumbers.indexOf(number) * step;
  const colors = { verd:'#367052', vermell:'#ad3d44', negre:'#293231' };
  const wedges = rouletteNumbers.map((n, i) => colors[colorOf(n)] + ' ' + (step*i) + 'deg ' + (step*(i+1)) + 'deg').join(',');
  return `<div class="roulette"><div class="pointer" aria-hidden="true"></div>
    <div class="wheel ${moving ? 'spin' : ''}" role="img" aria-label="Ruleta del 0 al 12" style="--wedges:${wedges};--step:${step};--angle:${p ? angle : 0}deg;--time:${moving ? Math.max(100, p.revealAt-Date.now()) : 0}ms">
      ${rouletteNumbers.map((n,i) => `<b style="--sector-angle:${i * step}deg">${n}</b>`).join('')}
      <span class="hub-nut" aria-hidden="true">✦</span>
    </div></div>`;
}

function reels(p) {
  const moving = animating(p);
  return `<div class="machine" aria-label="Tres rodets">
    ${(p?.symbols ?? ['regal','campana','arbre']).map((item,i) =>
      `<div class="reel ${moving ? 'rolling' : ''}" style="--delay:${i * 65}ms">${moving ?
        `<div class="reel-strip" aria-hidden="true">${[...slots,...slots].map(k=>symbol(k)).join('')}</div>` :
        symbol(item)}</div>`).join('')}
    </div>`;
}

function cards(list, conceal = false) {
  return `<div class="cards">${list.map((n,i) => {
    if (conceal && i === 1) return '<span class="card face-down" aria-label="Carta tapada">✦</span>';
    const rank = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'][n % 13];
    const suit = Math.floor(n / 13);
    return `<span class="card ${suit % 2 ? 'red' : ''}" aria-label="${rank} de ${['piques','cors','trèvols','diamants'][suit]}"><b>${rank}</b><span>${suitSymbols[suit]}</span></span>`;
  }).join('')}</div>`;
}

function blackjackTable(p) {
  if (!p) return '<div class="table-preview"><span class="card face-down">✦</span><span class="card face-down">✦</span></div>';
  const reveal = p.phase === 'result' && !animating(p);
  return `<div class="table">
    <h2 class="dealer">${window.portal24?'<img src="multivers/final/art/s4.webp" width="50" alt=""> Devorador' :symbol('jan')+'Jan'}${reveal ? ' · ' + hand(p.dealer).total : ''}</h2>${cards(reveal ? p.dealer : p.dealer.slice(0,2), !reveal)}
    <h2>Patri · ${hand(p.player).total}</h2>${cards(p.player)}
    </div>`;
}

function boxes(p) {
  const reveal = p?.phase === 'result';
  return `<div class="boxes">${Array.from({ length:6 }, (_, i) => {
    const graphic = image('caixa-' + (i % 3 + 1));
    const mark = reveal ? factorText(p.boxes[i]) : 'Caixa '+(i+1);
    const inside = graphic + '<span>' + mark + '</span>';
    return p?.phase === 'choice' ? `<button type="button" data-do="box:${i}">${inside}</button>`
      : `<div class="${reveal && i === p.pick ? 'picked' : ''}">${inside}</div>`;
  }).join('')}</div>`;
}

function betForm(kind) {
  const previous = repeatBet?.game === kind ? repeatBet : null;
  const limit = maxBet(state.balance, kind, previous?.choice?.kind ?? 'color');
  return `<form id="bet-form">
    ${kind === 'roulette' ? `<div class="inputs">
      <label>Modalitat<select name="kind" id="roulette-kind">
        <option value="color">Color · ×2</option><option value="group">Quatre números · ×3</option><option value="number">Número exacte · ×12</option>
      </select></label><label>Tria<select name="choice" id="roulette-choice"></select></label></div>` : ''}
    <div class="inputs wager">
      <label>Aposta <input name="bet" type="number" step="1" min="1" max="${limit}" inputmode="numeric" required value="${Math.min(previous?.bet ?? 25, limit)}"></label>
      ${button('max', 'Aposta màxima')}
    </div>
    <p id="wager-cap" class="muted">Màxim en aquesta aposta: ${coins(limit)} monedes.</p>
    <div class="actions">${back()}<button type="submit" class="primary">Aposta</button></div>
    </form>`;
}

function renderGame(p, moving = false) {
  const kind = p?.game ?? game;
  const show = p?.phase === 'result' && !moving;
  const jackpot = show && kind === 'slots' && p.factor === 10;
  const visual = { slots:reels, roulette:wheel, blackjack:blackjackTable, raffle:boxes }[kind](p);
  return `<section class="panel game ${kind} ${jackpot ? 'jackpot' : ''}"><div class="body">
    <h1>${names[kind]}</h1>
    <p class="muted">${p ? 'Aposta de ' + coins(p.bet) + ' monedes' : window.portal24?'El Devorador es planta a partir de 17.':descriptions[kind]}</p>
    ${visual}
    ${!p ? betForm(kind) : ''}
    ${moving ? '<p role="status">La ronda està en joc…</p>' : ''}
    ${p?.phase === 'choice' && kind === 'blackjack' ? '<div class="actions">' + button('hit','Demana carta','primary') + button('stand','Planta’t') + '</div>' : ''}
    ${p?.phase === 'choice' && kind === 'raffle' ? '<p role="status">Tria una de les sis caixes.</p>' : ''}
    ${show ? `<div class="outcome" role="status">
      ${jackpot ? '<div class="jackpot-rays" aria-hidden="true">✦ ✧ ✦</div>' : ''}
      <h2>${jackpot ? 'Tres Jans! Premi especial' : resultTitle(p)}</h2>
      ${kind === 'roulette' ? '<p>Ha sortit el ' + p.number + ' · ' + colorOf(p.number) + '</p>' : ''}
      <p>${factorText(p.factor)} · ${coins(p.payout)} monedes de retorn</p>
      ${window.portal24 || exhausted(state) ? button('close', 'Continua', 'primary')
        : '<div class="actions">' + button('close', 'Torna al menú') + button('repeat', 'Torna a jugar', 'primary') + '</div>'}
    </div>` : ''}
  </div></section>`;
}

function options(kind) {
  const select = $('roulette-choice');
  if (!select) return;
  const choices = kind === 'color' ? [['vermell','Vermell'],['negre','Negre']]
    : kind === 'group' ? [['1','1–4'],['5','5–8'],['9','9–12']]
      : Array.from({length:13},(_,i)=>[i,i]);
  select.replaceChildren(...choices.map(([value, name]) => new Option(name, value)));
}

function updateBetLimit() {
  const input = $('bet-form')?.elements.bet;
  if (!input) return;
  const limit = maxBet(state.balance, game, $('roulette-kind')?.value);
  input.max = limit;
  if (input.valueAsNumber > limit) input.value = limit;
  $('wager-cap').textContent = 'Màxim en aquesta aposta: ' + coins(limit) + ' monedes.';
}

function render() {
  clearTimeout(timer);
  $('intro').hidden = true;
  $('casino').hidden = false;
  const p = state.pending;
  const moving = animating(p);
  // Do not reveal a payout through the counter before the animation finishes.
  $('balance').textContent = coins(state.balance - (moving ? p.payout : 0));
  $('turns').textContent = state.turns;
  $('loan').hidden = Boolean(previewPrize) || screen === 'shop' || !canFund(state);
  if (previewPrize) view.innerHTML = prize(previewPrize, true);
  else if (state.prize) view.innerHTML = prize(state.prize, false);
  else if (p) view.innerHTML = renderGame(p, moving);
  else if (needsHelp(state)) view.innerHTML = help();
  else if (screen === 'shop') view.innerHTML = shop();
  else if (screen === 'game' && !exhausted(state)) view.innerHTML = renderGame();
  else view.innerHTML = hub();
  const roulette = $('roulette-kind');
  const previousChoice = repeatBet?.choice;
  if (roulette) {
    if (previousChoice) roulette.value = previousChoice.kind;
    options(roulette.value);
    if (previousChoice) $('roulette-choice').value = previousChoice.value;
  }
  updateBetLimit();
  if (moving) timer = setTimeout(() => {
    if (!previewPrize) sound(p.factor === 10 ? 'jackpot' : p.payout > p.bet ? 'win' : p.payout < p.bet ? 'loss' : 'click');
    render();
  }, p.revealAt - Date.now() + 10);
}

function confirmation(title, message, action) {
  if ($('confirm').open) return;
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = message;
  confirmAction = action;
  $('confirm').showModal();
  $('confirm-no').focus();
}

function showFund(title) {
  if (writing || !canFund(state) || $('fund').open) return;
  $('fund-title').textContent = title;
  $('fund-amount-form').reset();
  $('fund-code-form').reset();
  $('fund-amount').max = fundLimit(state.balance);
  $('fund-error').textContent = '';
  $('fund-amount-form').hidden = false;
  $('fund-code-form').hidden = true;
  $('fund').showModal();
  $('fund-amount').focus();
}
$('loan').addEventListener('click', () => showFund('Demanar préstec'));

function focusTitle() {
  const title = view.querySelector('h1');
  if (title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

view.addEventListener('click', event => {
  const control = event.target.closest('[data-do]');
  if (!control || control.disabled || writing) return;
  const [action, detail] = control.dataset.do.split(':');
  if (action === 'buy') {
    const product = products.find(p => p.id === detail);
    confirmation('Estàs segura que vols escollir aquest regal?', product.name + ' · ' + coins(product.price) +
      ' monedes. Només pots escollir un regal. Si confirmes, s’acabarà la partida i perdràs les rondes restants.', {type:'purchase',id:detail});
  } else if (action === 'fund') {
    showFund('Donar diners');
  } else if (action === 'reset-prize' && !test && state.prize && !previewPrize) {
    showReset();
  } else if (action === 'repeat' || action === 'close') {
    if(window.portal24&&state.pending?.phase==='result')return window.portal24.end(state.pending.payout>state.pending.bet);
    play({type:'close',repeat:action === 'repeat'});
  } else if (['box','hit','stand'].includes(action)) {
    play({type:action,index:Number(detail)});
  } else if (action === 'max') {
    const input = $('bet-form').elements.bet;
    input.value = input.max;
  } else {
    if (action === 'leave-preview') {
      previewPrize = null;
      $('test-prize').value = '';
    } else {
      screen = action;
      if (action === 'game') {
        game = detail;
        repeatBet = null;
      }
    }
    render();
    focusTitle();
  }
});
view.addEventListener('submit', event => {
  if (event.target.id !== 'bet-form') return;
  event.preventDefault();
  const data = new FormData(event.target);
  play({type:'bet',game,bet:Number(data.get('bet')),choice:{kind:data.get('kind'),value:data.get('choice')}});
});
view.addEventListener('change', event => {
  if (event.target.id !== 'roulette-kind') return;
  options(event.target.value);
  updateBetLimit();
});
$('confirm-no').addEventListener('click', () => $('confirm').close());
$('confirm-yes').addEventListener('click', () => {
  const action = confirmAction;
  $('confirm').close();
  if (action?.type === 'reset') {
    transaction(() => {
      localStorage.removeItem(opened);
      persist(initialState());
      previewPrize = null;
      screen = 'hub';
      $('test-prize').value = '';
      render();
    });
  } else if (action) play(action);
});
for (const button of document.querySelectorAll('[data-fund-cancel]')) {
  button.addEventListener('click', () => $('fund').close());
}
$('fund-amount-form').addEventListener('submit', event => {
  event.preventDefault();
  fundAmount = $('fund-amount').valueAsNumber;
  $('fund-summary').textContent = 'El Víctor dona ' + coins(fundAmount) + ' monedes.';
  $('fund-amount-form').hidden = true;
  $('fund-code-form').hidden = false;
  $('fund-code').focus();
});
async function validVictorCode(code) {
  const data = new TextEncoder().encode('royal-casino-dia12:' + code);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('') === victorDigest;
}

$('fund-code-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (checkingCode) return;
  checkingCode = true;
  const dialog = $('fund');
  const input = $('fund-code');
  const amount = fundAmount;
  try {
    const authorized = await validVictorCode(input.value);
    if (!dialog.open || $('fund-code-form').hidden) return;
    if (authorized) {
      dialog.close();
      await play({type:'fund', amount});
    } else {
      input.value = '';
      $('fund-error').textContent = 'La contrasenya no és correcta.';
      input.focus();
    }
  } catch {
    $('fund-error').textContent = 'No s’ha pogut comprovar la contrasenya. Torna-ho a provar.';
  } finally {
    checkingCode = false;
  }
});
$('fund').addEventListener('close', () => $('fund-code').value = '');
function showReset() {
  $('reset-real-form').reset();
  $('reset-error').textContent = '';
  $('reset-real').showModal();
}
$('reset-cancel').addEventListener('click', () => $('reset-real').close());
$('reset-real').addEventListener('close', () => $('reset-code').value = '');
$('reset-real-form').addEventListener('submit', async event => {
  event.preventDefault();
  const dialog = $('reset-real');
  if (test || (!state?.prize && query.get('reinicia') !== '1') || !dialog.open || checkingCode) return;
  checkingCode = true;
  const input = $('reset-code');
  const error = $('reset-error');
  error.textContent = '';
  try {
    const authorized = await validVictorCode(input.value);
    if (!dialog.open) return;
    if (!authorized) {
      input.value = '';
      error.textContent = 'La contrasenya no és correcta.';
      input.focus();
      return;
    }
    await transaction(() => {
      if (!dialog.open) return;
      try {
        persist(initialState());
        localStorage.removeItem(opened);
      } catch {
        error.textContent = 'No s’ha pogut reiniciar la partida en aquest navegador.';
        return;
      }
      const url = new URL(location.href);
      url.searchParams.delete('reinicia');
      window.history.replaceState(null, '', url);
      dialog.close();
      if ($('casino').hidden) {
        $('start').focus();
      } else {
        screen = 'hub';
        repeatBet = null;
        render();
        focusTitle();
      }
    });
  } catch {
    error.textContent = 'No s’ha pogut comprovar la contrasenya. Torna-ho a provar.';
  } finally {
    checkingCode = false;
  }
});
$('sound').addEventListener('click', () => {
  muted = !muted;
  try { localStorage.setItem(soundKey, muted ? 'off' : 'on'); } catch { /* Optional preference. */ }
  $('sound').setAttribute('aria-pressed', String(!muted));
  sound('click');
});
$('start').addEventListener('click', () => transaction(latest => {
  persist(latest);
  sound('click');
  render();
  window.scrollTo(0, 0);
}));
window.addEventListener('storage', event => {
  if (!allow || $('casino').hidden || event.key !== key || !event.newValue) return;
  state = readState();
  $('confirm').close();
  $('fund').close();
  render();
});

function initialize() {
  if(window.portal24){game='blackjack';screen='game';persist(initialState());render();return;}
  $('round-limit').textContent = roundLimit;
  if (test) $('back').href = 'index.html?test=1';
  if (!allow) {
    $('locked').hidden = false;
    return;
  }
  $('sound').hidden = false;
  try {
    muted = localStorage.getItem(soundKey) === 'off';
    $('sound').setAttribute('aria-pressed', String(!muted));
    state = readState();
    if (state?.prize) localStorage.setItem(opened, '1');
  } catch {
    // The start button remains available to retry storage access.
  }
  $('start').hidden = false;
  if (!test && query.get('reinicia') === '1') showReset();
  if (test) {
    $('test-tools').hidden = false;
    $('test-prize').append(...products.map(p => new Option(p.name, p.id)));
    $('test-prize').addEventListener('change', event => {
      previewPrize = event.target.value || null;
      if (previewPrize || state) {
        state ??= initialState();
        render();
      }
    });
    $('test-reset').addEventListener('click', () => confirmation('Reinicia la prova?', 'Es perdrà el progrés d’aquesta partida de proves.', {type:'reset'}));
    if (products.some(p => p.id === query.get('premi'))) {
      previewPrize = query.get('premi');
      $('test-prize').value = previewPrize;
      state ??= initialState();
      render();
    }
  }
}

initialize();
