import {levels, rules, makeOrder} from './nivells.mjs?v=3';

export const tankCapacity = 2;
export const fields = ['chocolate','mold','filling','topping'];

export function createRun(level) {
  const run = {
    level, time:level === 11 ? 85 : levels[level-1].time, elapsed:0,
    orders:[], next:0, served:0, pieces:0, combo:0, selected:null, piece:null,
    stage:'chocolate', tanks:[tankCapacity,tankCapacity,tankCapacity],
    hulkAt:16, hulkUntil:null, readyAt:null, outcome:null, notice:''
  };
  fillOrders(run);
  return run;
}

function fillOrders(run) {
  const cap = run.level === 11 ? Infinity : levels[run.level-1].sizes.length;
  while (run.orders.length < rules(run.level).slots && run.next < cap) {
    const order = makeOrder(run.level,run.next++);
    order.deadline = order.priority ? run.elapsed+26+order.recipe.length*8 : null;
    run.orders.push(order);
  }
  if (!run.orders.some(o => o.id === run.selected)) run.selected = run.orders[0]?.id ?? null;
}

export function target(run) {
  return run.orders.find(order => order.id === run.selected);
}

function clear(run) {
  run.piece = null;
  run.stage = 'chocolate';
  run.readyAt = null;
  run.hulkUntil = null;
}

export function discard(run, notice='Bombó descartat. Torna a començar aquesta peça.') {
  if (!run.piece) return false;
  clear(run);
  run.combo = 0;
  run.notice = notice;
  return true;
}

export function choose(run, value) {
  if (run.outcome || !fields.includes(run.stage)) return false;
  const mode = rules(run.level);
  const stage = run.stage;
  if (!Number.isInteger(value) || value < 0 || value >= (stage === 'chocolate' ? 3 : stage === 'mold' ? 4 : 5)) return false;
  if (run.level <= 4 && target(run).recipe[0][stage] !== value) {
    run.notice = 'Fixa’t en la imatge emmarcada de la recepta i prova una altra opció.';
    return true;
  }
  if (stage === 'chocolate') {
    if (run.level === 1 && value !== 1 || mode.tanks && run.tanks[value] === 0) return false;
    run.piece = {chocolate:value,mold:null,filling:null,topping:null};
    if (mode.tanks) run.tanks[value]--;
  } else {
    run.piece[stage] = value;
  }
  run.notice = '';
  if (stage === 'chocolate') run.stage = 'mold';
  else if (stage === 'mold' && mode.filling) run.stage = 'filling';
  else if (stage === 'filling' && mode.topping) run.stage = 'topping';
  else if (mode.tanks) {
    run.stage = 'cool';
    run.readyAt = run.elapsed+2.6;
  } else run.stage = mode.belt ? 'belt' : 'pack';
  return true;
}

export function refill(run,value) {
  if (run.outcome || !rules(run.level).tanks || run.stage !== 'chocolate' || !Number.isInteger(value) || run.tanks[value] !== 0) return false;
  run.tanks[value] = tankCapacity;
  run.notice = 'Dipòsit reomplert.';
  return true;
}

export function dispatch(run) {
  if (run.outcome || !['belt','pack'].includes(run.stage)) return false;
  if (run.stage === 'belt') {
    run.stage = 'transit';
    run.readyAt = run.elapsed+.85;
    return true;
  }
  const order = target(run);
  const recipe = order.recipe[order.done];
  if (!fields.every(key => recipe[key] === run.piece[key])) {
    return discard(run,'El bombó no coincideix amb la comanda. El Víctor l’ha retirat.');
  }
  run.pieces++;
  order.done++;
  clear(run);
  if (order.done < order.recipe.length) {
    run.notice = 'Bombó col·locat. Segueix el patró de la capsa.';
    return true;
  }
  run.served++;
  if (run.level <= 4) {
    run.notice = 'Recepta completada! Passa a la següent.';
  } else {
    run.combo++;
    const urgent = order.deadline !== null && run.elapsed < order.deadline;
    const combo = run.combo%3 === 0;
    if (urgent) run.time += 6;
    if (combo) run.time += 4;
    if (run.level === 11) run.time = Math.min(115,run.time+10);
    run.notice = 'Comanda enviada.'+(urgent?' Exprés a temps: +6 s.':'')+(combo?' Combo de 3: +4 s.':'');
  }
  run.orders = run.orders.filter(item => item !== order);
  fillOrders(run);
  if (!run.orders.length) run.outcome = 'won';
  return true;
}

export function catchHulk(run) {
  if (run.hulkUntil === null) return false;
  run.hulkUntil = null;
  run.notice = 'Hulk, a inspeccionar! El bombó és a la safata.';
  return true;
}

export function tick(run, dt) {
  if (run.outcome || run.level <= 4) return false;
  run.elapsed += dt;
  run.time = Math.max(0,run.time-dt);
  if (run.time === 0) { run.outcome = 'lost'; return true; }
  let changed = false;
  if (run.readyAt !== null && run.elapsed >= run.readyAt) {
    run.stage = run.stage === 'cool' ? 'belt' : 'pack';
    run.readyAt = null;
    changed = true;
  }
  if (run.hulkUntil !== null && run.elapsed >= run.hulkUntil) {
    discard(run,'El Hulk s’ha endut la safata. El Víctor l’ha recuperada i el bombó s’ha descartat.');
    changed = true;
  }
  if (rules(run.level).hulk && run.elapsed >= run.hulkAt && run.piece && run.piece.mold !== null) {
    run.hulkUntil = run.elapsed+5.5;
    run.hulkAt = run.elapsed+17;
    changed = true;
  }
  return changed;
}
