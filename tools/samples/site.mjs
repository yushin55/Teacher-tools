// 영상에 넣을 쌤메이드 화면을 찍습니다: node site.mjs http://localhost:5198 [first|deep]   deep 은 심화 강의의 '올린 게임 고치기' 화면
//   실제로 게임을 올리고 지우므로 연습용 서버(임시 DB)에서만 돌리세요. 누를 곳의 위치는 shots/site.json 에 적습니다.
import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { launch, sleep } from '../covers/play/stage.mjs';
const [site, lesson = 'first'] = process.argv.slice(2), here = fileURLToPath(new URL('.', import.meta.url)), spots = {};
if (!site) throw Error('연습용 서버 주소를 적어 주세요.');
if ((await (await fetch(site + '/api/health')).json()).storage === 'firestore') throw Error('실제 저장소에 연결된 서버입니다. 연습용 서버에서 돌려 주세요.');
const b = await launch(), p = await b.open('about:blank', { w: 1000, h: 562 });
const HELP = `const wait=async f=>{for(let i=0;i<100;i++){try{const r=f();if(r)return r}catch{}await new Promise(r=>setTimeout(r,100))}throw Error('없음 '+f)};
const set=(e,v)=>{Object.getOwnPropertyDescriptor(e.constructor.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}))};
const has=(t,q='button,a')=>[...document.querySelectorAll(q)].find(e=>e.textContent.trim().startsWith(t)&&e.getBoundingClientRect().width);`;
const ev = (js) => p.ev(HELP + js), go = async (u) => { await p.send('Page.navigate', { url: site + u }); await sleep(1300); };
// 찾을 곳: 이름 → 요소를 돌려주는 식. scroll 은 화면 맨 위에 둘 요소
async function shot(name, find = {}, scroll) {
  await ev(`document.querySelector('.to-top')?.remove();const s=${scroll || 'null'};window.scrollTo({top:s?s.getBoundingClientRect().top+scrollY-96:0,behavior:'instant'});await document.fonts.ready;await new Promise(r=>setTimeout(r,450))`);
  spots[name] = await ev(`const box=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};return {${Object.entries(find).map(([k, js]) => `${k}:box(await wait(()=>${js}))`).join(',')}}`);
  await p.send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 562, deviceScaleFactor: 2, mobile: false }); await sleep(250);
  const r = await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); fs.writeFileSync(`${here}shots/${name}.jpg`, Buffer.from(r.result.data, 'base64')); console.log(name, JSON.stringify(spots[name]));
}
const field = (t) => `document.querySelector('.upload__form [placeholder^="${t}"]')`, part = (n) => `document.querySelectorAll('.upload__form fieldset')[${n}]`;
const review = `document.querySelector('.review')`, pick = (file, html) => ev(`const d=new DataTransfer();d.items.add(new File([${JSON.stringify(html)}],'${file}.html',{type:'text/html'}));const f=await wait(()=>document.querySelector('.file-drop input'));f.files=d.files;f.dispatchEvent(new Event('change',{bubbles:true}));await wait(()=>document.querySelector('.file-drop strong').textContent.includes('${file}'))`);
async function first() {
await go('/main'); await shot('site-main', { menu: `has('게임 수업','header a')` });
await shot('site-shelf', { go: `document.querySelector('.shelf-upload')` }, `document.querySelector('#archive')`);
await go('/upload'); await shot('site-file', { drop: `document.querySelector('.file-drop')` }, part(0));
await pick('구구단', fs.readFileSync(here + 'game2.html', 'utf8'));
await shot('site-picked', { drop: `document.querySelector('.file-drop')` }, part(0));
await ev(`set(${field('예: 분수 카드')},'구구단 7단과 8단');set(${field('어떤 수업')},'전자칠판에서 함께 푸는 구구단 열 문제. 틀리면 정답을 보여 줍니다.');set(${field('예: 2')},'1');set(${field('예: 30')},'30');set(${field('예: 15')},'10')`);
await shot('site-info', { title: field('예: 분수 카드'), desc: field('어떤 수업'), people: field('예: 2') }, part(1));
await ev(`const s=${part(2)};s.querySelector('details').open=true;await new Promise(r=>setTimeout(r,100));has('수학','.upload__form button').click();await new Promise(r=>setTimeout(r,100));has('국어','.upload__form button').click()`);
await shot('site-subject', { level: `has('초등','.upload__form button')`, subject: `has('수학','.upload__form button')` }, part(2));
await ev(`set(${field('예: 햇살반')},'쌤냥이');${part(4)}.querySelectorAll('input[type=checkbox]')[1].click()`);
const last = part(4); await shot('site-name', { name: field('예: 햇살반'), source: `${last}.querySelectorAll('.check')[1]`, check: `has('공개 전 점검하기')` }, last);
await ev(`has('공개 전 점검하기').click();await wait(()=>document.querySelector('.upload__form .review'))`);
await shot('site-check', { review: `document.querySelector('.review')`, send: `[...document.querySelectorAll('.upload__actions button')].at(-1)` }, `document.querySelector('.review')`);
await ev(`[...document.querySelectorAll('.upload__actions button')].at(-1).click();await wait(()=>has('실행해 보기'))`);
await shot('site-done', { run: `has('실행해 보기')` });
await go('/main'); await ev(`(await wait(()=>[...document.querySelectorAll('a,article,li')].filter(e=>e.textContent.includes('구구단 7단과 8단')).at(-1)))`);
await shot('site-list', { card: `[...document.querySelectorAll('article,li,.card,a')].filter(e=>e.textContent.includes('구구단 7단과 8단')&&e.getBoundingClientRect().height>120).at(-1)` }, `[...document.querySelectorAll('article,li,.card,a')].filter(e=>e.textContent.includes('구구단 7단과 8단')&&e.getBoundingClientRect().height>120).at(-1)`);
}
// 태양계 퀴즈를 올려 두고, 내 보관함에서 새 파일로 바꾸는 과정
async function deep() {
  const { space } = await import('./deep/tables.mjs'), quiz = fs.readFileSync(here + 'deep/quiz.html', 'utf8').replace('TABLE\n', space + '\n'), save = `[...document.querySelectorAll('.upload__actions button')].at(-1)`;
  await go('/upload'); await pick('태양계퀴즈', quiz);
  await ev(`set(${field('예: 분수 카드')},'모둠 대항 태양계 퀴즈');set(${field('어떤 수업')},'모둠 네 팀이 돌아가며 푸는 태양계 문제 여덟 개. 틀리면 다음 모둠에게 기회가 갑니다.');set(${field('예: 2')},'4');set(${field('예: 30')},'30');set(${field('예: 15')},'10');const s=${part(2)};s.querySelector('details').open=true;await new Promise(r=>setTimeout(r,100));has('과학','.upload__form button').click();await new Promise(r=>setTimeout(r,100));has('국어','.upload__form button').click();set(${field('예: 햇살반')},'쌤냥이');${part(4)}.querySelectorAll('input[type=checkbox]')[1].click()`);
  await ev(`await new Promise(r=>setTimeout(r,200));has('공개 전 점검하기').click();await wait(()=>${review});${save}.click();await wait(()=>has('실행해 보기'))`);
  await go('/my'); await ev(`await wait(()=>has('수정','.my-item a'))`); await shot('site-mine', { title: `document.querySelector('.my-item')`, edit: `has('수정','.my-item a')` });
  await ev(`has('수정','.my-item a').click();await wait(()=>document.querySelector('.file-drop strong'))`); await sleep(500); await pick('태양계퀴즈', quiz.replace('LIMIT = 10', 'LIMIT = 15')); await shot('site-edit', { drop: `document.querySelector('.file-drop')` }, part(0));
  await ev(`const c=${part(4)}.querySelectorAll('input[type=checkbox]')[1];if(!c.checked)c.click();await new Promise(r=>setTimeout(r,200));has('공개 전 점검하기').click();await wait(()=>${review})`); await shot('site-recheck', { review, save }, review);
  await ev(`${save}.click();await wait(()=>has('실행해 보기'))`); await shot('site-saved', { run: `has('실행해 보기')` });
  const [id] = await ev(`return Object.keys(JSON.parse(localStorage['ssammade:mine']))`), html = await ev(`return JSON.stringify(await (await fetch('/api/tools/${id}/html')).json())`); console.log('같은 주소에서 새 파일로 바뀜:', html.includes('LIMIT = 15'));
  await go('/ai'); await shot('site-share', { menu: `has('AI 교육','header a')`, go: `has('영상·자료 올리기','.ai-head a')` });
}
await { first, deep }[lesson]();
await ev(`const [id,m]=Object.entries(JSON.parse(localStorage['ssammade:mine']||'{}'))[0]||[];if(id)await fetch('/api/tools/'+id,{method:'DELETE',headers:{'X-Edit-Token':m.token||m.editToken||m}})`).catch(() => {});
fs.writeFileSync(here + 'shots/site.json', JSON.stringify({ ...JSON.parse(fs.readFileSync(here + 'shots/site.json', 'utf8')), ...spots })); await b.quit(); process.exit(0);
