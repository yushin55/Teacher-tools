// 기록이 남는 탐구 게임의 교실 화면. 반 전체가 한 화면을 보며 네 단계를 함께 지나가고, 글은 각자 활동지에 씁니다.
// 학생마다 글을 남기는 판은 실시간 방(frontend/src/arena/Inquiry.jsx)이 맡습니다. 사건은 services/inquiry_cases.py 에 있습니다.
const CASE = /*CASE*/;
const STAGES = ['첫 판단', '새 자료', '반론', '마무리 글'];
let step, points, pick, cards, first, counter, order;
const shown = () => step ? order : order.slice(0, CASE.first);
const useful = i => CASE.support[pick].includes(order[i]);
const evidencePoints = (hits, all) => Math.max(0, hits * 3 - (all - hits));
const status = () => (step + 1) + ' / ' + STAGES.length + ' 단계  ·  ' + points + '점';
function start() {
  step = points = 0; pick = first = -1; cards = [];
  order = [...shuffle([...Array(CASE.first).keys()]), ...[...Array(CASE.evidence.length - CASE.first).keys()].map(i => i + CASE.first)];
  begin();
}
function begin() {
  cards = [];
  if (step === 2) { counter = (pick + 1) % CASE.options.length; }
  board(scene.view(), status());
  scene.sync();
}
function choose(i) { pick = i; scene.sync(true); }
function toggle(i) {
  if (cards.includes(i)) cards = cards.filter(c => c !== i); else if (cards.length < 3) cards.push(i);
  scene.sync(true);
}
function next() {
  if (++step === STAGES.length) finish('탐구 완료 · ' + points + '점', '의견에는 점수가 없습니다. 활동지의 첫 판단과 마지막 글을 견주어, 무엇이 생각을 바꾸거나 굳혔는지 이야기해 보세요.');
  else begin();
}
function commit() {
  if (step > 1) return outcome(CASE.notes[step], step === 3, next, step === 3 ? '' : '다음 단계');
  const hits = cards.filter(useful).length, gain = evidencePoints(hits, cards.length);
  freeze();
  scene.play(() => {
    points += gain; hud(status());
    const moved = step === 1 ? (first === pick ? '첫 판단을 지켰습니다. ' : '첫 판단을 고쳤습니다. ') : '';
    if (!step) first = pick;
    outcome('+' + gain + '점 · ' + moved + '고른 자료 ' + cards.length + '장 가운데 ' + hits + '장이 이 의견을 뒷받침합니다.<br>' + CASE.notes[step], false, next, '다음 단계');
  });
}
// ---- 모든 사건이 함께 쓰는 배치. 무대와 종이는 scenes/<게임>.js 의 SET 이 정합니다 ----
css(`
.iq .iq-set{position:absolute;left:calc((100vw - var(--u)*100)/-2);width:100vw;top:-60vh;bottom:-40vh;z-index:-3;overflow:hidden}.iq-set svg{position:absolute;left:0;width:100%}
/* 제목과 아래 안내가 놓이는 자리는 무대 그림을 어둡게 덮어 글씨와 겹쳐 보이지 않게 합니다 */
.iq-set::after{content:"";position:absolute;inset:0;background:linear-gradient(var(--bg) calc(60vh - var(--u)*1),color-mix(in srgb,var(--bg) 45%,#0000) calc(60vh + var(--u)*5),color-mix(in srgb,var(--bg) 45%,#0000) calc(100% - 40vh - var(--u)*3),var(--bg) calc(100% - 40vh + var(--u)*3))}
.iq-cards{position:absolute;left:0;right:0;top:calc(var(--u)*-1);height:calc(var(--u)*29);display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:calc(var(--u)*1.1)}
button.iq-card{position:relative;display:grid;grid-template-rows:auto minmax(0,1fr);gap:calc(var(--u)*.3);min-width:0;min-height:0;padding:calc(var(--u)*.7) calc(var(--u)*1.2);border:0;border-radius:0;text-align:left;color:var(--paper-ink);background:var(--paper);box-shadow:0 calc(var(--u)*.5) calc(var(--u)*1.1) #000a;font-size:calc(var(--u)*1.6);font-weight:600;transition:transform .2s}
button.iq-card:hover:not(:disabled){background:var(--paper);filter:brightness(1.05)}
.iq-name{display:flex;align-items:baseline;gap:.5em;min-width:0;white-space:nowrap}.iq-name b{font-size:calc(var(--u)*1.85);letter-spacing:-.03em}.iq-name small{overflow:hidden;text-overflow:ellipsis;font-size:calc(var(--u)*1.35);color:var(--paper-sub)}
.iq-name em{flex:none;padding:0 .4em;font-style:normal;font-size:calc(var(--u)*1.35);color:#fff;background:var(--stamp)}
.iq-card p{align-self:center;font:700 calc(var(--u)*1.85)/1.42 var(--myung);letter-spacing:-.02em;text-wrap:pretty}
.iq-card table{align-self:center;width:100%;border-collapse:collapse;font-size:calc(var(--u)*1.6);line-height:1.25;font-variant-numeric:tabular-nums}.iq-card :is(th,td){padding:calc(var(--u)*.22) .4em calc(var(--u)*.22) 0;border-top:1px solid color-mix(in srgb,var(--paper-ink) 26%,#0000);text-align:left;font-weight:600}.iq-card thead th{border:0;color:var(--paper-sub);font-size:.88em}.iq-card td{font-weight:800}
.iq-card svg{align-self:center;justify-self:center;width:100%;height:100%;min-height:0}.iq-card svg text{font:700 16px var(--sans);fill:var(--paper-ink)}.iq-card svg .v{font-size:18px;font-weight:800}.iq-card .ax{fill:none;stroke:var(--paper-sub);stroke-width:1.500}.iq-card .ln{fill:none;stroke:var(--stamp);stroke-width:3.500}.iq-card .pt{fill:var(--stamp)}
button.iq-card.active,button.iq-card.active:hover:not(:disabled){color:var(--paper-ink);background:var(--paper);outline:calc(var(--u)*.45) solid var(--key);transform:translateY(calc(var(--u)*-.5))}
.iq-card.is-good{outline:calc(var(--u)*.5) solid var(--ok)!important}.iq-card.is-weak{opacity:.45}
.iq-opts{position:absolute;left:0;right:0;top:calc(var(--u)*29.4);bottom:calc(var(--u)*.4);display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:calc(var(--u)*1.1)}
.iq-opts button{min-height:0;padding:0 .8em;font:700 calc(var(--u)*2.15)/1.25 var(--myung);letter-spacing:-.02em;color:var(--ink);background:#0009;border:1px solid var(--line)}.iq-opts button:hover:not(:disabled){border-color:var(--key)}.iq-opts button.active,.iq-opts button.active:hover:not(:disabled){color:var(--pick-ink);background:var(--pick);border-color:var(--pick)}
.iq-opts small{display:block;font:600 calc(var(--u)*1.4)/1.2 var(--sans)}
.iq-talk{position:absolute;inset:calc(var(--u)*1) 0 calc(var(--u)*1);display:grid;grid-template-columns:1.25fr 1fr;gap:calc(var(--u)*3)}
.iq-letter,.iq-form>div{color:var(--paper-ink);background:var(--paper);box-shadow:0 calc(var(--u)*.7) calc(var(--u)*1.6) #000a}
.iq-letter{align-self:center;padding:calc(var(--u)*2.6) calc(var(--u)*3)}.iq-letter small{font-size:calc(var(--u)*1.7);font-weight:700;color:var(--stamp)}.iq-letter p{margin-top:calc(var(--u)*1);font:700 calc(var(--u)*2.7)/1.5 var(--myung);letter-spacing:-.02em;text-wrap:pretty}
.iq-hint{align-self:center;display:grid;gap:calc(var(--u)*1.6);margin:0;padding:0;list-style:none}.iq-hint li{padding-top:calc(var(--u)*.9);border-top:2px solid var(--key);font-size:calc(var(--u)*2);font-weight:600;line-height:1.45}.iq-hint b{display:block;font-size:1.1em}
.iq-form{position:absolute;inset:calc(var(--u)*1) 0 calc(var(--u)*2);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*1.6)}
.iq-form>div{padding:calc(var(--u)*2) calc(var(--u)*2) 0;background-image:repeating-linear-gradient(#0000 0 calc(var(--u)*3.3),color-mix(in srgb,var(--paper-ink) 24%,#0000) calc(var(--u)*3.3) calc(var(--u)*3.4));background-position:0 calc(var(--u)*13);background-repeat:no-repeat}
.iq-form b{display:block;font:700 calc(var(--u)*2.35)/1.3 var(--myung);letter-spacing:-.02em}.iq-form span{display:block;margin-top:calc(var(--u)*.6);font-size:calc(var(--u)*1.75);line-height:1.4;font-weight:600;color:var(--paper-sub)}
@media(max-width:700px){#stage .play .iq-set{display:none}#stage .play :is(.iq-cards,.iq-opts,.iq-talk,.iq-form){position:static;height:auto;display:grid;grid-template-columns:minmax(0,1fr);grid-auto-flow:row;grid-auto-rows:auto;gap:12px}#stage .play .iq-opts{margin-top:14px}
button.iq-card{padding:14px;font-size:16px}.iq-name{flex-wrap:wrap;white-space:normal}.iq-card :is(header b,p,table){font-size:17px}.iq-card :is(header small,header em){font-size:15px}.iq-card svg{height:170px}.iq-opts button{min-height:54px;font-size:18px}.iq-opts small{font-size:15px}
.iq-letter{padding:18px}.iq-letter p{font-size:20px}.iq-letter small,.iq-hint li{font-size:17px}.iq-form>div{min-height:190px;padding:16px;background-image:none}.iq-form b{font-size:20px}.iq-form span{font-size:16px}}
`);
function chartOf(e) {
  const W = 400, left = 46, floor = 88, top = 28, high = Math.max(...e.values), x = i => left + (i + .5) * ((W - left) / e.values.length), y = v => floor - (v - e.base) / ((high - e.base) || 1) * (floor - top);
  return '<svg viewBox="0 0 400 114" role="img" aria-label="' + escapeText(e.labels.map((l, i) => l + ' ' + e.values[i] + e.unit).join(', ')) + '"><path class="ax" d="M' + left + ' 12V' + floor + 'H' + W + '"/><text x="' + (left - 7) + '" y="' + (floor + 4) + '" text-anchor="end">' + e.base + '</text><text x="' + (left - 7) + '" y="16" text-anchor="end">' + e.unit + '</text>' +
    (e.kind === 'line' ? '<polyline class="ln" points="' + e.values.map((v, i) => x(i) + ',' + y(v)).join(' ') + '"/>' : '') +
    e.values.map((v, i) => (e.kind === 'line' ? '<circle class="pt" cx="' + x(i) + '" cy="' + y(v) + '" r="5"/>' : '<rect class="pt" x="' + (x(i) - 26) + '" y="' + y(v) + '" width="52" height="' + (floor - y(v)) + '"/>') + '<text class="v" x="' + x(i) + '" y="' + (y(v) - 7) + '" text-anchor="middle">' + v + '</text><text x="' + x(i) + '" y="' + (floor + 20) + '" text-anchor="middle">' + e.labels[i] + '</text>').join('') + '</svg>';
}
const bodyOf = e => e.kind === 'text' ? '<p>' + escapeText(e.body) + '</p>' : e.kind !== 'table' ? chartOf(e) :
  '<table><thead><tr>' + e.head.map(h => '<th>' + escapeText(h) + '</th>').join('') + '</tr></thead><tbody>' + e.rows.map(r => '<tr>' + r.map((c, i) => i ? '<td>' + escapeText(c) + '</td>' : '<th scope="row">' + escapeText(c) + '</th>').join('') + '</tr>').join('') + '</tbody></table>';
const scene = {
  title: '함께 살펴보기',
  mat: SET.mat || 'paper',
  prop: SET.prop,
  get guide() {
    const FIRST = innerWidth > 700 ? '.iq-cards' : '[data-card="0"]'; // 휴대폰에서는 자료가 길게 쌓여 첫 장만 짚습니다
    return [
      [FIRST, '이 사건의 <mark>자료</mark>입니다. 누가, 언제 만들었는지도 함께 보세요'],
      ['.iq-opts', '자료를 읽고 우리 반의 <mark>의견</mark>을 하나 고르세요. 의견에는 맞고 틀림이 없습니다'],
      [FIRST, '의견을 <mark>뒷받침하는 자료</mark>를 세 장까지 누르세요. 알맞은 자료마다 3점입니다'],
      ['#commit', '까닭을 활동지에 쓴 다음 누르세요. 다음 단계에는 <mark>새 자료</mark>가 나옵니다'],
    ];
  },
  view() {
    const set = '<div class="iq-set" aria-hidden="true">' + SET.back() + '</div>', ask = escapeText(CASE.question);
    if (step === 2) return playfield('iq', { ask: '이 주장에 어떻게 답할까요?', tip: '받아들일 부분과 반박할 부분을 나누어 활동지에 쓰세요', go: goButton('함께 살펴보기') }, set +
      '<div class="iq-talk"><div class="iq-letter"><small>다른 의견 · ' + escapeText(CASE.options[counter]) + '</small><p>' + escapeText(CASE.counter[counter]) + '</p></div><ul class="iq-hint"><li><b>먼저 간추리기</b>상대가 무엇을 근거로 무엇을 말했나요?</li><li><b>맞는 부분 인정하기</b>자료와 맞는 말은 무엇인가요?</li><li><b>빈틈 짚기</b>어느 자료가 그 말과 어긋나나요?</li></ul></div>');
    if (step === 3) return playfield('iq', { ask: '활동지에 마무리 글을 쓰세요', tip: '앞에서 본 자료를 근거로 써야 합니다', go: goButton('다 썼어요') }, set +
      '<div class="iq-form">' + CASE.report.map(([a, b]) => '<div><b>' + escapeText(a) + '</b><span>' + escapeText(b) + '</span></div>').join('') + '</div>');
    const list = shown();
    return playfield('iq', { ask, tip: step ? '새 자료를 보고도 생각이 그대로인가요?' : '나는 ' + escapeText(CASE.role) + '입니다', go: goButton(step ? '다시 판단하기' : '판단하기', 'commit', '의견과 자료를 골라 주세요') }, set +
      '<div class="iq-cards" style="--n:' + (list.length > 4 ? 3 : 2) + '">' + list.map((k, i) => { const e = CASE.evidence[k]; return '<button class="iq-card" data-card="' + i + '"><div class="iq-name"><b>' + escapeText(e.title) + '</b>' + (step && k >= CASE.first ? '<em>새 자료</em>' : '') + '<small>' + escapeText(e.source) + '</small></div>' + bodyOf(e) + '</button>'; }).join('') + '</div>' +
      '<div class="iq-opts" role="group" aria-label="의견">' + CASE.options.map((o, i) => '<button data-option="' + i + '"><span>' + escapeText(o) + '</span>' + (step && i === first ? '<small>첫 판단</small>' : '') + '</button>').join('') + '</div>');
  },
  sync(click) {
    on('commit', commit);
    if (step > 1) return;
    stage.querySelectorAll('[data-card]').forEach(b => { const now = cards.includes(Number(b.dataset.card)); b.classList.toggle('active', now); b.setAttribute('aria-pressed', now); });
    stage.querySelectorAll('[data-option]').forEach(b => { const now = Number(b.dataset.option) === pick; b.classList.toggle('active', now); b.setAttribute('aria-pressed', now); });
    bind('card', toggle); bind('option', choose);
    $('commit').disabled = pick < 0 || !cards.length;
    if (click) sound((noise, tone) => { noise(0, .1, 'bandpass', 2200, 1300, .22); tone(.03, .08, 'sine', 180, 120, .16); });
  },
  play(done) {
    tell('고른 자료가 의견을 뒷받침하는지 살펴봅니다');
    cards.forEach((c, n) => after(500 + n * 420, () => { stage.querySelector('[data-card="' + c + '"]').classList.add(useful(c) ? 'is-good' : 'is-weak'); sound((noise, tone) => useful(c) ? tone(0, .3, 'sine', 620 + n * 90, 620 + n * 90, .15) : tone(0, .2, 'triangle', 170, 130, .12)); }));
    after(1100 + cards.length * 420, done);
  },
};
