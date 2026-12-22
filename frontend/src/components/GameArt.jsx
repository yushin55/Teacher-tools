import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { playersText } from '../utils/tools';
import '../styles/gameShelf.css';

export const series = ['vault','case','market','relay','signal','press','lab','council','orbit','coast','drawer','words','forge','robot','atoll','booth','marble','chain'];
export const shelfIds = ['whose-side', ...series.map(key => 'studio-' + key)];

// 게임 표지: 보드게임 상자처럼 종이 바탕에 색 몇 가지만 쓴 평면 그림.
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
  chain:   { bg:'#f0c987', ink:'#2b2a3a', paper:'#fdf6e6', a:'#c9503c', b:'#3f7f8c' },
};

const scenes = {
  vault: ({ ink, paper, a, b }) => <>
    <rect x="108" y="30" width="124" height="122" rx="10" fill={ink}/>
    <rect x="119" y="41" width="102" height="100" rx="5" fill="#2e3c37" stroke={paper} strokeOpacity=".35" strokeWidth="2"/>
    <circle cx="170" cy="91" r="27" fill={paper}/>
    <circle cx="170" cy="91" r="19" fill="none" stroke={ink} strokeWidth="2"/>
    {[0,45,90,135,180,225,270,315].map(d=><line key={d} x1="170" y1="66" x2="170" y2="70" stroke={ink} strokeWidth="2" transform={`rotate(${d} 170 91)`}/>)}
    <path d="M170 91 L182 77" stroke={ink} strokeWidth="5" strokeLinecap="round"/>
    <rect x="207" y="78" width="7" height="26" rx="3" fill={paper} opacity=".75"/>
    <rect x="118" y="152" width="18" height="8" fill={ink}/><rect x="204" y="152" width="18" height="8" fill={ink}/>
    <g transform="rotate(-15 74 128)"><rect x="47" y="92" width="54" height="74" rx="6" fill={paper} stroke={ink} strokeWidth="2.5"/><circle cx="74" cy="122" r="13" fill={a}/><text x="56" y="110" fontSize="13" fontWeight="800" fill={ink}>3</text></g>
    <g transform="rotate(13 258 126)"><rect x="231" y="90" width="54" height="74" rx="6" fill={paper} stroke={ink} strokeWidth="2.5"/><path d="M258 107 L272 132 H244 Z" fill={b}/><text x="240" y="108" fontSize="13" fontWeight="800" fill={ink}>5</text></g>
    <g transform="rotate(-4 170 170)"><rect x="143" y="132" width="54" height="74" rx="6" fill={paper} stroke={ink} strokeWidth="2.5"/><rect x="159" y="152" width="22" height="22" fill="#d99a1e"/><text x="151" y="148" fontSize="13" fontWeight="800" fill={ink}>4</text></g>
  </>,
  case: ({ ink, paper, a, b }) => <>
    <rect x="186" y="20" width="96" height="84" rx="4" fill={paper} stroke={ink} strokeWidth="3"/>
    <path d="M234 20v84M186 62h96" stroke={ink} strokeWidth="3"/>
    <path d="M196 30l28 22M244 70l28 24" stroke={b} strokeWidth="2" opacity=".5"/>
    <circle cx="86" cy="58" r="30" fill={paper} stroke={ink} strokeWidth="3"/>
    <path d="M86 40v18l12 8" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none"/>
    <path d="M58 34l-10-8M114 34l10-8" stroke={ink} strokeWidth="4" strokeLinecap="round"/>
    <ellipse cx="150" cy="150" rx="78" ry="20" fill={b} opacity=".55"/>
    <ellipse cx="140" cy="146" rx="44" ry="10" fill={paper} opacity=".35"/>
    <path d="M160 140c10-14 26-14 34-6-8 10-22 14-34 6z" fill="#5d8a4f"/><path d="M160 140l34-6" stroke={ink} strokeWidth="1.5"/>
    <circle cx="230" cy="138" r="27" fill="none" stroke={ink} strokeWidth="7"/>
    <circle cx="230" cy="138" r="22" fill={paper} opacity=".35"/>
    <path d="M250 158l26 24" stroke={a} strokeWidth="11" strokeLinecap="round"/>
  </>,
  market: ({ ink, paper, a, b }) => <>
    <rect x="44" y="30" width="232" height="132" rx="6" fill={paper}/>
    {[60,84,108,132].map(y=><line key={y} x1="60" y1={y} x2="260" y2={y} stroke={ink} strokeOpacity=".12" strokeWidth="2"/>)}
    <path d="M62 134 L98 112 L126 122 L160 84 L188 98 L222 60 L256 70" fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M62 134 L98 112 L126 122 L160 84 L188 98 L222 60 L256 70 V148 H62 Z" fill={a} opacity=".4"/>
    <circle cx="222" cy="60" r="7" fill={b}/>
    <g transform="translate(92 152)"><ellipse rx="22" ry="8" fill={a} stroke={ink} strokeWidth="2.5"/><ellipse cy="-8" rx="22" ry="8" fill={a} stroke={ink} strokeWidth="2.5"/><ellipse cy="-16" rx="22" ry="8" fill="#f2cf78" stroke={ink} strokeWidth="2.5"/></g>
    <rect x="186" y="134" width="70" height="30" rx="4" fill={b}/><text x="221" y="155" textAnchor="middle" fontSize="15" fontWeight="900" fill={paper}>▲ +6</text>
  </>,
  relay: ({ ink, paper, a, b }) => <>
    <g transform="rotate(-28 160 100)">
      <circle cx="96" cy="100" r="30" fill={a} stroke={ink} strokeWidth="3"/><circle cx="96" cy="100" r="11" fill={paper} stroke={ink} strokeWidth="3"/>
      <path d="M126 92 H246 V108 H126 Z" fill={a} stroke={ink} strokeWidth="3"/><path d="M216 108v16h10v-16M234 108v22h10v-22" fill={a} stroke={ink} strokeWidth="3"/>
    </g>
    <g transform="rotate(28 160 100)">
      <circle cx="224" cy="100" r="30" fill={b} stroke={ink} strokeWidth="3"/><circle cx="224" cy="100" r="11" fill={paper} stroke={ink} strokeWidth="3"/>
      <path d="M194 92 H74 V108 H194 Z" fill={b} stroke={ink} strokeWidth="3"/><path d="M104 108v16H94v-16M86 108v22H76v-22" fill={b} stroke={ink} strokeWidth="3"/>
    </g>
    <g transform="translate(56 34) rotate(-8)"><rect width="38" height="30" rx="4" fill={paper} stroke={ink} strokeWidth="2.5"/><text x="19" y="23" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>?</text></g>
    <g transform="translate(232 30) rotate(9)"><rect width="38" height="30" rx="4" fill={paper} stroke={ink} strokeWidth="2.5"/><text x="19" y="23" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>?</text></g>
  </>,
  signal: ({ ink, paper, a, b }) => <>
    <circle cx="246" cy="40" r="16" fill={paper} opacity=".9"/><circle cx="252" cy="35" r="14" fill="#1f3a4a"/>
    {[0,1,2].map(i=><path key={i} d={`M${160-34-i*20} ${70-i*12} q${34+i*20} -${28+i*10} ${68+i*40} 0`} fill="none" stroke={a} strokeWidth="3.5" strokeLinecap="round" opacity={1-i*.25}/>)}
    <path d="M160 58 L128 150 H192 Z" fill="none" stroke={paper} strokeWidth="4" strokeLinejoin="round"/>
    <path d="M150 88 H170 M141 114 H179 M134 136 H186 M150 88 L179 114 M170 88 L141 114 M141 114 L186 136 M179 114 L134 136" stroke={paper} strokeWidth="2.5"/>
    <circle cx="160" cy="58" r="8" fill={a}/>
    <path d="M30 156 Q100 132 160 150 T290 148 V200 H30 Z" fill={ink}/>
    {[0,1,2,3,4,5].map(i=><g key={i} transform={`translate(${52+i*38} 166)`}><rect width="30" height="24" rx="4" fill={i===3?a:paper} opacity={i===1||i===4?.35:1}/><text x="15" y="17" textAnchor="middle" fontSize="12" fontWeight="800" fill={ink}>{[3,4,6,7,9,12][i]}</text></g>)}
  </>,
  press: ({ ink, paper, a, b }) => <>
    <g transform="rotate(-6 160 100)"><rect x="70" y="26" width="180" height="150" rx="3" fill={paper} stroke={ink} strokeWidth="2.5"/>
      <rect x="84" y="38" width="64" height="22" fill={a}/><text x="116" y="55" textAnchor="middle" fontSize="16" fontWeight="900" fill={paper}>호외</text>
      <path d="M156 44h80M156 54h60" stroke={ink} strokeWidth="4"/>
      {[74,84,94,104].map(y=><path key={y} d={`M84 ${y}h70`} stroke={b} strokeWidth="3"/>)}
      <rect x="164" y="70" width="72" height="42" fill={b} opacity=".35"/></g>
    {[0,1,2].map(i=><g key={i} transform={`translate(${44+i*16} ${118+i*20}) rotate(${[4,-3,6][i]})`}>
      <rect width="190" height="24" rx="2" fill={paper} stroke={ink} strokeWidth="2.5"/>
      <rect width="26" height="24" fill={i===1?a:ink}/><text x="13" y="17" textAnchor="middle" fontSize="13" fontWeight="900" fill={paper}>{'BDA'[i]}</text>
      <path d={`M36 12h${[120,96,136][i]}`} stroke={b} strokeWidth="4"/></g>)}
  </>,
  lab: ({ ink, paper, a, b }) => <>
    <path d="M40 66 Q90 50 140 66 T240 64 T300 60" fill="none" stroke={paper} strokeOpacity=".35" strokeWidth="10" strokeLinecap="round"/>
    <path d="M118 30 H202 M128 30 V82 L92 156 Q88 168 102 168 H218 Q232 168 228 156 L192 82 V30" fill={paper} fillOpacity=".2" stroke={paper} strokeWidth="4" strokeLinejoin="round"/>
    <path d="M110 120 H210 L226 158 Q228 166 218 166 H102 Q92 166 94 158 Z" fill={a} opacity=".9"/>
    <rect x="138" y="104" width="24" height="24" rx="3" fill={b} stroke={ink} strokeWidth="2.5" transform="rotate(-8 150 116)"/>
    <circle cx="186" cy="150" r="10" fill={ink}/>
    {[96,110,124,138].map(y=><path key={y} d={`M192 ${y}h-10`} stroke={paper} strokeWidth="2.5"/>)}
    <path d="M150 92 v-6 M146 96 l-5-4 M154 96 l5-4" stroke={paper} strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M186 160 v12 M182 168 l4 4 4-4" stroke={ink} strokeWidth="2" fill="none"/>
  </>,
  council: ({ ink, paper, a, b }) => <>
    {Array.from({length:12},(_,i)=>{const x=56+(i%4)*54, y=26+Math.floor(i/4)*52;return <rect key={i} x={x} y={y} width="46" height="44" rx="4" fill={[paper,a,paper,b,paper,paper,a,paper,b,paper,a,paper][i]} opacity={[1,1,.6,1,1,.6,1,1,1,.6,1,1][i]}/>;})}
    <path d="M56 74 H264 M56 126 H264" stroke={ink} strokeWidth="2" strokeDasharray="4 6"/>
    <g fill={ink}><path d="M72 58 l7-14 7 14z M90 58 l6-11 6 11z"/><rect x="117" y="38" width="22" height="16" rx="3"/><circle cx="121" cy="57" r="3"/><circle cx="135" cy="57" r="3"/>
      <path d="M228 34 l10-8 10 8 v20 h-20z"/><rect x="176" y="90" width="8" height="24"/><rect x="188" y="84" width="8" height="30"/><rect x="200" y="96" width="8" height="18"/>
      <circle cx="80" cy="152" r="6"/><path d="M71 170 q9-12 18 0z"/><circle cx="150" cy="150" r="9" fill="none" stroke={ink} strokeWidth="3"/><path d="M144 156 l-8 12 M156 156 l8 12" stroke={ink} strokeWidth="3"/>
      <path d="M232 144 q8-10 16 0 q8-10 16 0 l-16 18z" transform="translate(-8 0)"/></g>
  </>,
  orbit: ({ ink, paper, a, b }) => <>
    {[[40,30],[280,50],[260,170],[70,160],[210,24],[110,186],[300,120]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3?1.6:2.4} fill={paper} opacity=".7"/>)}
    <ellipse cx="160" cy="104" rx="124" ry="38" fill="none" stroke={b} strokeWidth="2.5" strokeDasharray="6 8" transform="rotate(-14 160 104)"/>
    <circle cx="160" cy="104" r="46" fill={a}/>
    <path d="M122 92 q38 14 76 -4 M118 112 q42 12 82 -2" stroke={ink} strokeOpacity=".35" strokeWidth="6" fill="none" strokeLinecap="round"/>
    <ellipse cx="160" cy="104" rx="74" ry="14" fill="none" stroke={paper} strokeWidth="5" transform="rotate(-14 160 104)"/>
    <g transform="translate(262 62) rotate(30)"><rect x="-7" y="-12" width="14" height="24" rx="4" fill={paper}/><rect x="-22" y="-5" width="13" height="10" fill={b}/><rect x="9" y="-5" width="13" height="10" fill={b}/></g>
  </>,
  coast: ({ ink, paper, a, b }) => <>
    <circle cx="252" cy="44" r="20" fill={paper}/>
    {[0,1,2].map(i=><g key={i} transform={`translate(${70+i*86} ${92-(i%2)*10})`}>
      <path d="M-30 30 H30 L20 44 H-20 Z" fill={[a,ink,'#d9a441'][i]}/><path d="M0 28 V-14 L-24 24 Z" fill={paper}/><path d="M4 28 V0 L22 24 Z" fill={paper} opacity=".8"/></g>)}
    <path d="M0 140 q20-12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V200 H0Z" fill={b}/>
    <path d="M0 164 q20-12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V200 H0Z" fill={ink}/>
    {[[86,176],[150,186],[214,174]].map(([x,y],i)=><path key={i} d={`M${x} ${y} q10-8 20 0 q-10 8 -20 0z m20 0 l7-5 v10z`} fill={paper}/>)}
  </>,
  drawer: ({ ink, paper, a, b }) => <>
    <rect x="62" y="14" width="196" height="150" rx="5" fill={ink}/>
    <rect x="72" y="24" width="176" height="26" fill="#8a5d38"/><circle cx="160" cy="37" r="4" fill={paper}/>
    <path d="M58 58H262L276 142H44Z" fill="#8a5d38" stroke={ink} strokeWidth="3"/>
    <path d="M72 64H248L258 126H62Z" fill={paper}/>
    <path d="M131 64L125 126M189 64L195 126" stroke={ink} strokeWidth="2" opacity=".5"/>
    <g stroke={ink} strokeWidth="2" strokeLinejoin="round"><path d="M96 94q-20-22-22-4 0 12 22 8 22 4 22-8-2-18-22 4z" fill={a}/><path d="M96 98q-13 6-9 14 6 3 9-10 3 13 9 10 4-8-9-14z" fill={a}/><path d="M96 86v24M96 86l-6-9M96 86l6-9" fill="none"/>
      <ellipse cx="160" cy="98" rx="11" ry="16" fill={b}/><path d="M160 82v32M149 90l-10-5M149 98h-12M149 106l-10 6M171 90l10-5M171 98h12M171 106l10 6M156 83l-5-9M164 83l5-9" fill="none"/>
      <path d="M224 82v32" strokeWidth="5" strokeLinecap="round"/><path d="M224 90q-24-13-25-3 1 8 25 7 24 1 25-7-1-10-25 3zM224 96q-20 0-21 7 3 7 21-3 18 10 21 3-1-7-21-7z" fill="#79acd9"/></g>
    <rect x="138" y="130" width="44" height="9" rx="2" fill="#e7b54e"/>
  </>,
  words: ({ ink, paper, a, b }) => <>
    {[0,1,2,3,4,5].map(i=>{const x=52+(i%3)*76, y=18+Math.floor(i/3)*66, open=i===0||i===4;return <g key={i} transform={`rotate(${[-3,2,-1,2,-2,3][i]} ${x+32} ${y+28})`}>
      <rect x={x} y={y} width="66" height="56" rx="5" fill={open?paper:b} stroke={ink} strokeWidth="2.5"/>
      {open ? <text x={x+33} y={y+34} textAnchor="middle" fontSize="16" fontWeight="800" fill={ink}>{i?'park':'tiger'}</text>
        : <><rect x={x+6} y={y+6} width="54" height="44" rx="3" fill="none" stroke={paper} strokeOpacity=".5" strokeWidth="1.5"/><text x={x+33} y={y+37} textAnchor="middle" fontSize="24" fontWeight="900" fill={paper}>?</text></>}</g>;})}
    <path d="M268 128l22 20" stroke={a} strokeWidth="9" strokeLinecap="round"/>
  </>,
  forge: ({ ink, paper, a, b }) => <>
    <path d="M92 104H214Q246 104 262 80H128V104M136 104Q136 130 112 138V156H212V138Q188 130 188 104" fill={b} stroke={ink} strokeWidth="3" strokeLinejoin="round"/>
    <rect x="138" y="52" width="40" height="28" rx="4" fill={a} stroke={ink} strokeWidth="2.5"/><text x="158" y="73" textAnchor="middle" fontSize="20" fontWeight="900" fill={paper}>17</text>
    <g transform="rotate(-24 236 40)"><rect x="196" y="24" width="46" height="26" rx="4" fill={paper} stroke={ink} strokeWidth="2.5"/><path d="M242 33H304V41H242Z" fill="#a9713f" stroke={ink} strokeWidth="2.5"/></g>
    {[['2',44,34,-8],['+',78,22,6],['3',104,46,-4],['×',58,74,5]].map(([t,x,y,d])=><g key={t} transform={`translate(${x} ${y}) rotate(${d})`}><rect x="-14" y="-15" width="28" height="30" rx="4" fill={'+×'.includes(t)?a:paper} stroke={ink} strokeWidth="2.5"/><text y="7" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>{t}</text></g>)}
  </>,
  robot: ({ ink, paper, a, b }) => <>
    <circle cx="268" cy="36" r="17" fill={a}/>
    {[[26,58,40],[72,40,34],[210,64,36],[252,78,44]].map(([x,y,w])=><g key={x}><rect x={x} y={y} width={w} height={150-y} fill={ink}/><path d={`M${x+9} ${y+14}h7m6 0h7M${x+9} ${y+32}h7m6 0h7`} stroke={a} strokeWidth="6"/></g>)}
    <path d="M0 146H320V200H0Z" fill={b}/><path d="M10 172H310" stroke={paper} strokeWidth="4" strokeDasharray="18 14"/>
    <path d="M160 46V30" stroke={ink} strokeWidth="4"/><circle cx="160" cy="27" r="6" fill={a}/>
    <rect x="116" y="46" width="88" height="86" rx="14" fill={paper} stroke={ink} strokeWidth="3"/>
    <rect x="128" y="58" width="64" height="30" rx="8" fill={ink}/><circle cx="146" cy="73" r="6" fill={a}/><circle cx="174" cy="73" r="6" fill={a}/>
    <rect x="136" y="98" width="48" height="26" rx="3" fill="#c98f55" stroke={ink} strokeWidth="2.5"/><path d="M160 98v26" stroke={ink} strokeWidth="2.5"/>
    <circle cx="134" cy="138" r="12" fill={ink}/><circle cx="186" cy="138" r="12" fill={ink}/><circle cx="134" cy="138" r="4" fill={paper}/><circle cx="186" cy="138" r="4" fill={paper}/>
  </>,
  atoll: ({ ink, paper, a, b }) => <>
    <path d="M78 30Q132 8 198 22T262 82Q264 132 198 148T84 138Q46 116 54 78T78 30Z" fill={b}/>
    <path d="M94 44Q138 26 190 36T244 84Q244 122 192 134T98 126Q66 108 72 80T94 44Z" fill={paper}/>
    {[-2,-1,0,1,2].map(i=><path key={i} d={`M${160+i*32} 34V136M84 ${85+i*22}H236`} stroke={ink} strokeOpacity={i?.2:.8} strokeWidth={i?1.5:3}/>)}
    <path d="M96 129L160 85L192 63" stroke={ink} strokeWidth="3" strokeDasharray="5 6" fill="none"/>
    <path d="M182 53l20 20M202 53l-20 20" stroke={a} strokeWidth="7" strokeLinecap="round"/>
    <path d="M88 128l5-36h10l5 36z" fill={a} stroke={ink} strokeWidth="2.5"/><path d="M91 110h14" stroke={paper} strokeWidth="6"/><rect x="91" y="82" width="14" height="10" fill="#e7b54e" stroke={ink} strokeWidth="2.5"/>
  </>,
  booth: ({ ink, paper, a, b }) => <>
    <path d="M0 22Q80 46 160 24T320 22" fill="none" stroke={ink} strokeWidth="2"/>
    {[28,72,116,204,248,292].map((x,i)=><path key={x} d={`M${x-9} 31h18l-9 17z`} fill={[a,paper,b][i%3]}/>)}
    {[[30,a],[122,b],[214,'#d49a1c']].map(([x,c],i)=><g key={x}>
      <rect x={x+6} y="82" width="64" height="70" fill={paper} stroke={ink} strokeWidth="2.5"/><rect x={x+6} y="118" width="64" height="34" fill={c} stroke={ink} strokeWidth="2.5"/>
      <path d={`M${x+8} 58H${x+68}L${x+78} 86H${x-2}Z`} fill={paper} stroke={ink} strokeWidth="2.5" strokeLinejoin="round"/>
      <path d={`M${x+20} 58H${x+32}L${x+30} 86H${x+14}ZM${x+44} 58H${x+56}L${x+62} 86H${x+46}Z`} fill={c}/>
      {Array.from({length:[3,0,1][i]},(_,n)=><g key={n} transform={`translate(${x+20+n*18} ${132+n%2*4})`} fill={ink}><circle r="7"/><path d="M-10 26q0-17 10-17t10 17z"/></g>)}</g>)}
  </>,
  marble: ({ ink, paper, a, b }) => <>
    <path d="M112 26H208M120 26V46Q82 58 82 98 82 146 126 150H194Q238 146 238 98 238 58 200 46V26" fill={paper} fillOpacity=".55" stroke={ink} strokeWidth="4" strokeLinejoin="round"/>
    {[[112,126,a,3],[144,130,b,8],[178,128,'#d49a1c',5],[209,122,a,10],[126,98,'#d49a1c',2],[160,100,a,7],[194,96,b,11]].map(([x,y,c,n])=><g key={n}><circle cx={x} cy={y} r="16" fill={c} stroke={ink} strokeWidth="2.5"/><text x={x} y={y+5} textAnchor="middle" fontSize="14" fontWeight="900" fill={paper}>{n}</text></g>)}
    <path d="M30 74q24-14 48 0t48 0 48 0 48 0 60-2" fill="none" stroke={paper} strokeWidth="13" strokeLinecap="round" opacity=".85"/>
    <path d="M62 54q22-10 44 0t44 0 44 0" fill="none" stroke={paper} strokeWidth="9" strokeLinecap="round" opacity=".6"/>
  </>,
  chain: ({ ink, paper, a, b }) => <>
    <path d="M0 112Q60 74 120 100T240 92T320 104V200H0Z" fill="#9dbb8a"/>
    <path d="M0 146H320" stroke={ink} strokeWidth="4"/>{Array.from({length:17},(_,i)=><path key={i} d={`M${i*20+4} 146v9`} stroke={ink} strokeWidth="5"/>)}
    {[[62,34,17],[40,22,12],[22,28,9]].map(([x,y,r])=><circle key={x} cx={x} cy={y} r={r} fill={paper}/>)}
    <path d="M66 58h16l-3 24h-10z" fill={ink}/><path d="M50 82h48v44H50q-14-20 0-44z" fill={a} stroke={ink} strokeWidth="3"/><rect x="94" y="60" width="34" height="66" rx="4" fill={a} stroke={ink} strokeWidth="3"/><rect x="101" y="68" width="20" height="20" rx="2" fill={paper} stroke={ink} strokeWidth="2.5"/>
    {[[140,'appl','e',b],[228,'eg','g','#d49a1c']].map(([x,head,tail,c])=><g key={x}><path d={`M${x-12} 116h12`} stroke={ink} strokeWidth="5"/><rect x={x} y="72" width="76" height="54" rx="5" fill={c} stroke={ink} strokeWidth="3"/><rect x={x+7} y="82" width="62" height="32" rx="3" fill={paper}/><text x={x+38} y="105" textAnchor="middle" fontSize="20" fontWeight="900" fill={ink}>{head}<tspan fill={a}>{tail}</tspan></text></g>)}
    {[62,84,112,156,200,244,288].map(x=><g key={x}><circle cx={x} cy="133" r="11" fill={ink}/><circle cx={x} cy="133" r="4" fill={paper}/></g>)}
  </>,
};

export function GameArt({ game, title, summary, plain = false }) {
  const i = series.indexOf(game);
  const uid = useId().replace(/:/g, '');
  if (i < 0) return null;
  const p = palettes[game];
  return <div className="game-art" aria-hidden="true" style={{ '--art-bg': p.bg, '--art-ink': p.ink, '--art-paper': p.paper }}>
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={`dot${uid}`} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".9" fill={p.ink} opacity=".09"/></pattern>
      </defs>
      <rect width="320" height="200" fill={p.bg}/>
      <rect width="320" height="200" fill={`url(#dot${uid})`}/>
      <g className="game-art__scene">{scenes[game](p)}</g>
    </svg>
    {!plain && <span>{title}{summary && <small>{summary}</small>}</span>}
  </div>;
}

export function MarqueeGame({ games, onIntro }) {
  const [index, setIndex] = useState(0);
  const featured = games.filter(game => game.id.startsWith('studio-')).slice(0,4);
  const tool = featured[index] || featured[0];
  if (!tool) return null;
  const game = tool.id.slice(7);
  return <section className={'billboard feature-'+game} aria-label="추천 전략 게임">
    <div className="container bill-content">
      <div className="bill-main">
        <div className="bill-copy" key={game}>
          <div className="bill-tag">이번 주 추천 게임 · 0{index+1}</div>
          <h1>{tool.title}</h1>
          <strong>{tool.level} · {tool.subject}　|　{[tool.desc.split(' · ')[0], playersText(tool), tool.minutes && `약 ${tool.minutes}분`].filter(Boolean).join(' · ')}</strong>
          <p>{tool.desc.split('. ').slice(1).join('. ')}</p>
          <div className="bill-buttons">
            <Link className="btn btn--dark" to={'/arena/'+game}>게임 입장 →</Link>
            <button type="button" className="btn btn--line" aria-haspopup="dialog" onClick={()=>onIntro(tool)}>게임 소개</button>
          </div>
        </div>
        <div className="bill-art" key={'art'+game}><GameArt game={game} plain /></div>
      </div>
      <div className="bill-switch">
        {featured.map((item,i)=><button key={item.id} aria-label={item.title+' 표지 보기'}
          aria-pressed={index===i} onClick={()=>setIndex(i)}><span>0{i+1}</span>{item.title}</button>)}
      </div>
    </div>
  </section>;
}
