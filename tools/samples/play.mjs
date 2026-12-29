// 두 강의 영상이 함께 쓰는 움직임. stage() 에 대사와 장면을 넘기면, make.mjs 가 ready(이름) → go(이름, 시각…) 로 재생하며 녹화합니다.
import { puppet } from './cat.mjs';
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
// 녹화할 때는 시계를 FAST 배로 빠르게 돌립니다
export const now = () => performance.now() * (window.FAST ?? 1), sleep = (ms) => new Promise((r) => setTimeout(r, ms / (window.FAST ?? 1)));
let began = 0, cues = [], talked = 0; // talked: 마지막 말이 끝나는 시각
export const at = (i, more = 0) => sleep(Math.max(0, cues[i] * 1000 + more - (now() - began)));
export const span = (i) => ((cues[i + 1] ?? talked) - cues[i]) * 1000;

// 말하는 동안 글자를 하나씩 씁니다. {괄호} 안은 나중에 밑줄을 긋는 곳입니다
export async function type(p, text, ms) {
  $('.caret', p)?.remove(); const caret = document.createElement('i'); caret.className = 'caret'; p.append(caret); let into = p; const chars = [...text], start = now();
  for (const [k, c] of chars.entries()) {
    if (c === '{') { into = document.createElement('mark'); caret.before(into); }
    else if (c === '}') into = p;
    else if (into === p) caret.before(c); else into.append(c);
    const wait = start + ms * (k + 1) / chars.length - now(); if (wait > 0) await sleep(wait);
  }
}
const hand = () => $('#hand');
export async function point(el) {
  const frame = el.ownerDocument.defaultView.frameElement, view = $('#view').getBoundingClientRect(), r = el.getBoundingClientRect();
  const f = frame?.getBoundingClientRect() ?? { left: 0, top: 0, width: 1 }, k = frame ? f.width / frame.offsetWidth : 1;
  hand().style.opacity = 1; hand().style.transform = `translate(${f.left + (r.left + r.width * .5) * k}px,${f.top - view.top + (r.top + r.height * .6) * k}px)`; await sleep(650);
}
export const hit = () => { const h = hand(); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); };
export const away = () => { hand().style.opacity = 0; };

// 실제 화면 위의 움직임. 화면 이름과 누를 곳은 shots/*.json 에 있고, 좌표는 1000x562 기준입니다
export const SPOTS = Object.assign({}, ...await Promise.all(['vscode', 'site'].map(async (f) => (await fetch(`/shots/${f}.json`)).json())));
export function screen(cam) {
  const K = 886 / 1000; let view = [0, 0, 1], name;
  const set = (x, y, z) => { view = [x, y, z]; cam.style.transform = `scale(${K * z}) translate(${-x}px,${-y}px)`; };
  const spot = (r) => (typeof r === 'string' ? SPOTS[name][r] : r);
  const add = (cls, r, pad) => { const [x, y, w, h] = spot(r), e = document.createElement('div'); e.className = cls; e.style.cssText = `left:${x - pad}px;top:${y - pad}px;width:${w + pad * 2}px;height:${h + pad * 2}px`; cam.append(e); void e.offsetWidth; e.classList.add('on'); return e; };
  set(0, 0, 1);
  return {
    show(n) { name = n; $$('.ring', cam).forEach((e) => e.remove()); $$('img', cam).forEach((i) => i.classList.toggle('on', i.dataset.n === n)); },
    // 네모 r 이 가운데 오도록 z 배로 당깁니다. 화면 밖이 보이지 않게 끝에서 멈춥니다
    zoom(r, z) { if (!r) return set(0, 0, 1); const [x, y, w, h] = spot(r), fit = (c, size) => Math.max(0, Math.min(size - size / z, c - size / z / 2)); set(fit(x + w / 2, 1000), fit(y + h / 2, 562), z); },
    ring: (r, pad = 6) => add('ring', r, pad), clear() { $$('.ring', cam).forEach((e) => e.remove()); },
    async tap(r) { const [x, y, w, h] = spot(r), [vx, vy, z] = view; hand().style.opacity = 1; hand().style.transform = `translate(${42 + (x + w * .6 - vx) * z * K}px,${24 + (y + h * .6 - vy) * z * K}px)`; await sleep(650); hit(); await sleep(260); },
    away, cam,
  };
}

// 장면을 미리 펼쳐 두고(ready), 녹화를 시작하면 움직입니다(go). open(이름)은 장면을 펼쳐 그 요소를 돌려줍니다
export function stage(scenes, acts, open, frown = {}) {
  let cat, mood = '';
  document.body.insertAdjacentHTML('beforeend', '<div id="cap"></div><div id="cat"></div><div id="tick"></div>');
  $('#view').insertAdjacentHTML('beforeend', '<div id="hand"><svg viewBox="0 0 24 24" width="50" height="50"><path d="M5 2.5 19.5 12l-6.4 1.3 3.6 6.9-3 1.6-3.6-7L5 19.3z" fill="#fff" stroke="#17233a" stroke-width="1.6" stroke-linejoin="round"/></svg><i></i></div>');
  window.ready = async (name) => {
    const { step, lines } = scenes[name], scene = open(name, scenes[name]); cat = puppet($('#cat')); mood = lines[0][2];
    for (let t = 0; t <= 1; t += .05) cat(t, 0, mood === 'happy' || frown[name] ? '' : mood);
    $$('#steps span').forEach((s, i) => { if (i + 1 === step) s.innerHTML = `<b>${s.textContent}</b>`; });
    const cam = $('.cam', scene);
    if (cam) { const used = [...new Set(String(acts[name]).match(/(?:vs|site)-[a-z]+/g))]; cam.innerHTML = used.map((n, i) => `<img data-n="${n}" src="/shots/${n}.jpg" alt="" class="${i ? '' : 'on'}">`).join(''); cam.style.transform = 'scale(.886)'; }
    await Promise.all($$('iframe', scene).map((f) => new Promise((r) => { f.onload = r; f.src = f.dataset.src; })));
    await Promise.all($$('img', scene).map((i) => i.decode())); await document.fonts.load('700 30px Pretendard', '가'); await document.fonts.ready;
  };
  // times 는 자막이 바뀌는 시각(초), voice 는 1/25초마다의 말소리 크기입니다
  window.go = (name, times, voice, end) => {
    cues = times; talked = end; began = now(); const cap = $('#cap');
    scenes[name].lines.forEach(async ([text, , m], i) => { await at(i, i ? -80 : 0); cap.textContent = text.replace(/([’.,])(?=[가-힣])/g, '$1\u2060'); mood = m; });
    // 영상이 1초에 25장이므로 그만큼만 그립니다. 더 그리면 화면 받기가 밀립니다
    let drawn = -1; (function frame() { const t = (now() - began) / 1000, k = Math.floor(t * 25); if (k !== drawn) { drawn = k; cat(1 + t, voice[k] ?? 0, mood); $('#tick').classList.toggle('on'); } requestAnimationFrame(frame); })();
    Promise.resolve(acts[name]?.()).catch((e) => { window.failed = String(e.stack); });
    return performance.timeOrigin + performance.now();
  };
  window.loaded = true;
}
