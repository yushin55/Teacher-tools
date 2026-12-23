// 게임 목록 표지(frontend/public/covers/play/*.webp) 캡처.
//   1) 게임 HTML 뽑기 (backend 폴더에서):
//      python -c "import sys;from app.strategy_games import build_games;[open(sys.argv[1]+'/'+k+'.html','w',encoding='utf-8').write(v) for k,v in build_games()[1].items()]" <html폴더>
//   2) 찍기 (이 폴더에서): FRAME=1 node shot.mjs <html폴더> ../../../frontend/public/covers/play all ./acts.mjs
//      하나만: 'all' 대신 studio-vault 처럼. 어떤 장면을 만들지는 acts.mjs 에서 게임마다 정합니다.
//   FRAME=1 이면 제목·설명을 숨기고 게임판을 1280×800 화면에 맞춰 키웁니다.

import { spawn } from 'node:child_process'; import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const [src, out, which = 'all', actFile] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const acts = actFile ? (await import(pathToFileURL(actFile).href)).default : {};
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', dir = mkdtempSync(join(tmpdir(), 'shot-'));
const proc = spawn(chrome, ['--headless=new', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise((r) => { let s = ''; proc.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) r(m[1]); }); });
const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const wait = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') console.log('오류', m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const m = await send('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }); if (m.result?.exceptionDetails) console.log('오류', m.result.exceptionDetails.exception?.description?.slice(0, 300)); return m.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +(process.env.W||1280), height: +(process.env.H||800), deviceScaleFactor: 1, mobile: false });
const names = which === 'all' ? readdirSync(src).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)) : which.split(',');
for (const n of names) {
  await send('Page.navigate', { url: pathToFileURL(join(src, n + '.html')).href }); await sleep(1200);
  const key = n.replace('studio-', ''); if (acts[key]) { const r = await ev(acts[key]); if (r) console.log(n, r); await sleep(700); }
  if (process.env.FRAME) await ev(`
  for(const s of ['header','#desc','details','#status'])document.querySelectorAll(s).forEach(e=>e.style.display='none');
  const m=document.querySelector('main'),sec=document.getElementById('stage');
  document.body.style.cssText+=';display:flex;align-items:center;justify-content:center;height:100vh;overflow:hidden';
  m.style.padding='0';m.style.width='860px';m.style.maxWidth='none';
  const r=sec.getBoundingClientRect(); const z=Math.min(1120/r.width,750/r.height,1.9); m.style.zoom=z;`);
  await sleep(300);
  const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 88 });
  writeFileSync(join(out, key + '.webp'), Buffer.from(shot.result.data, 'base64')); console.log('찍음', key);
}
proc.kill(); process.exit(0);
