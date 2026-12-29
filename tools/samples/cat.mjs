// 쌤냥이. 말소리 크기에 맞춰 입을 움직이고, 눈을 깜박이고, 팔을 들어 화면을 가리킵니다.
// 소품은 강의마다 CSS 로 켭니다: 안경(.glasses)은 심화 강의, 고글(.goggles)은 게임 공방
const LINE = '#4a2a25', FUR = '#ffb765', DARK = '#f08a3c', CREAM = '#fff5e6', PINK = '#ff9ea8', NAVY = '#1c3f8f', GOLD = '#ffcf40';
const line = `stroke="${LINE}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const flip = (s) => `<g transform="matrix(-1 0 0 1 320 0)">${s}</g>`;

const ear = `<path d="M40 128C26 88 26 40 38 17c4-8 12-9 20-4 27 15 50 32 66 52z" fill="${FUR}" ${line}/><path d="M53 104C44 76 44 50 50 34c18 10 36 24 50 40z" fill="${PINK}"/><path d="M52 112c0-14 3-26 9-35 1 8 3 13 7 17 2-13 7-23 15-31 1 8 3 13 6 17 4-7 9-11 16-14l-8 40z" fill="${CREAM}"/>`;
// 눈: 흰자 위에 눈동자(.look)가 움직이고, 빛나는 점은 두 눈 모두 왼쪽 위에 둡니다
const eye = (x, id) => `<g clip-path="url(#${id})"><ellipse cx="${x}" cy="172" rx="29" ry="38" fill="#fff"/><g class="look"><ellipse cx="${x}" cy="173" rx="25" ry="35" fill="url(#iris)"/><ellipse cx="${x}" cy="192" rx="16" ry="12" fill="#8fe3ff" opacity=".85"/><ellipse cx="${x}" cy="171" rx="11" ry="17" fill="#0f1f4d"/></g>
  <path d="M${x - 32} 128h64v18q-32-12-64 4z" fill="#0f1f4d" opacity=".34"/><g class="shine" fill="#fff"><ellipse cx="${x - 10}" cy="156" rx="10" ry="12"/><circle cx="${x + 11}" cy="188" r="5.5"/><circle cx="${x + 13}" cy="160" r="3"/></g></g>`;
const lash = `<path d="M66 168c0-21 14-35 32-35 17 0 29 11 32 30-7-13-18-20-32-20-15 0-26 8-32 25z" fill="${LINE}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/><path d="M67 160l-11-3M72 148l-10-7M86 211q13 4 25 0" stroke="${LINE}" stroke-width="4.5" stroke-linecap="round"/>`;
const blush = `<ellipse cx="59" cy="214" rx="19" ry="11" fill="#ff7f8c" opacity=".5"/><path d="M50 218l5-9M58 220l5-9M66 220l5-9" stroke="#f2606f" stroke-width="3" stroke-linecap="round" opacity=".75"/>`;
const arm = `<path d="M113 306q-24 34-21 74" stroke="${LINE}" stroke-width="45" stroke-linecap="round"/><circle cx="91" cy="394" r="25" fill="${CREAM}" ${line}/>
  <path d="M113 306q-24 34-21 66" stroke="#fff" stroke-width="35" stroke-linecap="round"/><path d="M126 318q-18 28-17 62" stroke="#d5e0f2" stroke-width="7" stroke-linecap="round"/><path d="M74 374q17 7 36 1" stroke="${NAVY}" stroke-width="13"/><path d="M75 375q17 6 34 1" stroke="#fff" stroke-width="2.5"/>
  <path class="toes" d="M84 408v9M97 408v9" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>
  <g class="beans" fill="${PINK}"><ellipse cx="91" cy="394" rx="9.5" ry="7.5"/><circle cx="77" cy="402" r="4.6"/><circle cx="85" cy="410" r="4.8"/><circle cx="97" cy="410" r="4.8"/><circle cx="105" cy="402" r="4.6"/></g>`;

export const SVG = `
<svg class="cat" viewBox="-60 0 420 430" fill="none">
  <defs><linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#142f7d"/><stop offset=".5" stop-color="#1f6be0"/><stop offset="1" stop-color="#58d0ff"/></linearGradient>
    <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffc57a"/><stop offset="1" stop-color="#ffae58"/></linearGradient>
    <clipPath id="eye-l"><ellipse cx="98" cy="172" rx="30" ry="39"/></clipPath><clipPath id="eye-r"><ellipse cx="222" cy="172" rx="30" ry="39"/></clipPath></defs>
  <path class="tail" stroke="${LINE}" stroke-width="44" stroke-linecap="round"/><path class="tail" stroke="${FUR}" stroke-width="34" stroke-linecap="round"/><path class="tail" pathLength="100" stroke-dasharray="20 200" stroke-dashoffset="-80" stroke="${CREAM}" stroke-width="34" stroke-linecap="round"/>
  <g class="body">
    <path d="M106 430C98 378 102 306 124 262h72c22 44 26 116 18 168z" fill="#fff" ${line}/><path d="M196 300c12 40 12 84 6 128h10c8-50 4-106-10-138z" fill="#d5e0f2"/>
    <path d="M124 262c-7 12-11 26-13 42l49 34 49-34c-2-16-6-30-13-42z" fill="${NAVY}" ${line}/><path d="M121 298l39 27 39-27" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><path d="M138 258l22 50 22-50z" fill="${CREAM}"/>
    <path d="M154 330l-16 34 14-3 8-25 8 25 14 3-16-34z" fill="${GOLD}" ${line} stroke-width="4"/><path d="M160 320c-14-22-42-27-46-10-4 20 22 28 46 14 24 14 50 6 46-14-4-17-32-12-46 10z" fill="${GOLD}" ${line}/><path d="M124 310q14 0 28 9M196 310q-14 0-28 9" stroke="#d9971f" stroke-width="4" stroke-linecap="round"/>
    <circle cx="160" cy="322" r="11" fill="#ffe27a" ${line} stroke-width="4"/><path d="M151 318q9 4 18 0" stroke="${LINE}" stroke-width="2.6" stroke-linecap="round"/><path d="M160 326v6" stroke="${LINE}" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="137" y="366" width="46" height="50" rx="9" fill="#fff" ${line} stroke-width="4"/><path d="M139 377q0-9 7-9h28q7 0 7 9z" fill="#1262c4"/><text x="160" y="406" text-anchor="middle" font-size="26" font-weight="850" fill="#1262c4" letter-spacing="0">쌤</text>
  </g>
  <g class="head">
    <g class="ear-l">${ear}</g><g class="ear-r">${flip(ear)}</g>
    <path d="M160 46c68 0 126 40 129 108 1 18 6 32 15 44-8 4-14 5-20 5 1 11 4 21 9 31-11 3-21 3-30 1-24 20-60 30-103 30s-79-10-103-30c-9 2-19 2-30-1 5-10 8-20 9-31-6 0-12-1-20-5 9-12 14-26 15-44C34 86 92 46 160 46z" fill="url(#fur)" ${line}/>
    <path d="M160 200c36 0 58 14 60 32 1 16-26 30-60 30s-61-14-60-30c2-18 24-32 60-32z" fill="${CREAM}"/>
    <path d="M34 158l19 5-20 8zM33 180l15 2-13 9zM286 158l-19 5 20 8zM287 180l-15 2 13 9z" fill="${DARK}"/>
    ${blush}${flip(blush)}
    <g class="tuft"><path d="M156 48c-17-19-9-44 17-48-7 9-5 18 2 23 6 5 8 14 4 25z" fill="${DARK}" ${line}/></g>
    <path d="M160 40c-44 0-82 18-100 52-8 14-12 26-13 40 14-3 26-9 35-19 0 7-1 13-4 20 17-3 30-10 39-22 3 9 3 17 0 26 20-5 34-16 42-33 6 9 8 18 8 28 15-6 25-15 30-26 5 10 12 17 22 22-2-7-2-13-1-19 9 10 21 18 37 23 7 2 13 2 18 0-1-14-5-26-13-40-18-34-56-52-100-52z" fill="${DARK}" ${line} stroke-width="4.5"/>
    <path d="M82 84c13-16 32-26 54-29M154 53l10 0" stroke="#ffc88a" stroke-width="8" stroke-linecap="round"/>
    <g class="goggles" display="none"><path d="M52 100C88 58 232 58 268 100" stroke="#5c3a2e" stroke-width="15"/><g fill="#a9ecff" stroke="#3d2723" stroke-width="5"><ellipse cx="120" cy="76" rx="35" ry="27" fill="${GOLD}"/><ellipse cx="200" cy="76" rx="35" ry="27" fill="${GOLD}"/><ellipse cx="120" cy="76" rx="24" ry="17"/><ellipse cx="200" cy="76" rx="24" ry="17"/></g><path d="M107 80l12-13M118 84l13-15M187 80l12-13M198 84l13-15" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>
    <g class="eyes"><g class="open">${eye(98, 'eye-l')}${eye(222, 'eye-r')}${lash}${flip(lash)}</g>
      <path class="shut" d="M69 180q29 18 58 0M193 180q29 18 58 0M71 184l-9 6M249 184l9 6" ${line} stroke-width="7"/>
      <path class="smile" d="M68 188q30-44 60 0M192 188q30-44 60 0M69 186l-10-1M251 186l10-1" ${line} stroke-width="9"/></g>
    <path class="brows" d="M86 124q11-6 23-3M234 124q-11-6-23-3" stroke="#a4512a" stroke-width="5" stroke-linecap="round"/>
    <g class="glasses" display="none"><path d="M58 172c0-29 16-46 40-46s41 17 41 46-17 46-41 46-40-17-40-46zM181 172c0-29 17-46 41-46s40 17 40 46-16 46-40 46-41-17-41-46z" fill="#fff" fill-opacity=".05" stroke="#1c2f63" stroke-width="6"/><path d="M139 166q21-13 42 0M58 164l-22-6M262 164l22-6" stroke="#1c2f63" stroke-width="6" stroke-linecap="round"/></g>
    <path d="M152 205h16q-1 9-8 10-7-1-8-10z" fill="#f2697a" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>
    <path class="gape" fill="#a8343f" ${line} stroke-width="4"/><path class="tongue" fill="#ff8d97"/><path class="fang" d="M170 223l9-1-5 9z" fill="#fff"/>
    <path class="lips" d="M160 215v4M160 219q-6 12-20 6M160 219q6 12 20 6" ${line} stroke-width="4.5"/>
  </g>
  <g class="arm-r">${flip(arm)}</g><g class="arm-l">${arm}</g>
  <g class="joy"><path d="M330 26l6 16 16 6-16 6-6 16-6-16-16-6 16-6zM-14 64l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="${GOLD}" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/><circle cx="346" cy="100" r="6" fill="${GOLD}"/><circle cx="-26" cy="126" r="5" fill="${GOLD}"/></g>
  <g class="gasp" stroke-linecap="round"><path d="M304 58l20-26M316 80l32-16M320 104l32-2" stroke="${LINE}" stroke-width="13"/><path d="M304 58l20-26M316 80l32-16M320 104l32-2" stroke="${GOLD}" stroke-width="7"/></g>
</svg>`;

// 시간(초)·말소리 크기(0~1)·몸짓을 받아 한 순간의 모습을 그립니다
export function puppet(root) {
  root.innerHTML = SVG; const $ = (q) => root.querySelector(q), all = (q) => root.querySelectorAll(q), now = { arm: 0, wave: 0, mouth: 0, wow: 0, joy: 0, t: 0 };
  const ease = (key, to, dt, speed) => { now[key] += (to - now[key]) * Math.min(1, dt * speed); return now[key]; };
  const show = (q, yes) => { $(q).style.display = yes ? '' : 'none'; };
  // 반짝이와 놀람 표시는 커졌다 작아지며 나타납니다
  const mark = (q, size, x, y) => { show(q, size > .03); $(q).setAttribute('transform', `translate(${x} ${y}) scale(${size}) translate(${-x} ${-y})`); };
  return (t, level, mood) => {
    const dt = Math.max(0, Math.min(.1, t - now.t)); now.t = t; const sway = Math.sin(t * 1.7), to = (m) => (mood === m ? 1 : 0);
        const open = ease('mouth', level, dt, 26), arm = ease('arm', to('point'), dt, 9), wave = ease('wave', to('happy'), dt, 8), wow = ease('wow', to('wow'), dt, 12), joy = ease('joy', to('happy'), dt, 10);
    const far = wave * 16, tail = `M222 400C286 410 ${318 + far + sway * 8} ${356 - sway * 4} ${304 + far + sway * 14} 316S${326 + far + sway * 18} 262 ${316 + far + sway * 20} 246`; // 손을 흔들 때는 꼬리를 비켜 줍니다
    all('.tail').forEach((p) => p.setAttribute('d', tail));
    $('.arm-l').setAttribute('transform', `rotate(${arm * (104 + Math.sin(t * 5) * 3) + wow * 16} 113 306)`);
    $('.arm-r').setAttribute('transform', `rotate(${-wave * (116 + Math.sin(t * 9) * 10) - wow * 16} 207 306)`);
    all('.beans').forEach((b, i) => { b.style.opacity = i ? arm : wave; }); all('.toes').forEach((b, i) => { b.style.opacity = 1 - (i ? arm : wave); });
    const hop = Math.abs(Math.sin(t * 4.4)) * joy * 5;
    $('.head').setAttribute('transform', `translate(${-arm * 3} ${Math.sin(t * 2.1) * 1.8 - open * 3 - wow * 7 - hop}) rotate(${Math.sin(t * 1.3) * 1.8 - arm * 4 + joy * Math.sin(t * 4.4) * 2.4} 160 262) translate(160 262) scale(1.08) translate(-160 -262)`);
    $('.body').setAttribute('transform', `translate(0 ${430 * -.008 * (1 + Math.sin(t * 2.1))}) scale(1 ${1 + .008 * (1 + Math.sin(t * 2.1))})`);
    $('.tuft').setAttribute('transform', `rotate(${Math.sin(t * 2.6) * 5 + open * 6 - wow * 8} 166 46)`);
    const near = Math.min(Math.abs(t % 3.3 - 3.24), Math.abs(t % 7.1 - 5)), happy = mood === 'happy', blink = !happy && near < .05, half = !happy && !blink && near < .09;
    show('.smile', happy); show('.shut', blink); show('.open', !happy && !blink);
    $('.open').setAttribute('transform', `translate(160 176) scale(${1 + wow * .03} ${half ? .55 : 1 + wow * .09}) translate(-160 -176)`);
    all('.look').forEach((g) => g.setAttribute('transform', `translate(${-arm * 5} ${-wow * 2})`)); $('.brows').setAttribute('transform', `translate(0 ${-wow * 9 - open * 2 - (happy ? 5 : 0)})`);
    const flick = (every, x) => (t % every < .28 ? Math.sin(t % every / .28 * Math.PI) * x : 0) + wow * x * .5;
    $('.ear-r').setAttribute('transform', `rotate(${flick(4.7, 9)} 240 90)`); $('.ear-l').setAttribute('transform', `rotate(${-flick(6.1, 8)} 80 90)`);
    // 입: 닫으면 ω, 벌리면 아래가 둥근 모양
    const h = 6 + open * 30, w = 15 + open * 8, talk = open > .06; show('.gape', talk); show('.tongue', talk && h > 15); show('.fang', talk && h > 13);
    $('.gape').setAttribute('d', `M${160 - w} 221q${w} -4 ${2 * w} 0c1 ${h * .7} ${-w * .5} ${h} ${-w} ${h}s${-w - 1} ${-h * .3} ${-w} ${-h}z`);
    $('.tongue').setAttribute('d', `M${160 - w * .62} ${221 + h * .78}q${w * .62} ${-h * .42} ${w * 1.24} 0q${-w * .62} ${h * .34} ${-w * 1.24} 0z`); show('.lips', !talk);
    mark('.joy', joy * (1 + Math.sin(t * 6) * .12), 160, 120); mark('.gasp', wow, 300, 90);
  };
}
