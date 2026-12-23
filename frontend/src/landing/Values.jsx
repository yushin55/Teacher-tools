import { useLayoutEffect, useRef, useState } from 'react';
import { useReveal } from '../hooks/useReveal';

// 쌤메이드가 주는 가치 다섯 가지. 동그라미 하나만 크게 열려 내용을 보여 주고, 나머지는 작은 동그라미로 둘레에 떠 있습니다.
// 다른 동그라미에 마우스를 올리면 그 동그라미가 자기 자리 쪽에서 크게 커지고, 나머지는 정해 둔 배치로 옮겨 갑니다 (LAYOUTS).
// 처음에는 가운데의 '참여'가 열려 있습니다.
const VALUES = [
  {
    word: '여유', game: 'case', title: '준비가 가벼워집니다',
    desc: '게임을 고르고 대기실을 열면 준비가 끝납니다. 자료를 만들던 시간을 학생을 살피는 데 쓰세요.',
  },
  {
    word: '배움', game: 'lab', title: '이기려면 배운 걸 씁니다',
    desc: '단원의 개념이 게임의 규칙이 됩니다. 게임이 끝나면 정리 질문으로 배운 것을 말로 꺼내 봅니다.',
  },
  {
    word: '참여', game: 'relay', title: '조용한 학생도 답을 냅니다',
    desc: '손을 든 한 명이 아니라 모둠마다, 학생마다 답을 냅니다. 서로의 근거를 비교하며 수업이 깊어집니다.',
  },
  {
    word: '기록', game: 'signal', title: '게임이 평가로 이어집니다',
    desc: '학생이 낸 답과 근거가 남습니다. 기록을 바탕으로 AI가 상·중·하를 추천해 피드백이 쉬워집니다.',
  },
  {
    word: '안심', game: 'vault', title: '학생 정보를 묻지 않습니다',
    desc: '학생은 별명으로 참여합니다. 선생님들이 올린 자료는 개인정보 입력, 외부 전송, 출처 표기를 점검합니다.',
  },
];
const CORE = 2;
// 어느 동그라미가 열렸는지에 따라 다섯 동그라미의 배치를 따로 정해 둡니다 (가운데 x·y 는 무대 너비·높이 비율, d 는 무대 높이 비율).
//   열린 동그라미는 자기 자리 쪽에서 크게 커지고, 나머지는 그 둘레의 빈 곳에 작게 흩어집니다.
//   예) 배움이 열리면 왼쪽 아래에서 크게, 여유는 그 왼쪽 위에 작게, 참여는 바로 오른쪽 옆에 작게.
const LAYOUTS = [
  // 여유가 열림: 왼쪽 위에서 크게
  [{ x: .3, y: .47, d: .72 }, { x: .07, y: .84, d: .25 }, { x: .6, y: .3, d: .3 }, { x: .83, y: .42, d: .2 }, { x: .78, y: .83, d: .24 }],
  // 배움이 열림: 왼쪽 아래에서 크게
  [{ x: .11, y: .2, d: .25 }, { x: .34, y: .64, d: .7 }, { x: .64, y: .72, d: .27 }, { x: .82, y: .45, d: .19 }, { x: .88, y: .84, d: .22 }],
  // 참여가 열림: 가운데서 크게
  [{ x: .2, y: .3, d: .26 }, { x: .15, y: .8, d: .25 }, { x: .51, y: .55, d: .69 }, { x: .8, y: .4, d: .19 }, { x: .87, y: .8, d: .22 }],
  // 기록이 열림: 오른쪽에서 크게
  [{ x: .15, y: .28, d: .26 }, { x: .11, y: .79, d: .26 }, { x: .37, y: .52, d: .32 }, { x: .74, y: .56, d: .71 }, { x: .47, y: .88, d: .23 }],
  // 안심이 열림: 오른쪽 아래 쪽에서 크게
  [{ x: .16, y: .27, d: .26 }, { x: .12, y: .8, d: .29 }, { x: .31, y: .6, d: .23 }, { x: .88, y: .3, d: .2 }, { x: .61, y: .58, d: .72 }],
];

// 정해 둔 배치를 무대 크기에 맞추고, 화면 비율 때문에 겹치는 작은 동그라미만 살짝 밀어 냅니다 (큰 동그라미는 그대로)
function layout(open, W, H) {
  const n = VALUES.length;
  if (W < 640) { // 좁은 화면: 큰 동그라미 아래에 작은 동그라미를 한 줄로
    const B = Math.min(W * .9, 460), S = Math.min((W - 24) / (n - 1) - 10, 92);
    let k = 0;
    const spots = VALUES.map((_, i) => i === open ? { x: W / 2, y: B / 2, d: B } : { x: (W / (n - 1)) * (k++ + .5), y: B + 22 + S / 2, d: S });
    return { spots, B, H: B + 22 + S + 8 };
  }
  const plan = LAYOUTS[open], B = Math.min(H - 20, W * .4), unit = B / plan[open].d, gap = 16;
  const inside = (p) => {
    p.x = Math.min(Math.max(p.x, p.d / 2), W - p.d / 2);
    p.y = Math.min(Math.max(p.y, p.d / 2), H - p.d / 2);
  };
  const spots = plan.map((q, i) => {
    const p = { x: q.x * W, y: q.y * H, d: i === open ? B : q.d * unit };
    inside(p);
    return p;
  });
  // 겹치는 쌍을 떼어 놓습니다. 작은 동그라미가 먼저 비켜나고, 무대 끝에 막혀 다 못 비켜나면 남은 만큼 큰 동그라미가 반대로 물러납니다
  for (let pass = 0; pass < 60; pass++) {
    let moved = false;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const push = (mover, other, share) => {
        const dx = mover.x - other.x, dy = mover.y - other.y, dist = Math.hypot(dx, dy) || 1;
        const need = mover.d / 2 + other.d / 2 + gap - dist;
        if (need <= 0) return 0;
        mover.x += dx / dist * need * share; mover.y += dy / dist * need * share;
        inside(mover);
        return need;
      };
      const a = spots[i], b = spots[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) >= a.d / 2 + b.d / 2 + gap - .5) continue;
      moved = true;
      if (i === open || j === open) {
        const big = i === open ? a : b, small = i === open ? b : a;
        push(small, big, 1);
        push(big, small, 1); // 벽에 막혀 남은 겹침만큼 큰 동그라미가 물러남
      } else {
        push(a, b, .5); push(b, a, 1);
      }
    }
    if (!moved) break;
  }
  return { spots, B, H };
}

export default function Values() {
  const [open, setOpen] = useState(CORE);
  const stage = useRef(null);
  const [box, setBox] = useState({ W: 1100, H: 560 });
  useLayoutEffect(() => {
    const el = stage.current;
    const measure = () => setBox({ W: el.clientWidth, H: Math.min(Math.max(window.innerHeight - 65 - 190, 420), 640) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el); window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  const { spots, B, H } = layout(open, box.W, box.H);
  const [revealRef, shown] = useReveal({ threshold: 0.25 });
  return (
    <section id="value" className="lp-values" aria-label="쌤메이드가 주는 가치">
      <div className="lp-wrap">
        <h2>수업이 달라지는 다섯 가지</h2>
      </div>
      <div className={`lp-bubbles${shown ? ' is-in' : ''}`} ref={(el) => { stage.current = el; revealRef.current = el; }} style={{ height: H, '--big': `${B}px` }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOpen(CORE); }}>
        {VALUES.map((v, i) => {
          const on = i === open, { x, y, d } = spots[i];
          return (
            // pointermove 로만 바꿉니다. 동그라미가 커지며 마우스 아래로 다른 동그라미가 밀려와도, 마우스를 움직이기 전에는 바뀌지 않습니다
            <button type="button" key={v.word} className={`lp-bubble${on ? ' is-open' : ''}`}
              style={{ width: d, transform: `translate(${x - d / 2}px, ${y - d / 2}px)`, '--i': i }}
              aria-expanded={on} aria-label={on ? undefined : `${v.word}: ${v.title}`}
              onPointerMove={(e) => { if (e.pointerType === 'mouse' && !on) setOpen(i); }}
              onFocus={() => setOpen(i)} onClick={() => setOpen(i)}>
              <img src={`/covers/games/${v.game}.webp`} alt="" loading="lazy" />
              <span className="lp-bubble__word" aria-hidden={on}>{v.word}</span>
              <span className="lp-bubble__copy" aria-hidden={!on}>
                <b>{v.word}</b>
                <strong>{v.title}</strong>
                <span>{v.desc}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
