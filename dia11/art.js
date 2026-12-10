import { directions, position, specials } from './laberint.js';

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

const directionImages = {};
export function loadPatri() {
  return Promise.all(Object.keys(directions).map(dir => new Promise(resolve => {
    const image = new Image();
    image.onload = () => { directionImages[dir] = image; resolve(); };
    image.onerror = resolve;
    image.src = 'dia11/patri-' + dir + '.webp';
  })));
}

function patri(c, x, y, dir, stride, scale = 1) {
  const img = directionImages[dir] ?? directionImages.down;
  if (!img) return;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  ellipse(c, 0, .39, .25, .075, '#0f171656');
  const sway = Math.sin(stride * 10);
  c.translate(sway * .028, -Math.abs(sway) * .06);
  c.rotate(sway * .075);
  const height = 1.09;
  const width = height * img.width / img.height;
  c.drawImage(img, -width / 2, .47 - height, width, height);
  c.restore();
}

function grinch(c, x, y, dir, scared, stride, scale = 1) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  ellipse(c, 0, .38, .32, .09, '#151c155e');
  if (dir === 'left') c.scale(-1, 1);
  const side = dir === 'left' || dir === 'right';
  const face = side ? .13 : 0;
  const bounce = Math.sin(stride * 9) * .037;
  c.translate(0, bounce);
  ellipse(c, -.17, .32 + bounce, .12, .13, '#365722');
  ellipse(c, .16, .32 - bounce, .12, .13, '#365722');
  ellipse(c, 0, .17, .28, .24, '#8e292b');
  rounded(c, -.27, .16, .54, .073, .03, '#f6dfbd');
  ellipse(c, 0, -.075, .32, .29, scared ? '#a7c463' : '#81a946');
  polygon(c, [[-.21,-.19],[-.37,-.29],[-.29,-.06]], '#83a949', '#426432');
  polygon(c, [[.24,-.19],[.38,-.31],[.29,-.05]], '#83a949', '#426432');
  polygon(c, [[-.32,-.24],[-.23,-.52],[.04,-.56],[.31,-.34],[.24,-.23]], '#b63737', '#70292b');
  rounded(c, -.33, -.29, .63, .098, .04, '#fff0d3');
  ellipse(c, .05, -.55, .094, .087, '#fff0d3');
  if (dir !== 'up') {
    for (const i of (side ? [face] : [-.105,.105])) {
      ellipse(c, i, -.093, scared ? .082 : .071, scared ? .09 : .055, '#fff4aa');
      ellipse(c, i + (side ? .023 : .012), -.088, .026, .035, '#442a26');
      if (!scared) polygon(c, [[i-.09,-.18],[i+.075,-.145],[i+.065,-.123]], '#34542d');
    }
    ellipse(c, face, -.008, .076, .042, '#567c33');
    c.strokeStyle = '#3e4627';
    c.lineWidth = .027;
    c.beginPath();
    if (scared) c.ellipse(face, .087, .054, .068, 0, 0, Math.PI * 2);
    else {
      c.moveTo(face - .11, .069);
      c.quadraticCurveTo(face + .04, .18, face + .14, .053);
    }
    c.stroke();
  }
  c.restore();
}

function dog(c, x, y, dir, stride, scale = 1) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (dir === 'left') c.scale(-1, 1);
  const side = dir === 'left' || dir === 'right';
  const back = dir === 'up';
  const bounce = Math.sin(stride * 12) * .066;
  ellipse(c, 0, .27, .29, .052, '#0c141464');
  ellipse(c, 0, .075, side ? .27 : .19, .16, '#29282b');
  const hx = side ? .18 : 0;
  c.strokeStyle = '#2c292b';
  c.lineWidth = .085;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(side ? -.2 : 0, .035);
  c.quadraticCurveTo(side ? -.34 : .09, -.07, side ? -.32 : .2, -.15);
  c.stroke();
  for (const [i, foot] of [-.16,.145].entries()) {
    rounded(c, foot, .11 + bounce * (i ? 1 : -1), .083, .17, .04, '#a35f3f');
  }
  for (const ear of [-1,1]) {
    const ex = hx + ear * .095;
    polygon(c, [[ex-.075,-.11],[ex+ear*.088,-.43],[ex+.079,-.12]], '#29282b', '#15171a');
    polygon(c, [[ex-.035,-.14],[ex+ear*.063,-.33],[ex+.039,-.14]], '#a76056');
  }
  ellipse(c, hx, -.09, .167, .146, '#2b292a');
  rounded(c, hx-.115, .022, .23, .046, .016, '#ab3736');
  if (!back) {
    ellipse(c, hx + (side ? .075 : 0), -.005, .113, .067, '#ad6842');
    ellipse(c, hx + (side ? .148 : 0), -.025, .049, .035, '#1a1b1d');
    for (const eye of side ? [.022] : [-.064,.064]) {
      ellipse(c, hx+eye, -.127, .043, .025, '#b8764f');
      ellipse(c, hx+eye, -.089, .024, .023, '#f9e1b5');
    }
  }
  c.restore();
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
  const [floor, wall, edge] = wallPalettes[level];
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
  const g = position(maze, round.grinch);
  grinch(c, g.x, g.y, round.grinch.dir, protection > 0, round.grinch.steps);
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
    grinch(c,0,0,'down',true,0,1.55);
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
