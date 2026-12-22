import { validRound } from './math.js';
import pizza from './pizza.js?raw';
import dice from './dice.js?raw';

// These adapters execute inside the existing sandbox, after the built-in game.
// Only validated numbers go into the frame. Never pass the book or its text.
export function lessonHtml(html, id, rounds) {
  if (!Array.isArray(rounds) || !rounds.length || rounds.length > 12 ||
      !rounds.every((r) => r && validRound(id, r))) return html;
  const data = rounds.map(({ page, values }) => [page, ...values]);
  const activity = `
    <style>
      #activity { order:-1; width:min(100%,740px); padding:16px; border-radius:16px; background:white; border:1px solid #d4ded9; text-align:center }
      #activity header { display:flex; align-items:center; justify-content:space-between; gap:8px; color:#315449; font-size:14px }
      #activity button { width:auto; height:auto; min-height:40px; padding:8px 14px; border-radius:9px; font:bold 16px system-ui; color:#fff; background:#204d40; border:0 }
      #activity button:disabled { opacity:.35; cursor:default }
      #activity p { font-size:clamp(18px,3vw,24px); font-weight:700; margin:12px 0 }
      #activity output { display:block; margin-top:10px; line-height:1.5 }
      #choices { display:flex; gap:12px; justify-content:center }
      #choices button { min-width:66px; font-size:22px }
      body { padding:14px; gap:12px }
      body > h1 { display:none }
      @media(max-width:680px) {
        .board { gap:4px; flex-wrap:nowrap; width:100% }
        .pizza { padding:6px; min-width:0 }
        .pizza svg { width:min(34vw,180px) }
        .sign { min-width:28px; font-size:30px }
        .frac { font-size:20px; min-width:38px }
      }
    </style>
    <section id="activity">
      <header>
        <button id="prev">이전</button>
        <strong id="progress"></strong>
        <button id="next">다음</button>
      </header>
      <p id="question"></p>
      <div id="choices"></div>
      <output id="feedback" aria-live="polite"></output>
    </section>
    <script>
      (() => {
        const rounds = ${JSON.stringify(data)};
        const get = (id) => document.getElementById(id);
        let index = 0;
        const feedback = get('feedback');
        const question = get('question');
        ${id === 'fraction-pizza' ? pizza : dice}
        function show() {
          const [page, ...values] = rounds[index];
          get('progress').textContent = (page ? 'PDF ' + page + '쪽' : '교실 활동') + ' · ' + (index + 1) + ' / ' + rounds.length;
          get('prev').disabled = index === 0;
          get('next').disabled = index === rounds.length - 1;
          feedback.textContent = '';
          setup(...values);
        }
        get('prev').onclick = () => { index--; show(); };
        get('next').onclick = () => { index++; show(); };
        show();
      })();
    </script>`;
  return html.replace(/<\/body>/i, () => activity + '</body>');
}
