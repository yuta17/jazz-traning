const practicePairs = [[4,7,8,"同じ「1・♭3・4」で入り、返しでは最後に♭7から1へ戻る。"],[5,12,10,"問いの♭3と1を、返しの「♭3・1」の反復で受ける。"],[6,1,7,"問いの最後の「1・♭3・4」を受け、返しは4を経て1で結ぶ。"],[9,11,25,"冒頭の「♯4・5・♭7」を返しでも使い、最後は1へ。"],[13,26,18,"「5・♭7」の出だしをそろえ、♭3で終わった問いに1で答える。"],[14,16,3,"「1・♭3・4・5」と上がる問いに、ブルーススケールを下る返しを合わせる。"],[17,8,2,"冒頭の5音が同じ。問いは4まで続き、返しは♭7から1へ戻る。"],[19,24,26,"問いが繰り返した5を、返しの最初の5で拾う。"],[20,2,8,"問いの末尾に出る「♯4・4」を返しでも使って1に戻る。"],[22,10,12,"問いが繰り返す「1・♯4」を、返しで「1・4」に変える。"],[23,3,11,"同じ「♯4・5・1」で始め、返しだけ最後を「♭7・1」で結ぶ。"],[21,18,16,"問いに出てくる「4・♭3・1」を拾い、返しは「5・♭7・1」で締める。"],[15,25,3,"問いの結び「5・♭7・1」を返しの結びでもう一度弾く。"]];
const pairToggle = document.querySelector('#show-pairs');
const pairLabel = pairToggle.closest('label');
const pairNote = document.querySelector('#pair-note');

function arrangePairs() {
  const minor = book === books.minor;
  pairLabel.hidden = !minor;
  const enabled = minor && pairToggle.checked;
  pairNote.hidden = !enabled;
  const cards = Array.from(scores.querySelectorAll('.phrase[id]'));
  const byNumber = new Map(cards.map(card => [Number(card.id.slice(7)), card]));
  for (const card of cards) {
    const number = card.id.slice(7);
    card.querySelector('h2').textContent = 'フレーズ ' + number;
  }
  if (!enabled) {
    scores.replaceChildren(...cards.sort((a, b) => a.id.localeCompare(b.id)));
    return;
  }
  const groups = practicePairs.map(([call, response, alternate, reason]) => {
    const group = document.createElement('section');
    group.className = 'practice-pair';
    const callCard = byNumber.get(call);
    const responseCard = byNumber.get(response);
    callCard.querySelector('h2').textContent = 'コール · ' + call;
    responseCard.querySelector('h2').textContent = 'レスポンス · ' + response;
    const alternative = byNumber.get(alternate).cloneNode(true);
    alternative.removeAttribute('id');
    alternative.querySelector('h2').textContent = '別の返し · フレーズ ' + alternate;
    const play = alternative.querySelector('button');
    play.textContent = '▶ 再生';
    play.setAttribute('aria-pressed', 'false');
    play.setAttribute('aria-label', '別の返し フレーズ ' + alternate + ' を再生');
    play.addEventListener('click', () => toggle(play));
    const description = document.createElement('p');
    description.textContent = reason;
    group.append(description, callCard, responseCard, alternative);
    return group;
  });
  scores.replaceChildren(...groups);
}
pairToggle.addEventListener('change', arrangePairs);
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', arrangePairs));
arrangePairs();
