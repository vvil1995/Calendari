export const products = [
  { id: 'samarreta', name: 'Samarreta de màniga llarga', price: 400 },
  { id: 'pantalons', name: 'Pantaló de xandall', price: 600 },
  { id: 'xandall', name: 'Part de dalt del xandall', price: 800 },
  { id: 'jersei', name: 'Jersei', price: 1000 },
  { id: 'tallavent', name: 'Tallavent', price: 1300 },
  { id: 'anorac', name: 'Anorac', price: 1700 },
];
export const names = { slots: 'Escurabutxaques', roulette: 'Ruleta', blackjack: 'Blackjack', raffle: 'Tómbola misteriosa' };
export const slots = ['regal', 'campana', 'arbre', 'bola', 'hulk', 'jan'];
export const weights = [30, 22, 17, 14, 10, 7];
export const rafflePrizes = [0, .5, .75, 1, 1.5, 2];
export const rouletteNumbers = [0, 5, 10, 3, 8, 1, 12, 7, 2, 9, 4, 11, 6];
export const suitSymbols = ['♠', '♥', '♣', '♦'];
export const colorOf = n => !n ? 'verd' : n % 2 ? 'vermell' : 'negre';
export const roundLimit = 100;
export const stakeLimit = 175;
export const returnLimit = 800;
export const fundLimit = balance => Number.MAX_SAFE_INTEGER - roundLimit * returnLimit - balance;
const topFactors = { slots: 10, blackjack: 2.5, raffle: 2 };
const rouletteTop = { color: 2, group: 3, number: 12 };

export function maxBet(balance, game, kind) {
  const factor = game === 'roulette' ? rouletteTop[kind] : topFactors[game];
  return Math.min(balance, stakeLimit, Math.floor(returnLimit / factor));
}

// Older saves were created with ten rounds. Keep the rounds already used.
export function extendRounds(state) {
  if ((state.roundLimit ?? 10) < roundLimit) {
    if (!state.prize) state.turns += roundLimit - (state.roundLimit ?? 10);
    state.roundLimit = roundLimit;
  }
  return state;
}

export const exhausted = state => state.balance === 0 || state.turns === 0;
export const needsHelp = state => exhausted(state) && state.balance < products[0].price;
export const canFund = state => !state.prize && !state.pending && (!exhausted(state) || needsHelp(state));

export function initialState() {
  return { balance: 500, turns: roundLimit, roundLimit, pending: null, history: [], prize: null };
}

function shuffle(items, random) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function reel(random) {
  let roll = random() * 100;
  for (const [i, weight] of weights.entries()) {
    roll -= weight;
    if (roll < 0) return slots[i];
  }
  return slots.at(-1);
}

export function slotsFactor(symbols) {
  const unique = new Set(symbols).size;
  if (unique === 1) return symbols[0] === 'jan' ? 10 : 5;
  return unique === 2 ? 1.5 : 0;
}

export function rouletteFactor(number, kind, value) {
  if (kind === 'number') return number === Number(value) ? 12 : 0;
  if (kind === 'color') return colorOf(number) === value ? 2 : 0;
  const first = Number(value);
  return number >= first && number <= first + 3 ? 3 : 0;
}

export function hand(cards) {
  let sum = 0;
  let aces = 0;
  for (const card of cards) {
    const rank = card % 13 + 1;
    sum += rank === 1 ? 11 : Math.min(rank, 10);
    if (rank === 1) aces++;
  }
  while (sum > 21 && aces > 0) {
    sum -= 10;
    aces--;
  }
  return { total: sum, soft: aces > 0, natural: sum === 21 && cards.length === 2 };
}

export function blackjackFactor(player, dealer) {
  const p = hand(player), d = hand(dealer);
  if (p.total > 21) return 0;
  if (p.natural) return d.natural ? 1 : 2.5;
  if (d.natural) return 0;
  if (d.total > 21 || p.total > d.total) return 2;
  return p.total === d.total ? 1 : 0;
}

function settle(state, factor, now, delay = 0) {
  const p = state.pending;
  p.factor = factor;
  p.payout = Math.floor(p.bet * factor);
  p.revealAt = now + delay;
  p.phase = 'result';
  state.balance += p.payout;
  state.history.push({ game: p.game, bet: p.bet, payout: p.payout, factor, coins: state.balance });
}

function rouletteChoice(choice) {
  const { kind, value } = choice ?? {};
  if (kind === 'color') return ['vermell', 'negre'].includes(value);
  if (kind === 'group') return ['1','5','9'].includes(value);
  return kind === 'number' && ['0','1','2','3','4','5','6','7','8','9','10','11','12'].includes(value);
}

// Mutate one snapshot. The caller serializes the whole snapshot before updating the screen.
export function apply(state, action, random = Math.random, now = Date.now()) {
  if (state.prize) return false;
  const p = state.pending;
  if (action.type === 'bet') {
    const { game, bet, choice } = action;
    if (p || exhausted(state) || !Object.hasOwn(names, game) || !Number.isSafeInteger(bet) || bet < 1) return false;
    if (game === 'roulette' && !rouletteChoice(choice)) return false;
    if (bet > maxBet(state.balance, game, choice?.kind)) return false;
    state.balance -= bet;
    state.turns--;
    state.pending = { game, bet, phase: 'choice' };
    const round = state.pending;
    if (game === 'slots') {
      round.symbols = Array.from({ length: 3 }, () => reel(random));
      settle(state, slotsFactor(round.symbols), now, 1150);
    } else if (game === 'roulette') {
      round.choice = choice;
      round.number = Math.floor(random() * 13);
      settle(state, rouletteFactor(round.number, choice.kind, choice.value), now, 1500);
    } else if (game === 'raffle') {
      round.boxes = shuffle(rafflePrizes, random);
    } else {
      round.deck = shuffle(Array.from({ length: 52 }, (_, i) => i), random);
      round.player = [round.deck.pop(), round.deck.pop()];
      round.dealer = [round.deck.pop(), round.deck.pop()];
      if (hand(round.player).natural || hand(round.dealer).natural) {
        settle(state, blackjackFactor(round.player, round.dealer), now);
      }
    }
    return true;
  }
  if (p) {
    if (p.phase === 'result') {
      if (action.type !== 'close' || p.revealAt > now) return false;
      state.pending = null;
      return true;
    }
    if (p.game === 'raffle' && action.type === 'box' && Number.isInteger(action.index) && action.index >= 0 && action.index < 6) {
      p.pick = action.index;
      settle(state, p.boxes[p.pick], now);
      return true;
    }
    if (p.game !== 'blackjack' || !['hit', 'stand'].includes(action.type)) return false;
    if (action.type === 'hit') {
      p.player.push(p.deck.pop());
      if (hand(p.player).total > 21) settle(state, 0, now, 280);
    } else {
      while (hand(p.dealer).total < 17) p.dealer.push(p.deck.pop());
      settle(state, blackjackFactor(p.player, p.dealer), now, 450);
    }
    return true;
  }
  if (action.type === 'fund' && canFund(state)) {
    const { amount } = action;
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > fundLimit(state.balance)) return false;
    state.balance += amount;
    if (state.turns === 0) state.turns = roundLimit;
    return true;
  }
  if (action.type === 'purchase') {
    const product = products.find(item => item.id === action.id);
    if (!product || product.price > state.balance) return false;
    state.balance -= product.price;
    state.prize = product.id;
    state.turns = 0;
    return true;
  }
  return false;
}
