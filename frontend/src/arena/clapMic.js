import { useEffect } from 'react';
import { BLOCK, createDetector } from './clapDetector';

// 손뼉 게임('사라진 한 마디')에 마이크를 대신 들어 주는 곳.
//   게임은 격리된 iframe 이라 마이크를 직접 쓰지 못합니다. 여기서 듣고 '손뼉 친 시각'과 소리 크기만 넘깁니다.
//   소리는 저장하지도 보내지도 않습니다. 아무 게임이나 마이크를 켤 수 없게 RunPage 가 정해 둔 게임에서만 켭니다.
//   게임 → 여기 : { ssam: 'mic', on, sense }
//   여기 → 게임 : { ssam: 'mic-state', state } · { ssam: 'mic-level', level } · { ssam: 'clap', at }  (at 은 1970년부터의 밀리초)
export const CLAP_GAMES = ['rhythm'];

export function useClapMic(frame, enabled, session) {
  useEffect(() => {
    if (!enabled) return undefined;
    let mic = null, ask = 0; // ask: 허용 창이 떠 있는 동안 끄거나 다시 켜면 앞의 요청은 버립니다
    const tell = (ssam, extra) => frame.current?.contentWindow?.postMessage({ ssam, ...extra }, '*');
    const close = () => { ask += 1; mic?.close(); mic = null; };

    async function open(sense) {
      if (mic) { mic.detector.setSense(sense); tell('mic-state', { state: 'on' }); return; }
      const mine = ++ask;
      tell('mic-state', { state: 'asking' });
      if (!navigator.mediaDevices?.getUserMedia) { tell('mic-state', { state: 'blocked' }); return; }
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      } catch (e) {
        if (mine === ask) tell('mic-state', { state: e.name === 'NotFoundError' ? 'missing' : 'denied' });
        return;
      }
      if (mine !== ask) { stream.getTracks().forEach((t) => t.stop()); return; }
      const ctx = new AudioContext(), an = ctx.createAnalyser();
      ctx.resume();
      an.fftSize = 16384; // 화면이 잠깐 멈춰도 놓치지 않게 0.3초쯤 담아 둡니다
      const data = new Float32Array(an.fftSize), detector = createDetector(ctx.sampleRate, sense);
      // 스피커에서 나오는 낮은 반주 소리는 걸러 냅니다
      const high = [0, 1].map(() => { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; return f; });
      ctx.createMediaStreamSource(stream).connect(high[0]).connect(high[1]).connect(an);
      let seen = ctx.currentTime, told = 0;
      const timer = setInterval(() => {
        const now = ctx.currentTime, wall = performance.timeOrigin + performance.now();
        const blocks = Math.min(data.length / BLOCK, Math.round(((now - seen) * ctx.sampleRate) / BLOCK));
        if (blocks <= 0) return;
        seen = now;
        an.getFloatTimeDomainData(data);
        let peak = 0;
        for (let b = blocks; b > 0; b -= 1) {
          const from = data.length - b * BLOCK;
          if (detector.push(data, from)) tell('clap', { at: wall - (b * BLOCK * 1000) / ctx.sampleRate });
          for (let i = from; i < from + BLOCK; i += 1) peak = Math.max(peak, Math.abs(data[i]));
        }
        if (wall - told > 90) { told = wall; tell('mic-level', { level: Math.min(1, Math.max(0, (20 * Math.log10(peak + 1e-5) + 60) / 55)) }); }
      }, 10);
      stream.getAudioTracks()[0].onended = () => { close(); tell('mic-state', { state: 'missing' }); };
      mic = { detector, close: () => { clearInterval(timer); stream.getTracks().forEach((t) => { t.onended = null; t.stop(); }); ctx.close(); } };
      tell('mic-state', { state: 'on' });
    }
    function onMessage(e) {
      if (!frame.current || e.source !== frame.current.contentWindow || e.data?.ssam !== 'mic') return;
      if (e.data.on) open(e.data.sense); else close();
    }
    window.addEventListener('message', onMessage);
    return () => { window.removeEventListener('message', onMessage); close(); };
    // session: '처음부터'를 누르면 게임이 새로 열리므로 마이크도 껐다가 다시 허락받습니다
  }, [frame, enabled, session]);
}
