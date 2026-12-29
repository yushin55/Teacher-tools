// 심화 강의와 게임 공방이 함께 쓰는 화면 조각. 장면 하나에 화면(.pg) 여러 장을 두고 한 장씩 넘겨 보여 줍니다
import { $, $$, away, hit, point, sleep, type } from '/play.mjs';

export const win = (title, body, cls = '') => `<div class="win ${cls}"><b>${title}</b>${body}</div>`;
export const chat = (log = [], mode = 'Auto') => win('Claude Code 대화창', `<div class="log">${log.map(([who, t]) => `<p class="${who}">${t}</p>`).join('')}</div><div class="box"><p></p><div class="bar"><i>+</i><span>${mode}</span><em>보내기</em></div></div>`, 'chat');
export const paper = (title, rows, { on = false, head = '', cls = '' } = {}) => win(title, `${head && `<h3>${head}</h3>`}<ul>${rows.map((r) => `<li class="${on ? 'on' : ''}">${Array.isArray(r) ? `<b>${r[0]}</b><span>${r[1]}</span>` : `<span>${r}</span>`}</li>`).join('')}</ul>`, 'paper ' + cls);
const PAGE = '<svg width="44" height="52" viewBox="0 0 44 52"><path d="M3 3h26l12 12v34H3z" fill="#fff" stroke="#5b6b85" stroke-width="3" stroke-linejoin="round"/><path d="M29 3v12h12M11 26h22M11 35h22" fill="none" stroke="#5b6b85" stroke-width="3"/></svg>';
export const files = (title, names) => win(title, `<div class="files">${names.map(([n, s = '']) => `<div>${PAGE}${n}<small>${s}</small></div>`).join('')}</div>`);
export const pg = (i) => $$('.pg')[i];
export const show = (i) => { $$('.pg').forEach((p, k) => p.classList.toggle('on', k === i)); away(); return pg(i); };
export const lit = (...els) => { $$('.lit').forEach((e) => e.classList.remove('lit')); $$('iframe').forEach((f) => $$('.lit', f.contentDocument).forEach((e) => e.classList.remove('lit'))); els.forEach((e) => { if (e.ownerDocument !== document && !$('#litcss', e.ownerDocument)) e.ownerDocument.head.insertAdjacentHTML('beforeend', '<style id="litcss">.lit{outline:4px solid #e2571f;outline-offset:4px;border-radius:6px}</style>'); e.classList.add('lit'); }); };
export const on = (...els) => els.forEach((e) => e.classList.add('on'));

// i 번째 장의 대화창에 글을 쓰고 보냅니다
export function talk(i) {
  const root = pg(i), box = $('.box p', root), log = $('.log', root);
  return {
    box, log, type: (text, ms) => type(box, text, ms), say(who, html) { log.insertAdjacentHTML('beforeend', `<p class="${who}">${html}</p>`); return log.lastChild; },
    async send() { await point($('.bar em', root)); hit(); await sleep(180); $('.caret', box)?.remove(); $('.thumb', root)?.remove(); this.say('me', box.innerHTML); box.textContent = ''; away(); },
  };
}
