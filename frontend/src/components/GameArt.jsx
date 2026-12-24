import { useState } from 'react';
import { Link } from 'react-router-dom';
import { playersText } from '../utils/tools';
import '../styles/gameShelf.css';

export const series = ['vault','case','market','relay','signal','press','lab','council','orbit','coast','drawer','words','forge','robot','atoll','booth','marble','chain','riddle','choice','rhythm','teach'];
export const shelfIds = ['whose-side', ...series.map(key => 'studio-' + key)];

// 소개 영상과 랜딩의 교과 패널에서 쓰는 게임별 색.
//   bg 바탕, ink 선, paper 밝은 면, a·b 강조색
export const palettes = {
  vault:   { bg:'#e7b54e', ink:'#1f2a26', paper:'#f6efdf', a:'#c4473a', b:'#2f5f8f' },
  case:    { bg:'#e6d8bd', ink:'#2a2622', paper:'#f8f2e4', a:'#c4573a', b:'#3c5d7a' },
  market:  { bg:'#2f6b52', ink:'#173528', paper:'#f3ead6', a:'#e7b54e', b:'#d0573f' },
  relay:   { bg:'#6d5a96', ink:'#2b2140', paper:'#f3ecdf', a:'#d9644e', b:'#79acd9' },
  signal:  { bg:'#1f3a4a', ink:'#0f1f28', paper:'#f1e9d6', a:'#f0c35a', b:'#5fbfb2' },
  press:   { bg:'#ece2cc', ink:'#23201b', paper:'#fbf7ec', a:'#c0442f', b:'#8a7d66' },
  lab:     { bg:'#3f7f8c', ink:'#173a40', paper:'#f2ecdd', a:'#f0c35a', b:'#e58c6c' },
  council: { bg:'#c9684a', ink:'#3a1f16', paper:'#f6eddc', a:'#3f6b4f', b:'#e7b54e' },
  orbit:   { bg:'#23264a', ink:'#121430', paper:'#f1eadb', a:'#e8945a', b:'#a39ce6' },
  coast:   { bg:'#8fc0c4', ink:'#1f3d52', paper:'#f5efe1', a:'#e0703f', b:'#2f6f86' },
  drawer:  { bg:'#b98a55', ink:'#33231a', paper:'#f7efdd', a:'#c4573a', b:'#5d8a4f' },
  words:   { bg:'#a9cbb0', ink:'#20372c', paper:'#fbf6e8', a:'#e0703f', b:'#2f6b52' },
  forge:   { bg:'#3a3431', ink:'#1b1715', paper:'#f3e9d5', a:'#e8803f', b:'#8d8379' },
  robot:   { bg:'#33557a', ink:'#14263a', paper:'#f3ecdc', a:'#f0c35a', b:'#7fb0d0' },
  atoll:   { bg:'#7fc0bd', ink:'#1d4650', paper:'#f7eed6', a:'#d0573f', b:'#3f8f96' },
  booth:   { bg:'#e9a98a', ink:'#3d2320', paper:'#fbf3e2', a:'#c4473a', b:'#2f6f86' },
  marble:  { bg:'#c3bddc', ink:'#2c2745', paper:'#f7f3ea', a:'#c4473a', b:'#2f6fae' },
  choice:  { bg:'#c08a5b', ink:'#3a2416', paper:'#f6ecd4', a:'#8a3b2a', b:'#2f5f6f' },
  riddle:  { bg:'#7fb8a4', ink:'#173a33', paper:'#f4efe0', a:'#e7b54e', b:'#c4573a' },
  chain:   { bg:'#f0c987', ink:'#2b2a3a', paper:'#fdf6e6', a:'#c9503c', b:'#3f7f8c' },
  rhythm:  { bg:'#8a5aa8', ink:'#2a1838', paper:'#f7efe6', a:'#f0c35a', b:'#5fbfb2' },
  teach:   { bg:'#4f93b8', ink:'#142c3a', paper:'#f4eedd', a:'#e8803f', b:'#5d8a4f' },
};

// 그림은 두 가지입니다.
//   covers/games : tools/covers 의 3D 장면 (랜딩에서 씀, 고치는 방법은 tools/covers/render.mjs 위쪽 설명)
//   covers/play  : 게임을 실제로 진행하는 장면 캡처 (게임 목록·소개 창·추천 배너·소개 영상 표지, play 를 넘기면 씀, 다시 찍는 방법은 tools/covers/play/shot.mjs)
export function GameArt({ game, title, summary, plain = false, play = false }) {
  if (!series.includes(game)) return null;
  return <div className="game-art" aria-hidden="true">
    <img className="game-art__scene" src={`/covers/${play ? 'play' : 'games'}/${game}.webp`} alt="" width="1280" height="800" loading="lazy" decoding="async"/>
    {!plain && <span className="show-strip">{title}{summary && <small>{summary}</small>}</span>}
  </div>;
}

// 추천 게임 배너. 아래 진행선이 다 차면(gameShelf.css 의 --bill-time) 다음 게임으로 넘어갑니다.
export function MarqueeGame({ games, onIntro }) {
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const featured = games.filter(game => game.id.startsWith('studio-')).slice(0,4);
  const tool = featured[index] || featured[0];
  if (!tool) return null;
  const game = tool.id.slice(7);
  return <section className={'billboard feature-'+game+(stopped ? ' is-stopped' : '')} aria-label="추천 게임">
    <div className="container bill-content">
      <div className="bill-main">
        {/* 설명 길이가 달라도 배너 높이가 변하지 않게 네 게임을 겹쳐 두고 하나만 보입니다 */}
        <div className="bill-copies">
          {featured.map((item,i)=><div className={'bill-copy'+(item===tool ? ' is-on' : '')} key={item.id}>
            <div className="bill-tag">이번 주 추천 게임 · 0{i+1}</div>
            <h1>{item.title}</h1>
            <strong>{item.level} · {item.subject}　|　{[item.desc.split(' · ')[0], playersText(item), item.minutes && `약 ${item.minutes}분`].filter(Boolean).join(' · ')}</strong>
            <p>{item.desc.split('. ').slice(1).join('. ')}</p>
            <div className="bill-buttons">
              <Link className="btn btn--dark" to={'/arena/'+item.id.slice(7)}>게임 입장 →</Link>
              <button type="button" className="btn btn--line" aria-haspopup="dialog" onClick={()=>onIntro(item)}>게임 소개</button>
            </div>
          </div>)}
        </div>
        <div className="bill-art">
          <div className="bill-art__in" key={game}><GameArt game={game} plain play /></div>
          <button type="button" className="bill-stop" onClick={()=>setStopped(!stopped)}
            aria-label={stopped ? '추천 게임 자동 넘김 다시 시작' : '추천 게임 자동 넘김 멈춤'}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={stopped ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'}/></svg>
          </button>
        </div>
      </div>
      <div className="bill-switch">
        {featured.map((item,i)=><button key={item.id} aria-label={item.title+' 표지 보기'}
          aria-pressed={index===i} onClick={()=>setIndex(i)}>{index===i && <i onAnimationEnd={()=>setIndex((i+1)%featured.length)}/>}<span>0{i+1}</span>{item.title}</button>)}
      </div>
    </div>
  </section>;
}
