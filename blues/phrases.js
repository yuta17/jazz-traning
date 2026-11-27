const scores = document.querySelector('#scores');
const player = document.querySelector('#player');
const jump = document.querySelector('#jump');
const repeat = document.querySelector('#repeat');
const error = document.querySelector('#error');
const books = {
  minor: { directory: 'minor', name: 'Minor', count: 26, firstPage: 27, lines: [9, 9, 8], scale: 'ド・ミ♭・ファ・ファ♯・ソ・シ♭' },
  major: { directory: 'phrases', name: 'Major', count: 32, firstPage: 23, lines: [10, 10, 8, 4], scale: 'ド・レ・ミ♭・ミ・ソ・ラ' },
};
const degreeToggle = document.querySelector('#show-degrees');
function degreeRow(notes) {
  const ns = 'http://www.w3.org/2000/svg';
  const row = document.createElementNS(ns, 'svg');
  row.setAttribute('class', 'degree-row');
  row.setAttribute('viewBox', '0 0 520 17');
  row.setAttribute('role','img');
  row.setAttribute('aria-label','度数 ' + notes.map(note => note[1]).join(' '));
  for (const [percent, degree, grace] of notes) {
    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', String(percent * 5.2));
    text.setAttribute('y', grace ? '9' : '11');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', grace ? '7' : '10');
    text.textContent = degree;
    row.append(text);
  }
  return row;
}
let active = null;
let book = books.minor;

function updateButton() {
  if (!active) return;
  const playing = !player.paused && !player.ended;
  const text = playing ? '一時停止' : '再生';
  active.textContent = (playing ? 'Ⅱ ' : '▶ ') + text;
  active.setAttribute('aria-label', 'フレーズ ' + active.dataset.number + ' を' + text);
  active.setAttribute('aria-pressed', String(playing));
}

async function toggle(button) {
  error.hidden = true;
  if (button === active && !player.paused) {
    player.pause();
    updateButton();
    return;
  }
  if (button !== active) {
    player.pause();
    updateButton();
    active = button;
    player.src = './' + book.directory + '/' + button.dataset.number + '.mp3?v=melody2';
  }
  if (player.ended) player.currentTime = 0;
  try {
    await player.play();
  } catch (cause) {
    if (cause.name === 'AbortError' || active !== button) return;
    error.textContent = '音源を再生できませんでした。もう一度再生してください。';
    error.hidden = false;
  }
  updateButton();
}

function renderBook(mode) {
  player.pause();
  active = null;
  player.removeAttribute('src');
  player.load();
  book = books[mode];
  error.hidden = true;
  scores.replaceChildren();
  jump.replaceChildren();
  document.querySelectorAll('[data-mode]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });
  document.querySelector('#summary').textContent = `全${book.count}フレーズ · Swing · ♩ = 96 · メロディー2回`;
  document.querySelector('.scale').textContent = book.scale;
  document.querySelector('#book-pdf').href = `./${book.directory}/C-${book.name}-Blues-${book.count}-Phrases.pdf`;
  document.querySelector('footer').textContent = `Dan Greenblatt『The Blues Scales』pp. ${book.firstPage}–${book.firstPage + book.lines.length - 1} より、Cに移調。`;
  let i = 0;
  book.lines.forEach((count, pageIndex) => {
    for (let line = 1; line <= count; line++) {
      i++;
      const number = String(i).padStart(2, '0');
      const section = document.createElement('section');
      section.className = 'phrase';
      section.id = 'phrase-' + number;
      section.innerHTML = `
        <div class="phrase-bar">
          <h2>フレーズ ${number}</h2>
          <span class="phrase-source">p.${book.firstPage + pageIndex} · ${line}段目</span>
          <button type="button" class="phrase-play" data-number="${number}" aria-label="フレーズ ${number} を再生" aria-pressed="false">▶ 再生</button>
        </div>
        <img src="./${book.directory}/${number}.png" alt="フレーズ ${number} の五線譜（キーC）" width="1560" height="217">`;
      section.append(degreeRow(phraseDegrees[mode][i - 1]));
      const button = section.querySelector('button');
      button.addEventListener('click', () => toggle(button));
      scores.append(section);
      jump.add(new Option(number, section.id));
    }
  });
}
document.querySelectorAll('[data-mode]').forEach(button => {
  button.addEventListener('click', () => {
    if (book !== books[button.dataset.mode]) renderBook(button.dataset.mode);
  });
});
function showDegrees() {
  scores.classList.toggle('hide-degrees', !degreeToggle.checked);
}
degreeToggle.addEventListener('change', showDegrees);
showDegrees();
renderBook('minor');
jump.addEventListener('change', () => {
  const section = document.getElementById(jump.value);
  section.scrollIntoView();
  section.querySelector('button').focus({preventScroll: true});
});
repeat.addEventListener('change', () => { player.loop = repeat.checked; });
for (const event of ['play', 'pause', 'ended']) player.addEventListener(event, updateButton);
