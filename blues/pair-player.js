// All positions are measured from the first downbeat, including pickup notes.
const pairBeat = 60 / 96;
const pairChanges = [
  [[0,'C'], [4,'F'], [8,'C'], [12,'C']],
  [[0,'F'], [4,'F'], [8,'C'], [12,'Em7♭5'], [14,'A7']],
];
const voicings = {
  C: [36, 52, 55, 60], F: [41, 53, 57, 60],
  'Em7♭5': [40, 50, 55, 58], A7: [45, 49, 55, 64],
};
let pairContext;
let currentPair;

function stopPair() {
  if (!currentPair) return;
  const { bus, reset, timer } = currentPair;
  clearInterval(timer);
  bus.disconnect();
  reset();
  currentPair = null;
}

function sound(bus, time, duration, pitch, volume, shape) {
  const ctx = bus.context;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = shape;
  osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(volume, time + .007);
  env.gain.exponentialRampToValueAtTime(volume * .34, time + duration * .65);
  env.gain.exponentialRampToValueAtTime(.0001, time + duration);
  osc.connect(env).connect(bus);
  osc.start(time);
  osc.stop(time + duration);
}

function pairEvents(call, answer, changes) {
  const events = [];
  const replyStart = 8 + Math.min(0, pairNotes[answer - 1][0][0]);
  for (const [phrase, offset, limit] of [[call, 0, replyStart], [answer, 8, 16]]) {
    for (const [beat, note, length] of pairNotes[phrase - 1]) {
      const at = beat + offset;
      const duration = Math.min(length * .94, limit - at);
      if (duration > .02) events.push([at, duration, note, .22, 'triangle']);
    }
  }
  for (const [index, [start, chord]] of changes.entries()) {
    const end = changes[index + 1]?.[0] ?? 16;
    const [bass, ...upper] = voicings[chord];
    for (let at = start; at < end; at += 2) {
      events.push([at, 1.5, bass, .16, 'sine']);
      // The swung eighth after beats two and four lands two thirds into the beat.
      const offbeat = at + 1 + 2 / 3;
      for (const note of upper) events.push([offbeat, .3, note, .045, 'triangle']);
    }
  }
  for (let beat = 0; beat < 16; beat++)
    events.push([beat, .07, beat % 2 ? 89 : 77, .035, 'square']);
  return events.sort((a,b) => a[0] - b[0]);
}

function pairControls(call, response, alternate) {
  const controls = document.createElement('div');
  controls.className = 'pair-controls';
  controls.innerHTML = `
    <label>返し <select><option value="${response}">基本 · ${response}</option><option value="${alternate}">別の返し · ${alternate}</option></select></label>
    <label>進行 <select><option>1〜4小節</option><option>5〜8小節</option></select></label>
    <button type="button" class="phrase-play">▶ 4小節を再生</button>
    <div class="pair-chords" aria-label="コード進行"></div>
    <output></output>`;
  const [answer, progression] = controls.querySelectorAll('select');
  const button = controls.querySelector('button');
  const strip = controls.querySelector('.pair-chords');
  const status = controls.querySelector('output');
  function drawChords() {
    strip.replaceChildren(...pairChanges[progression.selectedIndex].map(([beat, chord]) => {
      const cell = document.createElement('span');
      cell.textContent = chord;
      cell.style.flex = progression.selectedIndex === 1 && beat >= 12 ? '1' : '2';
      return cell;
    }));
  }
  drawChords();
  controls.addEventListener('change', () => { stopPair(); drawChords(); });
  button.onclick = async () => {
    const wasPlaying = currentPair?.button === button;
    stopPair();
    if (wasPlaying) return;
    player.pause();
    try {
      pairContext ??= new AudioContext();
      const ctx = pairContext;
      const bus = ctx.createGain();
      bus.connect(ctx.destination);
      const session = { button, bus, reset() {
        button.textContent = '▶ 4小節を再生';
        status.textContent = '';
        drawChords();
      }};
      currentPair = session;
      await ctx.resume();
      if (currentPair !== session) return;
      const changes = pairChanges[progression.selectedIndex];
      const events = pairEvents(call, Number(answer.value), changes);
      const downbeat = ctx.currentTime + .06 + 4 * pairBeat;
      for (let b = -4; b < 0; b++) sound(bus, downbeat + b * pairBeat, .055, b === -4 ? 91 : 84, .11, 'sine');
      let cycle = 0, index = 0;
      let endBeat = 16;
      button.textContent = '■ 停止';
      function tick() {
        const beat = (ctx.currentTime - downbeat) / pairBeat;
        if (repeat.checked) endBeat = 16 * (1 + Math.max(0, Math.floor(beat / 16)));
        if (!repeat.checked && beat >= endBeat) { stopPair(); return; }
        while (cycle * 16 < endBeat || repeat.checked) {
          const [pos, duration, note, gain, shape] = events[index];
          const at = cycle * 16 + pos;
          if (at > beat + .4) break;
          if (at >= beat - .05) sound(bus, Math.max(ctx.currentTime, downbeat + at * pairBeat), duration * pairBeat, note, gain, shape);
          if (++index === events.length) { index = 0; cycle++; }
        }
        const local = Math.floor(beat) % 16;
        const chordIndex = beat < 0 ? -1 : changes.findLastIndex(([start]) => start <= local);
        [...strip.children].forEach((cell,i) => cell.classList.toggle('sounding', i === chordIndex));
        const bar = Math.floor(local / 4) + 1 + progression.selectedIndex * 4;
        const label = beat < 0 ? 'カウントイン ' + Math.max(1, 5 + Math.floor(beat)) : bar + '小節目 · ' + (local % 4 + 1) + '拍目 · ' + changes[chordIndex][1];
        if (status.textContent !== label) status.textContent = label;
      }
      tick();
      session.timer = setInterval(tick, 35);
    } catch {
      stopPair();
      error.hidden = false;
      error.textContent = '再生できませんでした。もう一度再生してください。';
    }
  };
  return controls;
}
