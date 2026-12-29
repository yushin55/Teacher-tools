import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameArt } from '../components/GameArt';
import { catalog } from './Games';
import { buildScenes, clipOf } from './rulesScripts';
import './rulesVideo.css';

// 게임 소개 영상.
//   실제로 게임을 하는 녹화 화면 아래에 자막을 놓아, 게임 방법을 1분 안팎으로 보여 줍니다. 자막은 녹화를 가리지 않습니다.
//   자막 한 줄마다 녹화의 한 토막만 재생하고, 말이 더 길면 마지막 화면에서 기다립니다.
//   소리를 켜면 브라우저 음성(한국어)이 자막을 읽고, 음성이 없으면 자막만 시간에 맞춰 넘어갑니다.
//   색은 게임판과 같습니다(palette.css).

const lineSeconds = (text) => Math.min(9, Math.max(3, text.length * 0.13 + 1));
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function koreanVoice() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  return window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('ko')) || null;
}

function usePlayer(scenes, sound) {
  const flat = useMemo(() => scenes.flatMap((scene, s) => scene.lines.map((text, l) => ({ s, l, text, dur: lineSeconds(text) }))), [scenes]);
  const total = useMemo(() => flat.reduce((sum, x) => sum + x.dur, 0), [flat]);
  const [status, setStatus] = useState('poster'); // poster · playing · paused · ended
  const [k, setK] = useState(0);
  const [t, setT] = useState(0);
  const speech = useRef({ speaking: false, doneAt: null });
  const tRef = useRef(0);
  tRef.current = t;

  const stopVoice = () => window.speechSynthesis?.cancel();

  // 자막 한 줄을 읽습니다. 끝난 시점을 기록해 두면 다음 줄로 넘어갈 때 씁니다.
  const speak = useCallback((text) => {
    const voice = sound && koreanVoice();
    speech.current = { speaking: false, doneAt: null };
    if (!voice) return;
    stopVoice();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = 1.06;
    u.onstart = () => { speech.current.speaking = true; };
    u.onend = () => { speech.current = { speaking: false, doneAt: tRef.current }; };
    // 음성이 실패하면 그 줄은 자막 시간에 맞춰 넘어갑니다.
    u.onerror = () => { speech.current = { speaking: false, doneAt: null, failed: true }; };
    speech.current.speaking = true;
    window.speechSynthesis.speak(u);
  }, [sound]);

  useEffect(() => {
    if (status !== 'playing') return undefined;
    speak(flat[k].text);
    return stopVoice;
  }, [status, k, flat, speak]);

  useEffect(() => {
    if (status !== 'playing') return undefined;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000; last = now;
      const next = tRef.current + dt;
      const { dur } = flat[k];
      const { speaking, doneAt, failed } = speech.current;
      const voiced = sound && koreanVoice() && !failed;
      // 음성이 끝난 뒤 잠깐 쉬고 넘어가되, 너무 일찍 끝난 음성(엔진 오류 등)은 자막 시간의 60%까지는 기다립니다.
      const finished = voiced
        ? (!speaking && doneAt !== null && next >= Math.max(dur * 0.6, doneAt + 0.45)) || next >= dur * 2.4
        : next >= dur;
      if (finished) {
        if (k + 1 >= flat.length) { setStatus('ended'); setT(0); return; }
        setK(k + 1); setT(0);
      } else setT(next);
    }, 80);
    return () => clearInterval(id);
  }, [status, k, flat, sound]);

  useEffect(() => stopVoice, []);

  const before = flat.slice(0, k).reduce((sum, x) => sum + x.dur, 0);
  const current = flat[k] || flat[0];
  const sceneStart = flat.findIndex((x) => x.s === current.s);
  const sceneTime = flat.slice(sceneStart, k).reduce((sum, x) => sum + x.dur, 0) + t;
  const sceneStarts = scenes.map((_, s) => flat.findIndex((x) => x.s === s));
  const sceneDur = scenes.map((_, s) => flat.filter((x) => x.s === s).reduce((sum, x) => sum + x.dur, 0));

  return {
    status, scene: current.s, line: current.l, text: current.text, t, sceneTime,
    elapsed: status === 'ended' ? total : before + Math.min(t, current.dur), total, sceneStarts, sceneDur,
    play: () => { setStatus('playing'); },
    pause: () => { stopVoice(); setStatus('paused'); },
    restart: () => { stopVoice(); setK(0); setT(0); setStatus('playing'); },
    goScene: (s) => {
      if (s < 0) s = 0;
      if (s >= scenes.length) { stopVoice(); setStatus('ended'); return; }
      stopVoice(); setK(sceneStarts[s]); setT(0); setStatus('playing');
    },
    skip: () => { stopVoice(); setStatus('ended'); },
  };
}

// 자막 on 번째 줄이 시작되고 after 초가 지났는지
const reached = (line, t, on = 0, after = 0) => line > on || (line === on && t >= after);

const ICONS = {
  prev: 'M6 5h2v14H6zM20 5v14L9 12z',
  next: 'M16 5h2v14h-2zM4 5v14l11-7z',
  play: 'M8 5v14l11-7z',
  pause: 'M7 5h4v14H7zM13 5h4v14h-4z',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12',
  mute: 'M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
};
function Icon({ name }) {
  const stroke = ['sound', 'mute', 'full'].includes(name);
  return <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={ICONS[name]} fill={stroke ? 'none' : 'currentColor'}
    stroke={stroke ? 'currentColor' : 'none'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

// 실제 플레이 녹화. cut 이 없는 장면(표지·참가 방법 등)에서는 숨겨 두고 미리 받아 둡니다.
function Clip({ game, cut, playing }) {
  const video = useRef(null);
  const [failed, setFailed] = useState(false);
  const from = cut?.from, to = cut?.to;
  const still = reduced();

  // 새 토막으로 옮깁니다. 바로 이어지는 토막이면 건너뛰지 않고 그대로 재생합니다.
  useEffect(() => {
    const v = video.current;
    if (!v || from === undefined) return undefined;
    const move = () => {
      const at = still ? to - 0.1 : from;
      if (still || Math.abs(v.currentTime - from) > 0.3) v.currentTime = at;
    };
    if (v.readyState >= 1) { move(); return undefined; }
    v.addEventListener('loadedmetadata', move, { once: true });
    return () => v.removeEventListener('loadedmetadata', move);
  }, [from, to, still]);

  useEffect(() => {
    const v = video.current;
    if (!v) return undefined;
    if (!playing || from === undefined || still) { v.pause(); return undefined; }
    v.play().catch(() => {});
    const id = setInterval(() => {
      if (!v.seeking && v.currentTime >= to - 0.08) { v.pause(); clearInterval(id); }
    }, 40);
    return () => clearInterval(id);
  }, [playing, from, to, still]);

  return (
    <div className={`rv-clip ${cut ? '' : 'is-off'}`} aria-hidden="true">
      {failed
        ? <GameArt game={game} plain play />
        : <video ref={video} src={clipOf(game)} muted playsInline preload="auto" onError={() => setFailed(true)} />}
    </div>
  );
}

function Art({ block, line, t, sceneTime }) {
  switch (block.kind) {
    case 'join':
      return (
        <div className="rv-join">
          <svg viewBox="0 0 21 21" className="rv-join__qr" aria-hidden="true">
            {Array.from({ length: 21 * 21 }, (_, i) => {
              const x = i % 21, y = Math.floor(i / 21);
              const finder = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7;
              const inF = finder(0, 0) || finder(14, 0) || finder(0, 14);
              const ring = inF && (() => { const ax = x < 7 ? 0 : 14, ay = y < 7 ? 0 : 14; const dx = x - ax, dy = y - ay; return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); })();
              const on = inF ? ring : ((x * 7 + y * 13 + x * y) % 5 < 2);
              return on ? <rect key={i} x={x} y={y} width="1.02" height="1.02" /> : null;
            })}
          </svg>
          <div className="rv-join__code">참가 코드<b>482 913</b></div>
          <ul>{['1모둠', '2모둠', '3모둠', '4모둠'].map((name, i) =>
            <li key={name} className={reached(line, t, i < 2 ? 0 : 1, i < 2 ? 1.6 + i * 1.1 : (i - 2) * 1.1 + 0.4) ? '' : 'is-off'}>{name}</li>)}</ul>
        </div>
      );
    case 'chips':
      return (
        <ul className="rv-list">
          {block.items.map((item, i) => (
            <li key={i} className={reached(line, t, item.on, item.after) ? '' : 'is-off'}>{item.t}{item.a && <b>{item.a}</b>}</li>
          ))}
        </ul>
      );
    case 'round': {
      const left = Math.max(0, 90 - Math.floor(sceneTime * 5));
      const revealed = line >= 2;
      return (
        <div className="rv-round">
          <div className="rv-phone">
            <b>{clock(left)}</b>
            <div>{[0, 1, 2, 3].map((i) => <i key={i} className={i === 1 && (t > 1.2 || line > 0) ? 'is-pick' : ''} />)}</div>
            <span>{reached(line, t, 0, 2.6) ? '제출했습니다' : '제출하기'}</span>
          </div>
          <ul className="rv-list">
            {[['2모둠', 10, 20], ['4모둠', 8, 18], ['1모둠', 10, 16], ['3모둠', 0, 8]].map(([name, gain, sum], i) => (
              <li key={name}>{name}<span>{revealed ? `+${gain}점` : reached(line, t, 0, 1 + i * 0.5) ? '제출함' : '생각 중'}</span><b>{revealed ? sum : sum - gain}</b></li>
            ))}
          </ul>
        </div>
      );
    }
    case 'talk':
      return <p className="rv-talk">{block.text}</p>;
    default:
      return null;
  }
}

export default function RulesVideo({ game, onNext, nextLabel = '게임 시작' }) {
  const info = catalog[game];
  const title = info?.[0] || '';
  const scenes = useMemo(() => buildScenes(game, title), [game, title]);
  const [sound, setSound] = useState(true);
  const [voiceReady, setVoiceReady] = useState(() => Boolean(koreanVoice()));
  const player = usePlayer(scenes, sound && voiceReady);
  const frame = useRef(null);

  useEffect(() => {
    const synth = typeof window !== 'undefined' && window.speechSynthesis;
    if (!synth) return undefined;
    const update = () => setVoiceReady(Boolean(koreanVoice()));
    update();
    synth.addEventListener?.('voiceschanged', update);
    return () => synth.removeEventListener?.('voiceschanged', update);
  }, []);

  if (!scenes.length) return null;
  const scene = scenes[player.scene];
  const cut = scene.cuts?.[player.line];
  const opening = scene.art?.[0].kind === 'title';
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen?.());
  const toggle = () => (player.status === 'playing' ? player.pause() : player.play());

  return (
    <div className={'rv' + (reduced() ? ' rv--still' : '')} data-game={game} ref={frame} data-testid="rules-video">
      {player.status === 'poster' && (
        <button type="button" className="rv-frame rv-poster" onClick={player.play}>
          <GameArt game={game} plain play />
          <span className="rv-caption"><Icon name="play" /><strong>소개 영상 보기</strong><span>{clock(player.total)}</span></span>
        </button>
      )}

      {player.status === 'ended' && (
        <div className="rv-frame rv-end">
          <strong>소개 영상이 끝났어요</strong>
          <div className="rv-end__buttons">
            <button type="button" className="rv-btn" onClick={player.restart}>다시 보기</button>
            {onNext && <button type="button" className="rv-btn is-main" onClick={onNext}>{nextLabel}</button>}
          </div>
        </div>
      )}

      {(player.status === 'playing' || player.status === 'paused') && (
        <div className="rv-frame rv-stage" onClick={toggle}>
          <Clip game={game} cut={cut} playing={player.status === 'playing'} />
          {opening && <div className="rv-opening"><div><span>{info[1]}</span><strong>{title}</strong></div><GameArt game={game} plain play /></div>}
          {scene.art && !opening && <div className="rv-page" key={player.scene}>
            {scene.art.map((block, i) => (
              <Art key={i} block={block} line={player.line} t={player.t} sceneTime={player.sceneTime} />
            ))}
          </div>}
          <p className="rv-caption" aria-live="polite">{player.text}</p>
          {player.status === 'paused' && <div className="rv-paused"><Icon name="play" /></div>}
        </div>
      )}

      {player.status !== 'poster' && (
        <div className="rv-controls">
          <div className="rv-scrub" role="group" aria-label="장면 이동">
            {scenes.map((s, i) => {
              const fill = i < player.scene || player.status === 'ended' ? 1
                : i > player.scene ? 0 : Math.min(1, player.sceneTime / player.sceneDur[i]);
              return (
                <button key={i} type="button" title={s.title} aria-label={`${i + 1}. ${s.title}`} style={{ flexGrow: player.sceneDur[i] }}
                  onClick={() => player.goScene(i)}><i style={{ width: `${fill * 100}%` }} /></button>
              );
            })}
          </div>
          <div className="rv-buttons">
            <button type="button" className="rv-icon" onClick={() => player.goScene(player.scene - 1)} aria-label="이전 장면" disabled={player.status === 'ended'}><Icon name="prev" /></button>
            <button type="button" className="rv-icon rv-icon--main" onClick={player.status === 'ended' ? player.restart : toggle}
              aria-label={player.status === 'playing' ? '일시정지' : '재생'}><Icon name={player.status === 'playing' ? 'pause' : 'play'} /></button>
            <button type="button" className="rv-icon" onClick={() => player.goScene(player.scene + 1)} aria-label="다음 장면" disabled={player.status === 'ended'}><Icon name="next" /></button>
            <span className="rv-time">{clock(player.elapsed)} / {clock(player.total)}</span>
            <span className="rv-scene-name">{player.status === 'ended' ? '끝' : scene.title}</span>
            {voiceReady && (
              <button type="button" className="rv-icon" onClick={() => setSound((v) => !v)} aria-pressed={sound}
                aria-label={sound ? '음성 끄기' : '음성 켜기'}><Icon name={sound ? 'sound' : 'mute'} /></button>
            )}
            {player.status !== 'ended' && <button type="button" className="rv-text" onClick={player.skip}>건너뛰기</button>}
            <button type="button" className="rv-icon" onClick={fullscreen} aria-label="전체 화면"><Icon name="full" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
