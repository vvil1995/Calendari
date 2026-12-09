const stages = [
  { id: 'banderes', name: 'Banderes', icon: '⚑', alt: 'Bandera del país que cal endevinar' },
  { id: 'capitals', name: 'Capitals', icon: '◆' },
  { id: 'monuments', name: 'Monuments', icon: '◈', alt: 'Fotografia del monument que cal identificar' },
  { id: 'llocs', name: 'On som?', icon: '✦', alt: 'Fotografia de la destinació que cal endevinar' },
];
const levelsPerStage = 5;
const totalQuestions = stages.length * levelsPerStage;
const passScore = 16;
const $ = id => document.getElementById(id);
const testMode = new URLSearchParams(location.search).get('test') === '1';
const rewardKey = testMode ? 'opened-10-test' : 'opened-10';
const deckKey = testMode ? 'dia10-deck-test' : 'dia10-deck';
const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
const available = testMode || date >= '2026-12-09';

let bank = [];
let deck = [];
let previousDeck = readDeck();
let index = 0;
let score = 0;
let answered = false;
let imageReady = false;
let rewardUnlocked = read(rewardKey) === '1';
let returnView = 'intro';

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
    // The session remains playable if browser storage is disabled.
  }
}

function readDeck() {
  try {
    const ids = JSON.parse(read(deckKey));
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
}

function shuffle(items) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function view(id, heading) {
  for (const section of ['intro', 'flight', 'quiz', 'result', 'reward']) {
    $(section).hidden = section !== id;
  }
  window.scrollTo(0, 0);
  if (heading) $(heading).focus({ preventScroll: true });
}

function updateReward() {
  rewardUnlocked ||= read(rewardKey) === '1';
  $('saved-reward').hidden = !rewardUnlocked;
  $('result-reward').hidden = !rewardUnlocked;
}

function optionalImage(id, src, onLoad) {
  const image = $(id);
  image.addEventListener('load', () => {
    image.hidden = false;
    onLoad?.();
  }, { once: true });
  image.src = src;
}

function start() {
  const last = readDeck();
  if (last.size) previousDeck = last;
  deck = stages.flatMap(stage => Array.from({ length: levelsPerStage }, (_, level) => {
    const pool = bank.filter(q => q.category === stage.id && q.level === level);
    const fresh = pool.filter(q => !previousDeck.has(q.id));
    return shuffle(fresh.length ? fresh : pool)[0];
  }));
  const ids = deck.map(q => q.id);
  previousDeck = new Set(ids);
  write(deckKey, JSON.stringify(ids));
  index = score = 0;
  showQuestion();
}

function showFlight() {
  const stageIndex = index / levelsPerStage;
  $('leg').textContent = 'Etapa ' + (stageIndex + 1) + ' de ' + stages.length;
  $('flight-title').textContent = stages[stageIndex].name;
  view('flight', 'flight-title');
}

function updateHud() {
  $('progress').textContent = (index + 1) + '/' + totalQuestions;
  $('progress').setAttribute('aria-label', 'Pregunta ' + (index + 1) + ' de ' + totalQuestions);
  $('score').textContent = 'Encerts: ' + score;
  $('bar').value = index + Number(answered);
}

function showQuestion() {
  const question = deck[index];
  const stage = stages[Math.floor(index / levelsPerStage)];
  answered = false;
  imageReady = !question.image;
  $('quiz').dataset.category = stage.id;
  $('category').textContent = stage.icon + ' ' + stage.name;
  $('question').textContent = question.prompt;
  $('subject').textContent = question.subject ?? '';
  $('subject').hidden = !question.subject;
  $('feedback').textContent = '';
  $('next').hidden = true;
  $('source').hidden = true;
  $('frame').hidden = !question.image;
  $('picture').hidden = true;
  $('picture').alt = stage.alt ?? '';
  $('image-error').hidden = true;
  $('retry-image').hidden = true;
  $('options').replaceChildren();

  for (const [i, option] of shuffle([question.answer, ...question.wrong]).entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.letter = String.fromCharCode(65 + i);
    button.textContent = option;
    button.setAttribute('aria-label', option);
    button.disabled = !imageReady;
    button.addEventListener('click', () => answer(option, button));
    $('options').append(button);
  }

  if (question.image) loadPicture(question);
  updateHud();
  view('quiz', 'question');
  const nextImage = deck[index + 1]?.image;
  if (nextImage) new Image().src = 'dia10/' + nextImage;
}

function loadPicture(question) {
  $('image-error').hidden = true;
  $('retry-image').hidden = true;
  const picture = $('picture');
  picture.onload = () => {
    picture.hidden = false;
    imageReady = true;
    for (const button of $('options').children) button.disabled = answered;
  };
  picture.onerror = () => {
    $('image-error').hidden = false;
    $('retry-image').hidden = false;
  };
  picture.src = 'dia10/' + question.image;
}

function answer(option, selected) {
  if (answered || !imageReady) return;
  answered = true;
  const question = deck[index];
  const correct = option === question.answer;
  if (correct) score++;
  for (const button of $('options').children) {
    button.disabled = true;
    if (button.textContent === question.answer) button.classList.add('correct');
  }
  if (!correct) selected.classList.add('incorrect');
  $('feedback').textContent = (correct ? 'Encert! ' : 'La resposta correcta és ') + question.answer + '.';
  $('source').href = question.file ?? question.source;
  const credit = [question.author || question.credit, question.license].filter(Boolean).join(' · ');
  $('source').textContent = credit || 'Font';
  $('source').hidden = false;
  $('next').textContent = index === totalQuestions - 1 ? 'Veure el resultat'
    : (index + 1) % levelsPerStage === 0 ? 'Vola a la següent etapa' : 'Següent';
  $('next').hidden = false;
  updateHud();
  if (index === totalQuestions - 1 && score >= passScore) {
    rewardUnlocked = true;
    write(rewardKey, '1');
  }
}

function finish() {
  const won = score >= passScore;
  $('result-title').textContent = won ? 'Repte superat!' : 'Tornem a enlairar-nos?';
  $('total').textContent = score + '/' + totalQuestions + ' encerts';
  $('result-text').textContent = won
    ? 'Patri, ja tens la teva targeta d’embarcament!'
    : 'Amb 16 encerts desbloquejaràs el premi. La pròxima partida tindrà preguntes noves.';
  updateReward();
  view('result', 'result-title');
}

function showReward(from) {
  if (!rewardUnlocked) return;
  returnView = from;
  view('reward', 'reward-title');
}

async function initialize() {
  if (testMode) $('back').href = 'index.html?test=1';
  if (!available) {
    $('load').textContent = 'Aquest viatge s’enlaira el 10 de desembre.';
    return;
  }

  optionalImage('cover', 'portada10.webp');
  const playImage = $('play').querySelector('img');
  playImage.addEventListener('load', () => {
    playImage.hidden = false;
    $('play').querySelector('span').hidden = true;
  }, { once: true });
  playImage.src = 'jugar10.webp';
  optionalImage('reward-image', 'premi10.webp');
  updateReward();
  if (testMode && new URLSearchParams(location.search).get('premi') === '1') {
    rewardUnlocked = true;
    updateReward();
    showReward('intro');
  }

  try {
    const response = await fetch('dia10/preguntes.json');
    if (!response.ok) throw new Error('Banc de preguntes no disponible');
    bank = await response.json();
    $('play').disabled = false;
    $('load').hidden = true;
  } catch {
    $('load').textContent = 'No s’han pogut carregar les preguntes. Recarrega la pàgina per tornar-ho a provar.';
  }
}

$('play').addEventListener('click', start);
$('retry').addEventListener('click', start);
$('board').addEventListener('click', showQuestion);
$('retry-image').addEventListener('click', () => loadPicture(deck[index]));
$('next').addEventListener('click', () => {
  if (!answered) return;
  index++;
  if (index === totalQuestions) finish();
  else if (index % levelsPerStage === 0) showFlight();
  else showQuestion();
});
$('saved-reward').addEventListener('click', () => showReward('intro'));
$('result-reward').addEventListener('click', () => showReward('result'));
$('reward-back').addEventListener('click', () => view(returnView, returnView === 'intro' ? 'saved-reward' : 'result-title'));
window.addEventListener('storage', updateReward);
initialize();
