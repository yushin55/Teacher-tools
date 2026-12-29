// 수업 도구 표지(frontend/public/covers/kit/*.webp) 찍기. 도구를 실제로 쓰는 화면입니다.
//   사이트를 띄운 뒤(npm run dev) 이 폴더에서: node kit.mjs http://localhost:5173 ../../../frontend/public/covers/kit [all 또는 seats,vote]
import fs from 'node:fs'; import { join } from 'node:path';
import { launch, sleep } from './stage.mjs';

const click = (text) => `{const b=[...document.querySelectorAll('.kt button')].find(e=>e.textContent.trim().startsWith('${text}'));if(!b)throw Error('없음 ${text}');b.click()}`;
const acts = {
  seats: { act: click('자리 바꾸기'), wait: 9000 },
  vote: { act: `const set=(e,v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}))};
    const f=[...document.querySelectorAll('.kt-stage input')];set(f[1]??f[0],'김하늘');set(f[2],'급식 순서를 바꾸겠습니다');set(f[3],'이바다');set(f[4],'체육 시간을 지키겠습니다');await sleep(300);
    ${click('종이 투표')}await sleep(900);const v=[...document.querySelectorAll('.kt-stage button')].filter(b=>b.textContent.trim()==='한 표');for(const i of [0,0,1,0,1,0,0,1,1,0,0,1,0]){v[i].click();await sleep(90)}`, wait: 1500, rect: [180, 0, 920] },
  picker: { wait: 1800 },
  ladder: { act: click('모두 출발'), wait: 3200 },
  teams: { act: click('모둠 나누기'), wait: 8000 },
  wheel: { wait: 800 },
  timer: { act: click('불 붙이기'), wait: 1500 },
  noise: { wait: 800 },
  score: { act: `const b=[...document.querySelectorAll('.kt-stage button')].filter(e=>e.textContent.trim()==='+1');for(const [i,n] of [7,4,9,5,8,3].entries())for(let k=0;k<n;k++){b[i].click();await sleep(25)}`, wait: 1200 },
};
const [base, out, which = 'all'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const browser = await launch();
await Promise.all((which === 'all' ? Object.keys(acts) : which.split(',')).map(async (key) => {
  const { act = '', wait, rect: [x, y, width] = [0, 0, 1280] } = acts[key];
  const page = await browser.open('about:blank', { w: 1280, h: 960 });
  await page.send('Page.navigate', { url: `${base}/kit/${key}` }); await sleep(3500);
  try { await page.ev(`const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));${click('설정 접기')}await sleep(500);${act}`); } catch (e) { console.log('!!', key, e.message); }
  await sleep(wait);
  await page.ev(`document.head.insertAdjacentHTML('beforeend','<style>.kt-action{visibility:hidden!important}</style>')`); await sleep(100);
  const top = await page.ev(`return document.querySelector('.kt-stage').getBoundingClientRect().top`);
  const shot = await page.send('Page.captureScreenshot', { format: 'webp', quality: 86, clip: { x, y: top + y, width, height: width * 0.625, scale: 1280 / width } });
  fs.writeFileSync(join(out, key + '.webp'), Buffer.from(shot.result.data, 'base64')); console.log('찍음', key); await page.close();
}));
await browser.quit(); process.exit(0);
