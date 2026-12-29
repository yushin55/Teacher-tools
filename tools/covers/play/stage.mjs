// 실제 게임 화면을 여는 공통 부분. shot.mjs(표지)와 record.mjs(소개 영상)가 함께 씁니다.
//   교실 화면과 똑같은 배치(classroomFrame)로 열고, 난수를 고정해 늘 같은 문제가 나오게 합니다.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { classroomFrame } from '../../../frontend/src/arena/classroomFrame.js';

const FONT = new URL('../../../frontend/public/fonts/', import.meta.url);
// 실제 사이트에서는 실행 페이지가 글꼴을 넘겨줍니다. 여기서는 같은 파일을 직접 넣습니다
export const FONTS = '<style>' + [['Pretendard', 'PretendardVariable.woff2', '100 900'], ['Noto Serif KR', 'NotoSerifKR.woff2', '700'], ['Overpass', 'Overpass.woff2', '800'],
  ['STIX Two Text', 'STIXTwoText.woff2', '600'], ['STIX Two Text', 'STIXTwoTextItalic.woff2', '600', 'italic']].map(([name, file, weight, style = 'normal']) =>
  `@font-face{font-family:"${name}";font-weight:${weight};font-style:${style};src:url(${new URL(file, FONT).href})}`).join('') + '</style>';
// 소개 영상은 교실에서 보는 화면 그대로 찍습니다. 자막은 영상 아래에 따로 있습니다.
export const CLIP = 'header{visibility:visible!important}#next{visibility:hidden}.is-pop .oc-go{display:none!important}';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BROWSERS = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'];

// 게임 안의 버튼을 누르는 짧은 이름들. 눌리는 곳에 손가락 모양 표시가 따라갑니다.
// slow 는 느리게 찍기 배율입니다. 화면 받기가 느린 컴퓨터에서도 움직임이 끊기지 않게, 페이지의 시계를 늦추고 나중에 되돌립니다.
const HELPERS = `<script>
window.ssamSkipIntro=true;
(()=>{const k=SLOW;if(k===1)return;const t=setTimeout,i=setInterval,n=performance.now.bind(performance),d=Date.now;const z=n(),y=d();
window.setTimeout=(f,ms=0,...a)=>t(f,ms*k,...a);window.setInterval=(f,ms=0,...a)=>i(f,ms*k,...a);performance.now=()=>z+(n()-z)/k;Date.now=()=>y+(d()-y)/k;})();
(()=>{let s=SEED>>>0;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const el=q=>typeof q==='string'?document.querySelector(q):q;
const hand=()=>{let h=document.getElementById('rec-hand');if(!h&&POINTER){h=document.createElement('div');h.id='rec-hand';h.innerHTML='<svg viewBox="0 0 24 24" width="46" height="46"><path d="M5 2.5 19.5 12l-6.4 1.3 3.6 6.9-3 1.6-3.6-7L5 19.3z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg><i></i>';document.documentElement.append(h);}return h;};
const point=async q=>{const e=el(q);if(!e)throw Error('없음 '+q);const h=hand();if(h){const b=e.getBoundingClientRect();h.style.opacity=1;h.style.transform='translate('+(b.left+b.width*.55)+'px,'+(b.top+b.height*.62)+'px)';await sleep(480);}return e;};
const tap=async q=>{const e=await point(q);const h=hand();if(h){h.classList.remove('hit');void h.offsetWidth;h.classList.add('hit');await sleep(120);}if(e.disabled)throw Error('못 누름 '+q);e.click();await sleep(140);};
const away=()=>{const h=hand();if(h)h.style.opacity=0;};
const txt=t=>[...document.querySelectorAll('#stage *')].filter(e=>e.textContent.includes(t)&&e.getBoundingClientRect().width).pop();
const write=async w=>{const i=await point('#word');i.focus();i.value='';for(const c of w){i.value+=c;i.dispatchEvent(new Event('input',{bubbles:true}));await sleep(90);}await sleep(150);};
const d=(n,i)=>'[data-'+n+'="'+i+'"]';
</script><style>
#rec-hand{position:fixed;left:0;top:0;z-index:99999;pointer-events:none;opacity:0;transform:translate(1180px,560px);transition:transform .45s cubic-bezier(.3,.7,.2,1),opacity .3s;filter:drop-shadow(0 3px 5px #000a)}
#rec-hand i{position:absolute;left:-18px;top:-18px;width:44px;height:44px;border-radius:50%;border:4px solid #ffd76a;opacity:0}
#rec-hand.hit i{animation:rec-hit .45s ease-out}@keyframes rec-hit{0%{opacity:1;scale:.3}100%{opacity:0;scale:1.5}}
header{visibility:hidden}HIDE</style>`;

export async function launch() {
  const exe = BROWSERS.find((p) => p && fs.existsSync(p));
  const prof = fs.mkdtempSync(join(tmpdir(), 'ssam-shot-'));
  const proc = spawn(exe, ['--headless=new', '--hide-scrollbars', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', '--remote-debugging-port=0', '--disable-gpu', `--user-data-dir=${prof}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await new Promise((r, no) => { let s = ''; proc.stderr.on('data', (x) => { s += x; const m = s.match(/ws:\/\/127\.0\.0\.1:(\d+)/); if (m) r(m[1]); }); proc.on('exit', () => no(new Error('브라우저가 뜨지 않았습니다.'))); });

  async function open(url, { w = 1280, h = 720 } = {}) {
    const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
    const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let id = 0; const wait = new Map(), on = {};
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); } else on[m.method]?.(m.params);
      if (m.method === 'Runtime.exceptionThrown') console.log('!! 화면 오류', m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (js) => {
      const m = await send('Runtime.evaluate', { expression: `(async()=>{${js}\n})()`, awaitPromise: true, returnByValue: true });
      if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description?.slice(0, 300));
      return m.result?.result?.value;
    };
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url });
    const close = async () => { ws.close(); await fetch(`http://127.0.0.1:${port}/json/close/${tab.id}`).catch(() => {}); };
    return { send, ev, on, close };
  }

  // 게임 한 판. dir 에는 backend 에서 뽑은 <게임>.html 이 들어 있습니다.
  async function game(dir, key, { seed = 1, pointer = true, hide = '', slow = 1, ...size } = {}) {
    const html = classroomFrame(fs.readFileSync(join(dir, key + '.html'), 'utf8'))
      .replace('<head>', () => '<head>' + FONTS + HELPERS.replace('SEED', seed).replace('SLOW', slow).replaceAll('POINTER', pointer).replace('HIDE', hide));
    const file = join(prof, `${key}-${Math.random().toString(36).slice(2)}.html`); fs.writeFileSync(file, html);
    const page = await open(pathToFileURL(file).href, size);
    if (slow !== 1) { await page.send('Animation.enable'); await page.send('Animation.setPlaybackRate', { playbackRate: 1 / slow }); }
    await sleep(900 * slow);
    return page;
  }
  const quit = async () => { proc.removeAllListeners('exit'); proc.kill(); await sleep(400); try { fs.rmSync(prof, { recursive: true, force: true }); } catch { /* 브라우저가 늦게 닫히면 임시 폴더에 남습니다 */ } };
  return { open, game, quit, prof };
}
