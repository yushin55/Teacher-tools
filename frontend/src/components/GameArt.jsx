import { useState } from 'react';
import { Link } from 'react-router-dom';
import { playersText } from '../utils/tools';
import '../styles/gameShelf.css';

export const series = ['vault','case','market','relay','signal','press','lab','council','orbit','coast','drawer','words','forge','robot','atoll','booth','marble','chain','riddle','choice','rhythm','teach','timeline','scale','rail','react','idiom','gap','cord','film','dive','court','portrait','sophist','forgery','liar','wheel','flask','strata','rink','auction','treaty','cipher','wilt','arrow','tipoff','alley','record','mosquito','forecast','rebut','purse','hire'];
export const shelfIds = ['whose-side', ...series.map(key => 'studio-' + key)];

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
