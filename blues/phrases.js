const scores = document.querySelector('#scores');
const player = document.querySelector('#player');
const jump = document.querySelector('#jump');
const repeat = document.querySelector('#repeat');
const error = document.querySelector('#error');
let active = null;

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
    player.src = './phrases/' + button.dataset.number + '.mp3';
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

for (let i = 1; i <= 32; i++) {
  const number = String(i).padStart(2, '0');
  const source = i <= 10 ? [23, i] : i <= 20 ? [24, i - 10] : i <= 28 ? [25, i - 20] : [26, i - 28];
  const section = document.createElement('section');
  section.className = 'phrase';
  section.id = 'phrase-' + number;
  section.innerHTML = `
    <div class="phrase-bar">
      <h2>フレーズ ${number}</h2>
      <span class="phrase-source">p.${source[0]} · ${source[1]}段目</span>
      <button type="button" class="phrase-play" data-number="${number}" aria-label="フレーズ ${number} を再生" aria-pressed="false">▶ 再生</button>
    </div>
    <img src="./phrases/${number}.png" alt="フレーズ ${number} の五線譜（キーC）" width="1560" height="217">`;
  const button = section.querySelector('button');
  button.addEventListener('click', () => toggle(button));
  scores.append(section);
  jump.add(new Option(number, section.id));
}
jump.addEventListener('change', () => {
  const section = document.getElementById(jump.value);
  section.scrollIntoView();
  section.querySelector('button').focus({preventScroll: true});
});
repeat.addEventListener('change', () => { player.loop = repeat.checked; });
for (const event of ['play', 'pause', 'ended']) player.addEventListener(event, updateButton);
