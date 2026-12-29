// 게임 표지 렌더링. 장면은 scenes*.js, 캐릭터와 조명은 kit.js 에 있습니다.
//   처음 한 번: npm install
//   전부 다시: npm run render            하나만: npm run render -- vault
//   수업 도구 표지: npm run render:kit   (장면은 scenesKit.js)
//   삼색 금고 게임 안의 3D 금고·열쇠: npm run render:vault   (장면은 scenesVault.js)
//   랜딩 네 단계 그림과 영상: npm run render:landing   (장면은 scenesLanding.js)
//   빠른 미리보기: node render.mjs preview vault,forge 16   (저장 폴더, 장면, 샘플 수)
// Chrome 을 화면 없이 띄워 그립니다. 설치 위치가 다르면 환경 변수 CHROME 에 경로를 넣으세요.
import { spawn } from 'node:child_process'; import { createServer } from 'node:http'; import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const film = process.argv.includes('--film'), layers = process.argv.includes('--layers'), [out, which = 'all', n = '96'] = process.argv.slice(2).filter((x) => !x.startsWith('--')), root = fileURLToPath(new URL('.', import.meta.url)); mkdirSync(out, { recursive: true });
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp', '.woff2': 'font/woff2' }, pub = fileURLToPath(new URL('../../frontend/public/', import.meta.url));
const srv = createServer((q, r) => { try { const u = decodeURIComponent(q.url.split('?')[0]), base = u.startsWith('/public/') ? pub : root, f = join(base, base === pub ? u.slice(8) : u); if (!f.startsWith(base)) throw 0; const data = readFileSync(f); r.writeHead(200, { 'content-type': types[extname(f)] || 'text/plain' }); r.end(data); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', dir = mkdtempSync(join(tmpdir(), 'cover-'));
const proc = spawn(chrome, ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--remote-debugging-port=0', `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const port = await new Promise((r) => { let s = ''; proc.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) r(m[1]); }); });
const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
let id = 0; const wait = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') console.log('오류', m.params.exceptionDetails.exception?.description?.slice(0, 500)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.log('콘솔', JSON.stringify(m.params.args).slice(0, 500)); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => { const m = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (m.result?.exceptionDetails) { console.log('오류', m.result.exceptionDetails.exception?.description?.slice(0, 600)); return undefined; } return m.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/page.html` });
for (let i = 0; i < 60 && !(await ev('window.ready')); i++) await new Promise((r) => setTimeout(r, 200));
const all = JSON.parse(await ev(`JSON.stringify((${{ kit: 'window.kitNames', vault3d: 'window.vault3dNames', landing: 'window.landingNames' }[which] ?? 'window.names'})||[])`) || '[]');
for (const s of ['all', 'kit', 'vault3d', 'landing'].includes(which) ? all : which.split(',')) { const t = Date.now(), u = await ev(`${film ? 'film' : layers ? 'layers' : 'shoot'}(${JSON.stringify(s)},{N:${+n}})`); if (!u) continue; if (layers) { for (const [k, v] of Object.entries(JSON.parse(u))) { const b = Buffer.from(v.split(',')[1], 'base64'); writeFileSync(join(out, s + k + '.webp'), b); console.log(s + k, Math.round(b.length / 1024) + 'KB', Date.now() - t + 'ms'); } continue; } const b = Buffer.from(u.split(',')[1], 'base64'); writeFileSync(join(out, s + (film ? '.mp4' : '.webp')), b); console.log(s, Math.round(b.length / 1024) + 'KB', Date.now() - t + 'ms'); }
proc.kill(); srv.close(); process.exit(0);
