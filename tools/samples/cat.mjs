// 쌤냥이. 말소리 크기에 맞춰 입을 움직이고, 눈을 깜박이고, 팔을 들어 화면을 가리킵니다. 안경(.glasses)은 심화 강의에서만 씁니다.
const LINE = '#2a2338', FUR = '#f4a24d', DARK = '#d97b28', CREAM = '#fff4e4', PINK = '#ef8c84';
const line = `stroke="${LINE}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
export const SVG = `
<svg class="cat" viewBox="-60 0 420 430" fill="none">
  <path class="tail" ${line} stroke-width="0"/><path class="tail-in"/>
  <g class="body">
    <path d="M82 428C70 352 92 262 160 262s90 90 78 166z" fill="${FUR}" ${line}/>
    <path d="M118 428c-8-58 8-124 42-124s50 66 42 124z" fill="${CREAM}"/>
    <path d="M232 352l-26 6M236 384l-28 4M88 352l26 6M84 384l28 4" stroke="${DARK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M112 280l44 84 44-84" stroke="#1262c4" stroke-width="10" stroke-linejoin="round"/>
    <rect x="130" y="352" width="54" height="62" rx="7" fill="#fff" ${line} stroke-width="5"/><rect x="146" y="346" width="22" height="11" rx="4" fill="${LINE}"/>
    <text x="157" y="396" text-anchor="middle" font-size="31" font-weight="800" fill="#1262c4" letter-spacing="0">쌤</text>
  </g>
  <g class="head">
    <g class="ear-l"><path d="M58 116C48 72 50 38 60 26c18 4 48 26 66 50z" fill="${FUR}" ${line}/><path d="M70 92c-4-20-4-34 0-42 10 5 22 14 32 26z" fill="${PINK}"/></g>
    <g class="ear-r"><path d="M262 116c10-44 8-78-2-90-18 4-48 26-66 50z" fill="${FUR}" ${line}/><path d="M250 92c4-20 4-34 0-42-10 5-22 14-32 26z" fill="${PINK}"/></g>
    <path d="M160 62c74 0 122 44 122 108 0 62-48 104-122 104S38 232 38 170C38 106 86 62 160 62z" fill="${FUR}" ${line}/>
    <path d="M160 66v36M132 70l5 27M188 70l-5 27" stroke="${DARK}" stroke-width="11" stroke-linecap="round"/>
    <path d="M44 176l24 2M50 204l22-4M276 176l-24 2M270 204l-22-4" stroke="${DARK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M160 184c34 0 62 18 62 46 0 26-30 41-62 41s-62-15-62-41c0-28 28-46 62-46z" fill="${CREAM}"/>
    <g class="eyes"><g class="open"><ellipse cx="104" cy="164" rx="17" ry="22" fill="${LINE}"/><ellipse cx="216" cy="164" rx="17" ry="22" fill="${LINE}"/><g class="shine" fill="#fff"><circle cx="98" cy="155" r="7"/><circle cx="210" cy="155" r="7"/><circle cx="110" cy="174" r="3.4"/><circle cx="222" cy="174" r="3.4"/></g></g>
      <path class="smile" d="M85 170q19-26 38 0M197 170q19-26 38 0" ${line} stroke-width="8"/></g>
    <g class="glasses" display="none" ${line} stroke-width="7"><circle cx="104" cy="166" r="36" fill="#fff" fill-opacity=".16"/><circle cx="216" cy="166" r="36" fill="#fff" fill-opacity=".16"/><path d="M140 162q20-12 40 0M68 160l-28-8M252 160l28-8"/></g>
    <path d="M148 194h24q-2 13-12 14-10-1-12-14z" fill="${PINK}" ${line} stroke-width="4"/>
    <path class="gape" fill="#8c2f3b" ${line} stroke-width="5"/><path class="tongue" fill="${PINK}"/>
    <path d="M160 208v6M160 214q-5 13-21 10M160 214q5 13 21 10" ${line} stroke-width="5"/>
    <path d="M30 206l-36-8M32 226l-34 6M290 206l36-8M288 226l34 6" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>
  </g>
  <g class="arm-r"><path d="M226 316q24 44 12 96" stroke="${LINE}" stroke-width="46" stroke-linecap="round"/><path d="M226 316q24 44 12 96" stroke="${FUR}" stroke-width="34" stroke-linecap="round"/><path d="M239 402l-1 10" stroke="${CREAM}" stroke-width="34" stroke-linecap="round"/><path d="M230 416v8M244 416v8" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/></g>
  <g class="arm-l"><path d="M94 316q-24 44-12 96" stroke="${LINE}" stroke-width="46" stroke-linecap="round"/><path d="M94 316q-24 44-12 96" stroke="${FUR}" stroke-width="34" stroke-linecap="round"/><path d="M81 402l1 10" stroke="${CREAM}" stroke-width="34" stroke-linecap="round"/><path d="M75 416v8M89 416v8" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/></g>
</svg>`;

// 시간(초)·말소리 크기(0~1)·몸짓을 받아 한 순간의 모습을 그립니다
export function puppet(root) {
  root.innerHTML = SVG; const $ = (q) => root.querySelector(q), now = { arm: 0, mouth: 0, happy: 0, wow: 0, t: 0 };
  $('.tail').setAttribute('stroke-width', 40); $('.tail').setAttribute('stroke-linecap', 'round');
  Object.entries({ stroke: FUR, 'stroke-width': 28, 'stroke-linecap': 'round' }).forEach((a) => $('.tail-in').setAttribute(...a));
  const ease = (key, to, dt, speed) => { now[key] += (to - now[key]) * Math.min(1, dt * speed); return now[key]; };
  return (t, level, mood) => {
    const dt = Math.max(0, Math.min(.1, t - now.t)); now.t = t; const sway = Math.sin(t * 1.7);
    const tail = `M232 396C300 404 ${318 + sway * 8} ${346 - sway * 4} ${302 + sway * 16} 304S${330 + sway * 22} 246 ${318 + sway * 26} 232`;
    $('.tail').setAttribute('d', tail); $('.tail-in').setAttribute('d', tail);
    const open = ease('mouth', level, dt, 26), arm = ease('arm', mood === 'point' ? 1 : 0, dt, 9), wow = ease('wow', mood === 'wow' ? 1 : 0, dt, 12);
    $('.arm-l').setAttribute('transform', `rotate(${arm * (112 + Math.sin(t * 5) * 2.5)} 94 322)`);
    $('.head').setAttribute('transform', `translate(${-arm * 3} ${Math.sin(t * 2.1) * 1.6 - open * 3 - wow * 6}) rotate(${Math.sin(t * 1.3) * 1.6 - arm * 3} 160 262)`);
    $('.body').setAttribute('transform', `translate(0 ${428 * -.008 * (1 + Math.sin(t * 2.1))}) scale(1 ${1 + .008 * (1 + Math.sin(t * 2.1))})`);
    const blink = t % 3.3 > 3.18 || Math.abs(t % 7.1 - 5) < .06, happy = mood === 'happy' && !blink;
    $('.smile').style.display = happy ? '' : 'none'; $('.open').style.display = happy ? 'none' : '';
    $('.open').setAttribute('transform', `translate(160 164) scale(${1 + wow * .04} ${blink ? .09 : 1 + wow * .2}) translate(-160 -164)`);
    $('.shine').setAttribute('transform', `translate(${-arm * 5} ${-wow * 3})`); $('.shine').style.display = blink ? 'none' : '';
    $('.ear-r').setAttribute('transform', `rotate(${t % 4.7 < .25 ? Math.sin(t % 4.7 / .25 * Math.PI) * 9 : 0} 230 100)`);
    const h = 5 + open * 38, w = 13 + open * 9, show = open > .06; $('.gape').style.display = $('.tongue').style.display = show ? '' : 'none';
    $('.gape').setAttribute('d', `M${160 - w} 220q${w} -3 ${2 * w} 0q-1 ${h} ${-w} ${h}t${-w} ${-h}z`.replace(/t.*z/, `q${1 - w} 0 ${-w} ${-h}z`));
    $('.tongue').setAttribute('d', h > 16 ? `M${160 - w * .55} ${220 + h - 4}q${w * .55} -13 ${w * 1.1} 0q${-w * .55} 6 ${-w * 1.1} 0z` : 'M0 0');
  };
}
