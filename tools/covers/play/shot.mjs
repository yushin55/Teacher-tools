// 게임 목록 표지(frontend/public/covers/play/*.webp) 찍기.
//   1) 게임 HTML 뽑기 (backend 폴더에서):
//      python -c "import sys,random;random.seed(7);from app.strategy_games import build_games;[open(sys.argv[1]+'/'+k[7:]+'.html','w',encoding='utf-8').write(v) for k,v in build_games()[1].items()]" <html폴더>
//      random.seed(7) 로 늘 같은 문제가 나오게 합니다. 표지·소개 영상·랜딩 문구가 이 문제들과 짝입니다.
//   2) 이 폴더에서: node shot.mjs <html폴더> ../../../frontend/public/covers/play [all 또는 vault,case]
//   어떤 순간의 어디를 담을지는 acts.mjs 에서 게임마다 정합니다. WHOLE=1 을 주면 자리를 고르기 좋게 화면 전체를 찍습니다. 크롬이 다른 곳에 있으면 CHROME 에 경로를 넣습니다.
import fs from 'node:fs'; import { join, resolve } from 'node:path';
import { launch, sleep } from './stage.mjs';
import acts from './acts.mjs';

const [src, out, which = 'all'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const browser = await launch();
for (const key of which === 'all' ? Object.keys(acts) : which.split(',')) {
  const { seed = 1, act = '', wait = 900, rect } = acts[key];
  const [x, y, width] = process.env.WHOLE ? [0, 0, 1440] : rect;
  const page = await browser.game(resolve(src), key, { seed, w: 1440, h: 900, pointer: false,
    hide: 'header,.ask,.dock,.dock *,.outcome,.outcome *{visibility:hidden!important}' });
  try { await page.ev(act); } catch (e) { console.log('!!', key, e.message); }
  await sleep(wait);
  const clip = { x, y, width, height: width * 0.625, scale: 1280 / width };
  const shot = await page.send('Page.captureScreenshot', { format: 'webp', quality: 86, clip });
  fs.writeFileSync(join(out, key + '.webp'), Buffer.from(shot.result.data, 'base64')); console.log('찍음', key); await page.close();
}
await browser.quit(); process.exit(0);
