// 게임 소개 영상(frontend/public/covers/clips/<게임>.mp4) 녹화.
//   1) 게임 HTML 뽑기: shot.mjs 맨 위 설명과 같습니다.
//   2) tools/covers 에서 npm install (영상 파일로 묶는 mp4-muxer)
//   3) 이 폴더에서: node record.mjs <html폴더> [all 또는 vault,case]
//   clips.mjs 의 동작을 실제로 플레이하며 화면을 받아 H.264 로 묶고,
//   동작마다 시작·끝 시각을 frontend/src/arena/rulesClips.js 에 적습니다. 자막은 rulesScripts.js 에 있습니다.
//   CHECK=<폴더> 를 주면 동작마다 마지막 화면을 jpg 로도 남깁니다.
import fs from 'node:fs'; import http from 'node:http'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
import { launch, sleep } from './stage.mjs';
import clips from './clips.mjs';

const [src, which = 'all'] = process.argv.slice(2);
const OUT = resolve('../../../frontend/public/covers/clips'), LIST = resolve('../../../frontend/src/arena/rulesClips.js');
const SLOW = +(process.env.SLOW || 3);
const [W, H] = [1440, 810], RATE = +(process.env.RATE || 450000);
fs.mkdirSync(OUT, { recursive: true });
if (process.env.CHECK) fs.mkdirSync(process.env.CHECK, { recursive: true });
const keys = which === 'all' ? Object.keys(clips) : which.split(',');
const browser = await launch();
setTimeout(() => { console.log('!! 시간 초과'); browser.quit().then(() => process.exit(1)); }, 200000 * keys.length).unref();

// 받은 화면(jpg)을 시각에 맞춰 H.264 로 바꾸는 페이지. WebCodecs 는 파일 주소에서 막혀 있어 잠깐 서버를 엽니다.
const shots = {};
const server = http.createServer((q, s) => {
  if (q.url === '/muxer.js') { s.setHeader('content-type', 'text/javascript'); return s.end(fs.readFileSync('../node_modules/mp4-muxer/build/mp4-muxer.mjs')); }
  const m = q.url.match(/^\/f\/(\w+)\/(\d+)$/); if (m) return s.end(shots[m[1]][+m[2]]);
  if (q.method === 'POST') { const b = []; q.on('data', (x) => b.push(x)); q.on('end', () => { fs.writeFileSync(join(OUT, q.url.slice(5) + '.mp4'), Buffer.concat(b)); s.end('ok'); }); return undefined; }
  s.setHeader('content-type', 'text/html'); return s.end('<!doctype html>');
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

async function encode(key, times, cuts, end) {
  const page = await browser.open(base); await sleep(300);
  const starts = cuts.map((c) => c[0]);
  const size = await page.ev(`
    const {Muxer,ArrayBufferTarget}=await import('/muxer.js');
    const target=new ArrayBufferTarget(),mux=new Muxer({target,fastStart:'in-memory',firstTimestampBehavior:'offset',video:{codec:'avc',width:${W},height:${H}}});
    let bad;const enc=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>bad=e});
    enc.configure({codec:'avc1.640028',width:${W},height:${H},bitrate:${RATE},framerate:25,latencyMode:'quality',hardwareAcceleration:'prefer-software'});
    const times=${JSON.stringify(times)},starts=${JSON.stringify(starts)};let cut=0;
    for(let i=0;i<times.length;i++){
      const img=await createImageBitmap(await (await fetch('/f/${key}/'+i)).blob());
      const f=new VideoFrame(img,{timestamp:Math.round(times[i]*1e6),duration:Math.round(((times[i+1]??${end})-times[i])*1e6)});
      const keyFrame=i===0||(cut<starts.length&&times[i]>=starts[cut]);while(cut<starts.length&&times[i]>=starts[cut])cut++;
      enc.encode(f,{keyFrame});f.close();img.close();if(enc.encodeQueueSize>8)await new Promise(r=>setTimeout(r,10));if(bad)throw bad;
    }
    await enc.flush();if(bad)throw bad;mux.finalize();
    await fetch('/out/${key}',{method:'POST',body:target.buffer});return target.buffer.byteLength;`);
  await page.close(); return size;
}

async function record(key) {
  const { seed, beats, w = W } = clips[key];
  const page = await browser.game(resolve(src), key, { seed, slow: SLOW, w, hide: `#next${key === 'vault' ? '' : ',.outcome'}{visibility:hidden}`, h: Math.round((w * 9) / 16) });
  const frames = []; let last = null, t0 = null;
  page.on['Page.screencastFrame'] = ({ data, metadata, sessionId }) => { page.send('Page.screencastFrameAck', { sessionId }); frames.push([metadata.timestamp, last = Buffer.from(data, 'base64')]); };
  await page.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H });
  while (!last) await sleep(20);
  t0 = Date.now() / 1000; const cuts = [];
  for (const [i, { js, wait }] of beats.entries()) {
    const from = (Date.now() / 1000 - t0) / SLOW;
    try { await page.ev(js); } catch (e) { console.log(`!! ${key} ${i + 1}번째 동작`, e.message); }
    await sleep(wait * SLOW); cuts.push([from, (Date.now() / 1000 - t0) / SLOW]);
    if (process.env.CHECK) fs.writeFileSync(join(process.env.CHECK, `${key}-${i + 1}.jpg`), last);
  }
  await page.send('Page.stopScreencast'); await page.close();
  // 녹화를 시작하기 전에 받은 화면은 첫 장면(0초)으로 모으고, 1초에 22장이 넘으면 덜어 냅니다
  const end = cuts.at(-1)[1];   // 마지막 동작이 끝난 뒤에 들어온 화면은 버립니다
  const kept = []; for (const [at, buf] of frames) { const t = Math.max(0, (at - t0) / SLOW); if (t >= end) break; if (kept.length && t - kept.at(-1)[0] < 0.045) { if (t === 0) kept[0] = [0, buf]; continue; } kept.push([kept.length ? t : 0, buf]); }
  if (end - kept.at(-1)[0] > 0.1) kept.push([end - 0.05, kept.at(-1)[1]]);   // 마지막 장면을 끝까지 붙잡아 둡니다
  shots[key] = kept.map((f) => f[1]);
  const began = Date.now(); const size = await encode(key, kept.map((f) => f[0]), cuts, end); delete shots[key];
  console.log(`${key}: ${end.toFixed(1)}초 · ${kept.length}장 · ${Math.round(size / 1024)}KB (묶는 데 ${Math.round((Date.now() - began) / 1000)}초)`);
  return cuts.map((c) => c.map((x) => +x.toFixed(2)));
}

const done = {};
for (const key of keys) done[key] = await record(key);   // 한 번에 하나씩 찍어야 움직임이 끊기지 않습니다
const old = fs.existsSync(LIST) ? (await import(pathToFileURL(LIST).href)).default : {};
const list = Object.fromEntries(Object.keys(clips).filter((k) => done[k] || old[k]).map((k) => [k, done[k] || old[k]]));
fs.writeFileSync(LIST, '// tools/covers/play/record.mjs 가 만듭니다. 소개 영상 토막마다 [시작, 끝] (초)\nexport default {\n' + Object.entries(list).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n') + '\n};\n');
server.close(); await browser.quit(); process.exit(0);
