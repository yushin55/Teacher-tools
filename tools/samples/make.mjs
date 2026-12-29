// AI 교육 예시 글의 영상과 PDF 만들기. 결과는 frontend/public/samples/ 에 저장됩니다.
//   지도안 PDF: node make.mjs pdf
//   강의 영상:  node make.mjs video first|deep|workshop   목록 그림만: node make.mjs cover first|deep|workshop
//     first 첫걸음: 말은 lines.mjs, 장면은 video.html, 영상 속 게임은 game1.html(고치기 전)·game2.html(고친 뒤)
//     deep  심화:   모두 deep/ 폴더. 강의마다 영상과 그림이 하나씩(deep-class-1.mp4 …) 나옵니다. 알려 주는 길이는 backend/app/sample_posts.py 에 옮겨 적으세요
//     workshop 게임 공방: 모두 workshop/ 폴더. deep 처럼 강의마다 하나씩(game-workshop-1.mp4 …) 나옵니다
//   둘이 함께 쓰는 것: 고양이 cat.mjs, 움직임 play.mjs, 모양 play.css, 대화창과 종이 pages.mjs·pages.css(deep, workshop). 지도안은 plan.html 입니다.
//   shots/ 는 실제 화면입니다. vs-*.jpg 는 VS Code(직접 찍음), site-*.jpg 는 쌤메이드(site.mjs 가 찍음).
//   목소리는 voice.py, 묶기는 encode.py 가 합니다. PYTHON=<supertonic 과 av 를 설치한 파이썬> 으로 알려 주세요.
//   KEEP=<폴더> 를 주면 목소리와 장면을 남겨 두고, 다음에는 node make.mjs video first connect,upload 처럼 고친 장면만 다시 찍습니다.
//     여러 창에서 node make.mjs record deep c1,c2 처럼 나눠 녹화해 두고, 마지막에 node make.mjs video deep none 으로 묶으면 빠릅니다.
//   LOOK=<폴더> 를 주면 녹화하지 않고, 빠르게 돌리면서 자막마다 화면 한 장씩을 jpg 로 남깁니다.
import { execFile } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import http from 'node:http';
import { tmpdir } from 'node:os'; import { extname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { promisify } from 'node:util';
import { launch, sleep } from '../covers/play/stage.mjs';

const LESSONS = { first: { lines: './lines.mjs', page: '/video.html', cover: '#title p{display:none}#title h1{top:92px!important;font-size:100px!important}', out: 'first-class-game' },
  deep: { lines: './deep/lines.mjs', page: '/deep/index.html', cover: '.blue h1{font-size:118px!important;margin-top:-60px}.blue .goal{font-size:42px!important}', out: 'deep-class' },
  workshop: { lines: './workshop/lines.mjs', page: '/workshop/index.html', cover: '.blue h1{font-size:118px!important}', out: 'game-workshop' } };
const [what, lesson = 'first', only] = process.argv.slice(2), { KEEP, LOOK } = process.env, L = LESSONS[lesson];
const { default: SCENES, LECTURES } = await import(L.lines), TABLES = await import('./deep/tables.mjs'), python = (...a) => promisify(execFile)(process.env.PYTHON || 'python', a);
const here = fileURLToPath(new URL('.', import.meta.url)), web = join(here, '../../frontend/public'), out = join(web, 'samples');
const [W, H, RATE] = [1280, 720, 48000];
// 화면 받기는 크롬 하나일 때 가장 빠릅니다(여유 있는 컴퓨터에서 초당 40장). 페이지의 시계를 빠르게 돌려 찍고 되돌립니다
// 장면마다 찍힌 장수가 나옵니다. 초당 20장이 안 되면 SPEED 를 1 이나 0.8 로 낮추세요
const FAST = LOOK ? 4 : Number(process.env.SPEED || 1.5);
fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(join(tmpdir(), 'ssam-sample-')), browser = await launch(), files = new Map();

// 게임 속 난수를 고정해 늘 같은 문제가 나오게 합니다
const seeded = (html, seed) => html.replace('<head>', `<head><style>@font-face{font-family:Pretendard;src:url(/fonts/PretendardVariable.woff2);font-weight:45 920}</style><script>{let s=${seed};Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const later=setTimeout;window.setTimeout=(f,ms)=>later(f,ms/${FAST})}</script>`);
const types = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
const server = http.createServer((q, s) => {
  const [path, find] = decodeURIComponent(q.url).split('?');
  if (q.method === 'POST') { const b = []; q.on('data', (x) => b.push(x)); q.on('end', () => { files.set(path, Buffer.concat(b)); s.end(); }); return; }
  s.setHeader('content-type', path === '/' ? 'text/html' : types[extname(path)] || 'application/octet-stream');
  if (path === '/') { s.end('<!doctype html>'); return; }
  if (files.has(path)) { s.end(files.get(path)); return; }
  const file = path.startsWith('/fonts/') ? join(web, path) : path === '/plan.webp' ? join(out, 'first-class-plan.webp') : join(here, path);
  try { const data = fs.readFileSync(file); s.end(/^\/(game|deep\/(quiz|check)|workshop\/(memory|order|bingo|track|escape))/.test(path) ? seeded(String(data).replace('TABLE\n', TABLES[new URLSearchParams(find).get('table') ?? 'space'] + '\n'), 25) : data); } catch { s.statusCode = 404; s.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const until = async (page, js) => { for (let i = 0; i < 200; i++) { if (await page.ev(`return !!(${js})`).catch(() => false)) return; await sleep(100); } throw Error('준비되지 않음: ' + js); };
const shoot = async (page, format, clip, quality = 88) => Buffer.from((await page.send('Page.captureScreenshot', { format, quality, captureBeyondViewport: true, clip: { scale: 1, ...clip } })).result.data, 'base64');

async function pdf() {
  const page = await browser.open(base + '/plan.html', { w: 794, h: 1123 });
  await until(page, 'document.querySelectorAll(".page").length===4'); await page.ev('await document.fonts.ready'); await sleep(300);
  if (process.env.CHECK) for (let i = 0; i < 4; i++) fs.writeFileSync(join(process.env.CHECK, `plan-${i + 1}.jpg`), await shoot(page, 'jpeg', { x: 0, y: Math.round(i * 1122.5), width: 794, height: 1123 }));
  const over = await page.ev(`return [...document.querySelectorAll('.page')].map((p,i)=>[i+1,p.scrollHeight-p.clientHeight, Math.round((p.querySelector('.foot').getBoundingClientRect().top-p.querySelector('.foot').previousElementSibling.getBoundingClientRect().bottom))])`);
  console.log('쪽 · 넘친 높이 · 아래 여백(px)', JSON.stringify(over)); if (over.some(([, a, b]) => a > 1 || b < 0)) throw Error('지도안이 쪽을 넘쳤습니다.');
  const file = await page.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, generateTaggedPDF: true });
  fs.writeFileSync(join(out, 'first-class-plan.pdf'), Buffer.from(file.result.data, 'base64'));
  fs.writeFileSync(join(out, 'first-class-plan.webp'), await shoot(page, 'webp', { x: 0, y: 0, width: 794, height: 1123, scale: 1.25 }));
}

// 글을 음성으로 바꾸고 앞뒤의 빈 소리를 잘라 냅니다 (48kHz, 16bit, 한 채널)
async function voices() {
  // 글이 같으면 만들어 둔 소리를 다시 씁니다
  const dir = KEEP || tmp, wav = (text) => join(dir, createHash('sha1').update(text).digest('hex').slice(0, 16) + '.wav');
  const list = Object.values(SCENES).flatMap(({ lines }) => lines.map(([text, spoken]) => ({ file: wav(spoken || text), text: spoken || text }))).filter(({ file }) => !fs.existsSync(file));
  if (list.length) { fs.writeFileSync(join(tmp, 'lines.json'), JSON.stringify(list)); await python(join(here, 'voice.py'), join(tmp, 'lines.json')); }
  return Object.fromEntries(Object.entries(SCENES).map(([name, { lines }]) => [name, lines.map(([text, spoken]) => {
    const raw = fs.readFileSync(wav(spoken || text)), at = raw.indexOf('data') + 8, pcm = new Int16Array(raw.buffer.slice(raw.byteOffset + at, raw.byteOffset + raw.length - ((raw.length - at) % 2)));
    let a = 0, b = pcm.length; while (a < b && Math.abs(pcm[a]) < 200) a++; while (b > a && Math.abs(pcm[b - 1]) < 200) b--;
    return pcm.subarray(Math.max(0, a - 960), Math.min(pcm.length, b + 2400));
  })]));
}

// 장면 하나를 녹화해 [시각(초, 8바이트) · 크기(4바이트) · jpg] 를 이어 적은 파일로 남깁니다
async function record({ name, times, length, end, frames: file }, levels) {
  if (only && !only.split(',').includes(name) && fs.existsSync(file)) return;
  const page = await browser.open(base + L.page, { w: W, h: H }), frames = [];
  await until(page, 'window.loaded'); await page.send('Animation.enable'); await page.send('Animation.setPlaybackRate', { playbackRate: FAST });
  await page.ev(`window.FAST=${FAST};await ready('${name}')`); await sleep(300);
  if (!LOOK) {
    page.on['Page.screencastFrame'] = ({ data, metadata, sessionId }) => { page.send('Page.screencastFrameAck', { sessionId }); frames.push([metadata.timestamp, Buffer.from(data, 'base64')]); };
    await page.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H }); await sleep(400);
  }
  const began = (await page.ev(`return go('${name}',${JSON.stringify(times)},${JSON.stringify(levels)},${end})`)) / 1000, check = async () => { const failed = await page.ev('return window.failed'); if (failed) throw Error(`${name}: ${failed}`); };
  if (LOOK) {
    for (const [i, t] of [...times.slice(1), end + .2].entries()) { const cue = times[i]; for (const [k, p] of [.5, .93].entries()) { await sleep(Math.max(0, (cue + (t - cue) * p) * 1000 / FAST - (Date.now() - began * 1000))); fs.writeFileSync(join(LOOK, `${name}-${i}${'ab'[k]}.jpg`), await shoot(page, 'jpeg', { x: 0, y: 0, width: W, height: H }, 80)); } }
    await sleep(300); await check(); await page.close(); return;
  }
  await sleep(length * 1000 / FAST + 150); await page.send('Page.stopScreencast'); await check();
  await page.close(); if (!frames.length) throw Error(`${name}: 화면을 받지 못했습니다`);
  // 시작 전에 받은 화면은 첫 장면(0초)으로 모으고, 1/25초 칸마다 한 장씩만 남깁니다
  const kept = []; for (const [at, buf] of frames) { const t = Math.max(0, (at - began) * FAST); if (t >= length - .02) break; if (!kept.length || t === 0) { kept[0] = [0, buf]; continue; } if (Math.floor(t * 25) > Math.floor(kept.at(-1)[0] * 25)) kept.push([t, buf]); else kept.at(-1)[1] = buf; }
  fs.writeFileSync(file, Buffer.concat(kept.flatMap(([t, b]) => { const h = Buffer.alloc(12); h.writeDoubleLE(t); h.writeUInt32LE(b.length, 8); return [h, b]; })));
  console.log(`${name} ${length}초 · 초당 ${(kept.length / length).toFixed(1)}장`);
}

async function video() {
  const GAP = .32, voice = await voices(), dir = KEEP || tmp;
  // 장면마다 자막이 바뀌는 시각을 말의 길이로 정합니다
  // 강의가 여럿이면(LECTURES) 장면의 step 마다 영상을 따로 만들고, 시각도 강의마다 0초부터 셉니다
  const films = (LECTURES ?? [0]).map((_, i) => ({ name: L.out + (LECTURES ? `-${i + 1}` : ''), length: 0 }));
  const plan = Object.keys(SCENES).map((name) => {
    const film = films[LECTURES ? SCENES[name].step - 1 : 0], from = film.length;
    let t = .55; const times = voice[name].map((pcm) => { const start = t; t += pcm.length / RATE + GAP; return start; });
    const scene = { name, times, end: +(t - GAP).toFixed(3), length: +(t + .35 + (SCENES[name].hold ?? 0)).toFixed(3), from, film, frames: join(dir, `${lesson}-${name}.frames`) }; film.length = +(from + scene.length).toFixed(3); return scene;
  });
  for (const f of films) f.sound = new Int16Array(Math.ceil(f.length * RATE));
  for (const { name, times, from: at, film } of plan) voice[name].forEach((pcm, i) => film.sound.set(pcm, Math.round((at + times[i]) * RATE)));
  // 입을 움직일 말소리 크기: 1/25초마다 0~1
  const level = (sound, at) => { let sum = 0; for (let k = 0; k < RATE / 25; k++) sum += ((sound[at + k] ?? 0) / 32768) ** 2; return +Math.min(1, Math.max(0, Math.sqrt(sum / (RATE / 25)) * 4.2 - .08)).toFixed(2); };
  const take = (s) => record(s, Array.from({ length: Math.ceil(s.length * 25) }, (_, k) => level(s.film.sound, Math.round((s.from + k / 25) * RATE))));
  if (LOOK) { const list = plan.filter(({ name }) => !only || only.split(',').includes(name)); await Promise.all([0, 1, 2, 3].map(async () => { for (let s; (s = list.shift());) await take(s); })); return; }
  for (const s of plan) if (what !== 'record' || only.split(',').includes(s.name)) await take(s);
  if (what === 'record') return;
  for (const f of films) {
    const file = join(out, f.name + '.mp4'); fs.writeFileSync(join(tmp, 'sound.pcm'), f.sound);
    fs.writeFileSync(join(tmp, 'plan.json'), JSON.stringify({ out: file, scenes: plan.filter((s) => s.film === f) }, (k, v) => (k === 'film' ? undefined : v)));
    await python(join(here, 'encode.py'), tmp);
    console.log(`${f.name} ${Math.floor(f.length / 60)}:${String(Math.floor(f.length % 60)).padStart(2, '0')} · ${(fs.statSync(file).size / 1e6).toFixed(1)}MB`);
  }
  await cover();
}

// 목록에 쓰는 그림: 첫 장면에서 자막 줄과 부제를 뺀 화면. 강의가 여럿이면 강의 이름 화면도 하나씩 남깁니다
async function cover() {
  const shots = [[Object.keys(SCENES)[0], L.out, L.cover], ...(LECTURES ?? []).map((_, i) => [`c${i + 1}`, `${L.out}-${i + 1}`, ''])];
  for (const [scene, name, css] of shots) {
    const page = await browser.open(base + L.page, { w: W, h: H }); await until(page, 'window.loaded');
    await page.ev(`document.head.insertAdjacentHTML('beforeend','<style>#cap{display:none}${css}#view{bottom:0!important}#cat{bottom:-20px!important;width:500px!important;right:30px!important}</style>');await ready('${scene}')`); await sleep(400);
    fs.writeFileSync(join(out, name + '.webp'), await shoot(page, 'webp', { x: 0, y: 0, width: W, height: H })); await page.close();
  }
}

try { await { pdf, video, cover, record: video }[what](); } finally { server.close(); await browser.quit(); fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(0);
