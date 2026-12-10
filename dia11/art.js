import { directions, position, specials } from './laberint.js?v=6';

function ellipse(c, x, y, rx, ry, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}
function polygon(c, points, fill, stroke = null) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (const point of points.slice(1)) c.lineTo(...point);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineJoin = 'round';
    c.lineWidth = .045;
    c.stroke();
  }
}
function rounded(c, x, y, w, h, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

const sprites = {};
export function loadSprites() {
  const names = ['patri', 'hulk', 'grinch'].flatMap(character =>
    Object.keys(directions).map(dir => character + '-' + dir)
  );
  names.push('grinch-espantat');
  return Promise.all(names.map(name => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => { sprites[name] = image; resolve(); };
    image.onerror = () => reject(new Error(name));
    image.src = 'dia11/' + name + '.webp' + (name.startsWith('grinch-') ? '?v=4' : '');
  })));
}

function character(c, name, x, y, stride, scale, size, widthLimit, baseline) {
  const img = sprites[name];
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  ellipse(c, 0, baseline - .035, widthLimit * .28, .072, '#0f171656');
  const sway = Math.sin(stride * 11);
  const height = Math.min(size, widthLimit * img.height / img.width);
  const width = height * img.width / img.height;
  c.translate(sway * .023, -Math.abs(sway) * .065);
  c.rotate(sway * .055);
  c.drawImage(img, -width / 2, baseline - height, width, height);
  c.restore();
}

function patri(c, x, y, dir, stride, scale = 1) {
  character(c, 'patri-' + dir, x, y, stride, scale, 1.09, .88, .47);
}

function grinch(c, x, y, dir, scared, stride, scale = 1) {
  character(c, scared ? 'grinch-espantat' : 'grinch-' + dir, x, y, stride, scale, 1.26, 1.08, .52);
}

function dog(c, x, y, dir, stride, scale = 1) {
  character(c, 'hulk-' + dir, x, y, stride, scale, .88, 1.02, .38);
}

export function bauble(c, x, y, r, white, letter = '') {
  c.save();
  c.translate(x, y);
  if (letter) {
    const light = c.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.64);
    light.addColorStop(0, '#ffdc8980');
    light.addColorStop(1, '#ffdc8900');
    ellipse(c, 0, 0, r * 1.65, r * 1.65, light);
  }
  c.strokeStyle = '#f9d482';
  c.lineWidth = r * .12;
  c.beginPath();
  c.arc(0, -r * 1.13, r * .18, 0, Math.PI * 2);
  c.stroke();
  rounded(c, -r*.28, -r*1.05, r*.56, r*.31, r*.08, '#eab95a');
  const color = c.createLinearGradient(-r, -r, r, r);
  color.addColorStop(0, white ? '#fffcef' : '#fb8174');
  color.addColorStop(.58, white ? '#faf1df' : '#aa283a');
  color.addColorStop(1, white ? '#c1ab84' : '#6c172d');
  ellipse(c, 0, 0, r, r, color);
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.clip();
  const band = letter ? .61 : .08;
  for (const row of letter ? [-band,band] : [band]) {
    for (let i = -3; i <= 3; i++) {
      const px = i * r * .29;
      polygon(c, [[px-r*.115,r*(row+.13)],[px+r*.115,r*(row+.13)],[px,r*(row-.15)]], white ? '#af752b' : '#f6d172');
    }
  }
  c.restore();
  if (letter) {
    c.fillStyle = white ? '#7a252f' : '#fff1be';
    c.font = 'bold ' + r * 1.05 + 'px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(letter, 0, .08 * r);
  }
  c.restore();
}

const wallPalettes = [
  ['#182d31','#35575a','#567774'],
  ['#35282b','#62423e','#8d6654'],
  ['#212d42','#414f6a','#677797'],
];
let cachedMaze;
let mazeBackground;
function background(maze, level) {
  if (cachedMaze === maze) return mazeBackground;
  cachedMaze = maze;
  mazeBackground = document.createElement('canvas');
  mazeBackground.width = mazeBackground.height = maze.size * 48;
  const c = mazeBackground.getContext('2d');
  c.scale(48, 48);
  const [floor, wall, edge] = wallPalettes[level % wallPalettes.length];
  c.fillStyle = floor;
  c.fillRect(0, 0, maze.size, maze.size);
  for (let tile = 0; tile < maze.size ** 2; tile++) {
    const x = tile % maze.size, y = Math.floor(tile / maze.size);
    if (!maze.open.has(tile)) {
      rounded(c, x+.018, y+.018, .964, .964, .17, wall);
      rounded(c, x+.1, y+.11, .8, .085, .04, edge);
      if ((x + 2*y) % 4 === 0) ellipse(c, x+.69, y+.7, .049,.049, '#ebbd70ac');
    } else {
      ellipse(c, x+.24, y+.74, .034, .034, '#eae2ca22');
    }
  }
  return mazeBackground;
}

const ballSprites = new Map();
function boardBall(c, x, y, radius, white, letter) {
  const key = String(white) + (letter ?? '');
  if (!ballSprites.has(key)) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 96;
    const context = sprite.getContext('2d');
    bauble(context,48,48,28,white,letter);
    ballSprites.set(key,sprite);
  }
  const span = radius * 96 / 28;
  c.drawImage(ballSprites.get(key), x-span/2, y-span/2, span, span);
}

export function drawMaze(c, side, round, level, time) {
  const { maze, balls, protection } = round;
  c.setTransform(side / maze.size, 0, 0, side / maze.size, 0, 0);
  c.drawImage(background(maze, level), 0, 0, maze.size, maze.size);
  for (const tile of balls) {
    const letter = maze.prizes.get(tile);
    boardBall(c, tile % maze.size + .5, Math.floor(tile / maze.size) + .55,
      letter ? .28 + Math.sin(time * 4 + tile) * .02 : .16, (tile + Math.floor(tile / maze.size)) % 3 === 0, letter);
  }
  const p = position(maze, round.patri);
  for (const enemy of round.enemies) {
    const g = position(maze, enemy);
    c.save();
    c.strokeStyle = protection ? '#c1e7f2' : '#f6bc72';
    c.lineWidth = .037;
    c.beginPath();
    c.ellipse(g.x, g.y + .43, .42, .14, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    grinch(c, g.x, g.y, enemy.dir, protection > 0, enemy.steps);
  }
  if (protection > 0) {
    const halo = c.createRadialGradient(p.x, p.y, .18, p.x, p.y, .85);
    halo.addColorStop(0, '#ffeb9950');
    halo.addColorStop(1, '#ffcf4f00');
    ellipse(c, p.x, p.y, .85, .85, halo);
    c.strokeStyle = '#ffe5a7';
    c.lineWidth = .035;
    c.setLineDash([.1,.07]);
    c.beginPath();
    c.arc(p.x, p.y, .61 + Math.sin(time * 8) * .037, time, time + Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    const [dx,dy] = directions[round.patri.dir];
    dog(c, p.x - dx*.39 + dy*.35, p.y - dy*.39 - dx*.35, round.patri.dir, round.patri.steps, .81);
  }
  patri(c, p.x, p.y, round.patri.dir, round.patri.steps);
}

const ornaments = [
  [5.5,2.1], [4.5,3], [6.45,3.05], [5.3,3.8], [3.7,4.35], [7,4.32],
  [4.72,4.72], [6.2,4.8], [3,5.55], [7.85,5.58], [5.6,5.55], [4,6.1],
  [7.1,6.15], [2.78,6.9], [8.36,6.9], [5.45,6.65], [3.75,7.36],
  [7.32,7.3], [4.65,7.68], [6.28,7.7], [2.4,8.05], [8.6,8.05], [3.35,8.3], [7.7,8.35],
];
function star(c, x, y, r) {
  const vertices = Array.from({length:10}, (_,i) => {
    const a = i * Math.PI / 5 - Math.PI / 2;
    const d = i % 2 ? r * .44 : r;
    return [x+Math.cos(a)*d,y+Math.sin(a)*d];
  });
  polygon(c, vertices, '#ffd580', '#b77b35');
}

export function drawTree(c, width, height, stage, time, final) {
  c.setTransform(width / 11, 0, 0, height / 10, 0, 0);
  const sky = c.createLinearGradient(0, 0, 0, 10);
  sky.addColorStop(0, '#193832');
  sky.addColorStop(1, '#356559');
  c.fillStyle = sky;
  c.fillRect(0, 0, 11, 10);
  for (let i = 0; i < 36; i++) {
    const r = i%5 === 0 ? .045 : .022;
    ellipse(c, (i*3.79)%11, ((i*1.73)+time*.14)%9, r, r, '#fff2ce72');
  }
  ellipse(c, 5.5, 9.6, 6, 1, '#f4e3c9');
  rounded(c, 5.05, 7.9, .92, 1.5, .15, '#7b4840');
  for (const [i, [top,width]] of [[4.39,4.1],[2.65,3.32],[.78,2.64]].entries()) {
    const bottom = top + 4.1;
    polygon(c, [[5.5,top],[5.5-width,bottom],[3.56,bottom+.13],[5.5,bottom-.18],[7.54,bottom+.12],[5.5+width,bottom]], ['#245846','#347354','#438465'][i], '#1d463b');
  }
  star(c, 5.5, .94, .64);
  for (const [i,[x,y]] of ornaments.entries()) {
    if (i >= stage * 8) break;
    const added = i - (stage-1)*8;
    const landing = final || added < 0 ? 1 : Math.min(1, Math.max(0, (time - added*.08)*3.1));
    if (landing > 0) bauble(c,x,y-(1-landing)*4,.19+(i%3)*.035,i%2===0);
  }
  if (stage === 3 && (final || time > .82)) {
    for (const [i, symbol] of specials.entries()) bauble(c, 3.9 + i * 1.07, 6.85, .42, i%2===0, symbol);
  }
  if (final) {
    patri(c, 1.8, 8.8 - Math.abs(Math.sin(time*5))*.12, 'down', time, 2.45);
    dog(c, 3.42, 9.28 - Math.abs(Math.sin(time*5+.6))*.13, 'right', time, 1.85);
    c.save();
    c.translate(9.43,9.1);
    c.rotate(.37);
    grinch(c,0,0,'down',true,0,1.7);
    c.restore();
    for (let i = 0; i < 32; i++) {
      c.save();
      c.translate(i*2.7%11,(i*1.61+time*(.8+i%4*.28))%9);
      c.rotate(i+time);
      c.fillStyle = ['#e8c67d','#ffeded','#ae3843'][i%3];
      c.fillRect(0,0,.13,.06);
      c.restore();
    }
  }
}
