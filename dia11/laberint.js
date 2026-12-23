export const directions = {
  up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0],
};
const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
const settings = [
  { rooms: 5, seed: 1458, braid: 17, speed: 3.1, error: .32, look: 0 },
  { rooms: 6, seed: 5093, braid: 17, speed: 3.6, error: .16, look: 1 },
  { rooms: 7, seed: 1837, braid: 19, speed: 4.1, error: .04, look: 3 },
];
export const levelCount = 100;
export const rewardLevel = 3;

function levelSettings(level) {
  if (level===0 && globalThis.portal24) return {...settings[0],seed:241224,braid:21};
  if (level < settings.length) return settings[level];
  const rooms = level < 25 ? 7 : level < 70 ? 8 : 9;
  return {
    rooms,
    seed: 1837 + Math.imul(level, 0x9e3779b1),
    braid: rooms * 2 + 5,
    speed: 4.1 + (level - 2) * 1.15 / 97,
    error: Math.max(0, .04 - (level - 2) * .0004),
    look: 3 + Math.floor(level / 34),
    double: level >= 50,
  };
}

export const specials = ['J', 'A', 'N', '♥'];
export const protectionTime = 8;

function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function distances(maze, from) {
  const values = new Map([[from, 0]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    for (const tile of Object.values(maze.links.get(queue[i]))) {
      if (values.has(tile)) continue;
      values.set(tile, values.get(queue[i]) + 1);
      queue.push(tile);
    }
  }
  return values;
}

export function createMaze(level) {
  const config = levelSettings(level);
  const random = generator(config.seed);
  const size = config.rooms * 2 + 1;
  const start = size + 1;
  const open = new Set([start]);
  const stack = [start];
  const offset = (tile, x, y) => tile + x + y * size;
  const wallCandidates = new Set();
  while (stack.length) {
    const current = stack.at(-1);
    const x = current % size;
    const y = Math.floor(current / size);
    const neighbors = [];
    for (const [dx, dy] of Object.values(directions)) {
      if (x + dx * 2 < 1 || x + dx * 2 >= size - 1 || y + dy * 2 < 1 || y + dy * 2 >= size - 1) continue;
      const next = offset(current, dx * 2, dy * 2);
      const between = offset(current, dx, dy);
      wallCandidates.add(between);
      if (!open.has(next)) neighbors.push([next, between]);
    }
    if (!neighbors.length) stack.pop();
    else {
      const [next, between] = pick(neighbors, random);
      open.add(between).add(next);
      stack.push(next);
    }
  }

  const links = new Map();
  function rebuildLinks() {
    for (const tile of open) {
      links.set(tile, Object.fromEntries(
        Object.entries(directions)
          .map(([dir, [x, y]]) => [dir, offset(tile, x, y)])
          .filter(([, next]) => open.has(next))
      ));
    }
  }
  rebuildLinks();

  // Open escape loops first where a corridor would otherwise end in a dead end.
  for (let i = 0; i < config.braid; i++) {
    const closed = [...wallCandidates].filter(tile => !open.has(tile));
    if (!closed.length) break;
    const escape = closed.filter(tile => [1, -1, size, -size].some(delta =>
      links.has(tile + delta) && Object.keys(links.get(tile + delta)).length === 1
    ));
    open.add(pick(escape.length ? escape : closed, random));
    rebuildLinks();
  }

  const maze = { size, start, open, links, config };
  const away = distances(maze, start);
  maze.grinchStart = [...open].sort((a, b) => away.get(b) - away.get(a))[0];

  maze.enemyStarts = [maze.grinchStart];
  if (config.double) {
    const separation = distances(maze, maze.grinchStart);
    const second = [...open].filter(tile => away.get(tile) >= 12 && separation.get(tile) >= 8)
      .sort((a, b) => away.get(b) + separation.get(b) - away.get(a) - separation.get(a))[0];
    maze.enemyStarts.push(second);
  }

  const right = size - 2;
  const targets = [[right, 2], [2, right], [right, right], [Math.floor(size / 2), Math.floor(size / 2)]];
  maze.prizes = new Map();
  const candidates = [...open].filter(tile => !maze.enemyStarts.includes(tile) && away.get(tile) >= 5);
  for (const [i, [x, y]] of targets.entries()) {
    const ranking = tile => Math.abs(tile % size - x) + Math.abs(Math.floor(tile / size) - y);
    const closest = candidates.filter(tile => !maze.prizes.has(tile)).sort((a, b) => ranking(a) - ranking(b))[0];
    maze.prizes.set(closest, specials[i]);
  }
  return maze;
}

function actor(tile) {
  return { tile, next: null, fraction: 0, dir: 'down', steps: 0 };
}

export function position(maze, unit) {
  const x = unit.tile % maze.size + .5;
  const y = Math.floor(unit.tile / maze.size) + .5;
  if (unit.next === null) return { x, y };
  const [dx, dy] = directions[unit.dir];
  return { x: x + dx * unit.fraction, y: y + dy * unit.fraction };
}

export class Round {
  constructor(level, lives = 3, random = Math.random) {
    this.maze = createMaze(level);
    this.balls = new Set(this.maze.open);
    this.balls.delete(this.maze.start);
    this.total = this.balls.size;
    this.lives = lives;
    this.random = random;
    this.collected = new Set();
    this.resetActors();
  }

  resetActors() {
    this.patri = actor(this.maze.start);
    this.enemies = this.maze.enemyStarts.map(actor);
    this.requested = null;
    this.protection = 0;
    this.grace = 1.6;
  }

  steer(dir) {
    if (!Object.hasOwn(directions, dir)) return;
    this.requested = dir;
    const unit = this.patri;
    if (unit.next !== null && dir === opposite[unit.dir]) {
      [unit.tile, unit.next] = [unit.next, unit.tile];
      unit.fraction = 1 - unit.fraction;
      unit.dir = dir;
    }
  }

  move(unit, amount, choose, arrived = () => {}) {
    while (amount > 0) {
      if (unit.next === null) {
        const dir = choose();
        const next = this.maze.links.get(unit.tile)[dir];
        if (next === undefined) return;
        unit.next = next;
        unit.dir = dir;
      }
      const increment = Math.min(amount, 1 - unit.fraction);
      unit.fraction += increment;
      unit.steps += increment;
      amount -= increment;
      if (unit.fraction < 1) return;
      unit.tile = unit.next;
      unit.next = null;
      unit.fraction = 0;
      arrived(unit.tile);
    }
  }

  enemyDirection(grinch, look) {
    const { maze, patri, protection } = this;
    const turns = maze.links.get(grinch.tile);
    const playerTile = patri.next ?? patri.tile;
    let target = playerTile;
    if (!protection) {
      for (let i = 0; i < look; i++) {
        const ahead = maze.links.get(target)[patri.dir];
        if (ahead === undefined) break;
        target = ahead;
      }
      if (target === grinch.tile) target = playerTile;
    }
    const distance = distances(maze, target);
    let options = Object.keys(turns);
    if (!protection && this.random() < maze.config.error) {
      const forward = options.filter(dir => dir !== opposite[grinch.dir]);
      return pick(forward.length ? forward : options, this.random);
    }
    const sign = protection ? -1 : 1;
    options.sort((a, b) => (distance.get(turns[a]) - distance.get(turns[b])) * sign);
    return options[0];
  }

  tick(dt) {
    const events = [];
    this.protection = Math.max(0, this.protection - dt);
    this.grace = Math.max(0, this.grace - dt);
    this.move(this.patri, dt * 5.75, () => {
      const turns = this.maze.links.get(this.patri.tile);
      if (this.requested && turns[this.requested] !== undefined) return this.requested;
      return this.requested && this.patri.steps ? this.patri.dir : null;
    }, tile => {
      if (!this.balls.delete(tile)) return;
      const letter = this.maze.prizes.get(tile);
      if (letter) {
        this.collected.add(letter);
        this.protection = protectionTime;
        events.push('hulk');
      } else events.push('ball');
    });

    if (this.balls.size === 0) return [...events, 'level'];
    const speed = this.maze.config.speed * (this.protection ? .83 : 1);
    if (!this.grace) {
      for (const [i, enemy] of this.enemies.entries()) {
        this.move(enemy, dt * speed * (i ? .89 : 1), () =>
          this.enemyDirection(enemy, i ? 0 : this.maze.config.look)
        );
      }
    }
    if (!this.protection && !this.grace) {
      const player = position(this.maze, this.patri);
      if (this.enemies.some(unit => {
        const enemy = position(this.maze, unit);
        return Math.hypot(player.x - enemy.x, player.y - enemy.y) < .57;
      })) {
        this.lives--;
        events.push(this.lives ? 'caught' : 'lost');
      }
    }
    return events;
  }
}
