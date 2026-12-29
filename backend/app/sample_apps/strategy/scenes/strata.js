// 절벽의 증언: 해 질 녘의 협곡. 왼쪽 절벽은 그려 둔 그림이 아니라 일어난 일을 차례대로 겪게 해서 만든 단면입니다. 학생이 정한 차례대로 시간을 다시 돌리면 그 차례가 만드는 절벽이 나타납니다.
css(`
:root{--bg:#0d0807;--light:#7a4526;--lx:30%;--ly:22%;--key:#f3c98b;--strip:#1a100c;--go:#f3c98b;--go-ink:#241206;--pick:#f3c98b;--pick-ink:#241206}
/* 노을과 먼 바위산 */
.st-sky{position:absolute;left:-50vw;right:-50vw;top:-60vh;bottom:-40vh;z-index:-3;background:linear-gradient(#120c12,#37202a 34%,#8a4530 58%,#d98a4a 72%,#2a1710 72.1%)}
.st-mesa{position:absolute;left:-50vw;right:-50vw;bottom:calc(var(--u)*5);height:calc(var(--u)*17);z-index:-2;background:linear-gradient(#5a2f22,#2a1710);clip-path:polygon(0 60%,7% 58%,9% 30%,17% 28%,19% 55%,30% 58%,60% 60%,71% 56%,73% 22%,78% 20%,86% 22%,88% 48%,95% 50%,97% 36%,100% 35%,100% 100%,0 100%)}
.st-cliff{position:absolute;left:0;top:calc(var(--u)*.2);width:calc(var(--u)*63);height:calc(var(--u)*34.650);filter:drop-shadow(0 calc(var(--u)*.8) calc(var(--u)*1.4) #000b)}
.st-cliff canvas{display:block;width:100%;height:100%;clip-path:polygon(.7% 0,.2% 18%,1% 33%,.3% 47%,1.1% 61%,.4% 78%,0 100%,100% 100%,99.6% 84%,99% 70%,99.8% 55%,99.1% 41%,99.7% 26%,99.2% 0)}
/* 절벽 아래에 쌓인 돌무더기 */
.st-floor{position:absolute;left:-50vw;right:-50vw;top:calc(var(--u)*33.2);bottom:-40vh;z-index:0;background:linear-gradient(#5a3420,#1d100a calc(var(--u)*4));clip-path:polygon(0 calc(var(--u)*.7),8% calc(var(--u)*.3),17% calc(var(--u)*.9),26% calc(var(--u)*.2),34% calc(var(--u)*.8),43% calc(var(--u)*.3),52% calc(var(--u)*1),61% calc(var(--u)*.4),70% calc(var(--u)*.9),80% calc(var(--u)*.2),91% calc(var(--u)*.8),100% calc(var(--u)*.3),100% 100%,0 100%)}
.st-tag{position:absolute;translate:-50% -50%;padding:.1em .45em;font-size:calc(var(--u)*1.75);font-weight:800;line-height:1.35;white-space:nowrap;color:#24150b;background:#f7ecd2;box-shadow:0 calc(var(--u)*.15) calc(var(--u)*.4) #0009;transition:opacity .2s}.st-tag.is-mark{color:#fff;background:#9b2718;font-family:var(--math);font-size:calc(var(--u)*2.1);line-height:1.1}
.st-cliff.is-run .st-tag{opacity:0}.st-now{position:absolute;left:calc(var(--u)*1.4);top:calc(var(--u)*1);padding:.25em .8em;font-size:calc(var(--u)*2);font-weight:800;color:#24150b;background:#f3c98b}.st-now:empty{display:none}
/* 조사 수첩: 일어난 일 */
.st-list{position:absolute;left:calc(var(--u)*66);right:0;top:calc(var(--u)*-.8);bottom:calc(var(--u)*-.2);display:grid;grid-template-rows:auto;grid-auto-rows:minmax(0,1fr);gap:calc(var(--u)*.75);padding:calc(var(--u)*1.2) calc(var(--u)*1.4) calc(var(--u)*1.5) calc(var(--u)*2.8);background:linear-gradient(90deg,#5b3a20 0 calc(var(--u)*1.5),#0000 0),linear-gradient(168deg,#f0e2c0,#d6c194);box-shadow:0 calc(var(--u)*.8) calc(var(--u)*2) #000b}.st-list::before{content:"";position:absolute;left:calc(var(--u)*.55);top:4%;bottom:4%;width:calc(var(--u)*.4);background:repeating-linear-gradient(#d9b98a 0 calc(var(--u)*.9),#0000 0 calc(var(--u)*1.9))}
.st-list p{font-size:calc(var(--u)*1.8);font-weight:700;color:#5a3b1c;line-height:1.3}
.st-list button{display:grid;grid-template-columns:calc(var(--u)*3.4) minmax(0,1fr);align-items:center;gap:calc(var(--u)*1.1);min-height:0;max-height:calc(var(--u)*6);padding:0 calc(var(--u)*.9);border:0;text-align:left;color:#24150b;background:#fff9e8;box-shadow:0 calc(var(--u)*.2) calc(var(--u)*.4) #0005;font-size:calc(var(--u)*1.950);font-weight:700;line-height:1.24;letter-spacing:-.02em}
.st-list button i{display:grid;place-items:center;width:calc(var(--u)*3.2);height:calc(var(--u)*3.2);border-radius:50%;box-shadow:inset 0 0 0 calc(var(--u)*.18) #b99a68;font:800 calc(var(--u)*2.1)/1 var(--sign);color:#fff}
.st-list button:hover:not(:disabled){background:#fffdf6}.st-list button.active,.st-list button.active:hover:not(:disabled){color:#24150b;background:#f6d695}.st-list button.active i{background:#9b2718;box-shadow:none}.st-list button.is-now{outline:calc(var(--u)*.35) solid #9b2718}.st-list button.is-true i{background:#1d7a4c}
@media(max-width:700px){#stage .play :is(.st-sky,.st-mesa,.st-floor){display:none}#stage .play .st-cliff{height:auto;aspect-ratio:60/33;background:linear-gradient(#4a2a2c,#c97c45)}.st-tag{font-size:16px;padding:0 .3em}.st-tag.is-mark{font-size:18px}.st-now{font-size:16px;left:8px;top:8px}#stage .play .st-list{grid-auto-rows:auto;gap:8px;padding:14px 12px 14px 24px}.st-list p{font-size:17px}.st-list button{grid-template-columns:38px 1fr;gap:12px;min-height:54px;max-height:none;padding:6px 12px;font-size:18px}.st-list button i{width:36px;height:36px;font-size:19px}}
`);
// 바위의 빛깔과 결. 결은 쌓일 때의 자리(tu, tv)를 따라 그려서 지층이 휘거나 끊기면 함께 휘고 끊깁니다
const ST_ROCK=[null,[96,92,96],[205,160,98],[176,174,160],[142,104,74],[45,42,47],[196,142,128]];
const stHash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
const stNoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return (stHash(i,j)*(1-u)+stHash(i+1,j)*u)*(1-v)+(stHash(i,j+1)*(1-u)+stHash(i+1,j+1)*u)*v;};
function stGrain(id,u,v){ // u, v 는 1칸 = 12
  if(id===1){const k=((v%9)+9)%9;return (k<2.2?.66:k<4?1.12:1)*(.9+.2*stNoise(u/40,v/3));}
  if(id===2){const w=v+3*Math.sin(u/60),k=((w%22)+22)%22;return (k<2.2?.72:1)*(.93+.13*stHash(u>>1,v>>1)+.08*stNoise(u/22,v/6));}
  if(id===3){const k=((v%26)+26)%26,row=Math.floor(v/26),c=((u+(row&1)*24)%48+48)%48;return (k<2.6||c<2.4?.66:1)*(.94+.12*stNoise(u/9,v/9));}
  if(id===4){const k=((v%42)+42)%42;let g=k<2.6?.6:.9;const i=Math.floor(u/15),j=Math.floor(v/15);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const h=stHash(i+a,j+b+77),x=(i+a+.5+(h-.5)*.5)*15-u,y=(j+b+.5+(stHash(j+b,i+a)-.5)*.4)*15-v,r=3.400+h*4.200,d=Math.hypot(x*.8,y);if(d<r)g=(h>.5?1.45:1.14)*(1.08-.26*d/r);}return g;}
  if(id===5)return .84+.4*stNoise(u/7,v/16);
  const h=stHash(u>>2,v>>2);return h>.86?.42:h>.6?1.24:h>.4?.86:1;
}
const ST_SCALE=17;
const scene={
  // 처음 하는 사람에게 비춰 줄 곳과 할 말 (board.html 의 tour)
  guide:[
    ['.st-cliff','절벽의 단면입니다. <mark>f</mark>는 지층을 끊은 단층, <mark>u</mark>는 비바람에 깎인 침식면입니다'],
    ['.st-list','오른쪽 일을 <mark>먼저 일어난 것부터</mark> 차례로 누르세요. 다시 누르면 번호가 빠집니다'],
    ['#commit','다 고르고 <mark>시간 돌리기</mark>를 누르면, 정한 차례대로 땅이 다시 만들어집니다'],
  ],
  mat:'paper',
  prop:()=>art(280,190,'<rect width="280" height="190" fill="#8a4530"/><path d="M0 40h280v40H0z" fill="#cda062"/><path d="M0 80h150l-9 30H0zM150 96h130v30H141z" fill="#605c60"/><path d="M0 110h141l-15 46H0zM141 126h139v64H112l14-34z" fill="#b0aea0"/><path d="M0 156h126l-14 34H0z" fill="#8e684a"/><path d="M168 34L108 190" stroke="#9b2718" stroke-width="5"/><path d="M0 40q35-9 70 0t70 0 70 0 70 0" fill="none" stroke="#2a140c" stroke-width="4"/><g fill="#f7ecd2"><circle cx="52" cy="60" r="15"/><circle cx="222" cy="112" r="15"/></g><g font-size="19" font-weight="800" fill="#24150b" text-anchor="middle"><text x="52" y="67">2</text><text x="222" y="119">1</text></g>'),
  view(){
    return playfield('st',{ask:'먼저 일어난 일부터 <mark>차례대로</mark> 번호를 붙이세요',go:goButton('시간 돌리기','commit','모든 일에 번호를 붙여 주세요'),
      tip:['지층은 아래에서부터 쌓입니다. 끊긴 것은 끊은 것보다 먼저 있었습니다','침식면 u 위의 지층은 깎인 다음에 쌓였습니다','단층과 암석이 만나는 곳을 보세요. 무엇이 무엇을 끊었나요?','지층 안의 줄무늬까지 함께 휘었거나 기울었는지 보세요','끊기고, 뚫리고, 깎인 자리를 하나씩 짚어 보세요'][round]},
      `<div class="st-sky" aria-hidden="true"></div><div class="st-mesa" aria-hidden="true"></div>
      <div class="st-cliff" id="st-cliff" role="img" aria-label="절벽의 단면"><canvas id="st-land" width="${60*ST_SCALE}" height="${33*ST_SCALE}"></canvas><span id="st-tags"></span><b class="st-now" id="st-now"></b></div>
      <div class="st-floor" aria-hidden="true"></div>
      <div class="st-list"><p>일어난 일</p>${cards.map(i=>`<button data-no="${i}" aria-pressed="false"><i></i><span>${eventText(cliff.ev[i])}</span></button>`).join('')}</div>`);
  },
  paint(g){
    const cv=$('st-land'); if(!cv)return; const {w,h,mat,tu,tv,ln}=g, c=cv.getContext('2d'), img=c.createImageData(w,h), d=img.data, s=g.scale;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const p=j*w+i, id=mat[p]; if(!id)continue;
      const q=((h-1-j)*w+i)*4, base=ST_ROCK[id];
      let k=stGrain(id,tu[p],tv[p]);
      const crag=stNoise(i/s*.9+7,j/s*.22+3), top=j+Math.round(.5*s)<h&&!mat[Math.min(h-1,j+Math.round(.35*s))*w+i]?1.22:1;
      k*=(.74+.46*crag)*(.8+.32*j/h)*top;
      let r=base[0]*k,gr=base[1]*k,b=base[2]*k;
      if(ln[p]===3){r=r*.72+44;gr=gr*.5;b=b*.42;}
      if(ln[p]===2){r=52;gr=22;b=14;}
      if(ln[p]===1){r=24;gr=8;b=6;}
      // 다른 암석과 맞닿은 곳에는 가는 선을 넣어 또렷하게
      const other=(a,b2)=>a>=0&&a<w&&b2>=0&&b2<h&&mat[b2*w+a]&&mat[b2*w+a]!==id;
      if(!ln[p]&&(other(i+1,j)||other(i,j+1)||other(i+2,j)||other(i,j+2))){r*=.45;gr*=.4;b*=.4;}
      d[q]=r;d[q+1]=gr;d[q+2]=b;d[q+3]=255;
    }
    c.putImageData(img,0,0);
  },
  // 암석 이름과 f, u 를 붙일 자리: 그 암석이 가장 넓게 보이는 곳을 찾습니다
  tags(g){
    const {w,h,mat,ln,scale:s}=g, out=[], at=(x,y)=>{if(x<0||y<0||x>=60||y>=33)return -1;const j=Math.floor(y*s)*w,i=Math.floor(x*s);for(let k=0;k<s/2;k+=3)if(ln[j+i+k]===1)return -1;return mat[j+i];}, spots=[];
    const free=(x,y)=>spots.every(([a,b])=>Math.abs(a-x)>8||Math.abs(b-y)>3);
    const place=(id,html,cls='')=>{let best=null;for(let y=1.500;y<32;y+=.5)for(let x=5;x<56;x+=1){if(at(x,y)!==id||!free(x,y))continue;let up=0,dn=0,l=0,r=0;while(up<4&&at(x,y+up+.5)===id)up+=.5;while(dn<4&&at(x,y-dn-.5)===id)dn+=.5;while(l<6&&at(x-l-.5,y)===id)l+=.5;while(r<6&&at(x+r+.5,y)===id)r+=.5;const v=Math.min(up,dn)*2+Math.min(l,r)-Math.abs(x-49)*.03;if(!best||v>best[0])best=[v,x,y];}if(best){spots.push([best[1],best[2]]);out.push([best[1],best[2],html,cls]);}};
    const line=(code,name,from,to,step)=>{for(let y=from;step>0?y<to:y>to;y+=step)for(let i=Math.round(4*s);i<56*s;i++)if(ln[Math.floor(y*s)*w+i]===code&&free(i/s,y)){spots.push([i/s,y]);out.push([i/s,y,name,'is-mark']);return;}};
    line(1,'f',4,30,.25);
    if(ln.includes(2)){for(const x of [55,6,50,12,30,44,36,20]){let y=-1;for(let j=h-1;j>=0;j--)if(ln[j*w+Math.floor(x*s)]===2){y=j/s;break;}// 뚫고 들어온 암석이 잘린 자리는 가리지 않습니다
      const cut=[-4,-3,-2,-1,0,1,2,3,4].some(d=>[5,6].includes(at(x+d,y-1))||[5,6].includes(at(x+d,y+1)));if(y>0&&!cut&&free(x,y)){spots.push([x,y]);out.push([x,y,'u','is-mark']);break;}}}
    ROCKS.forEach((n,id)=>{if(id&&mat.includes(id))place(id,n);});
    $('st-tags').innerHTML=out.map(([x,y,t,c])=>`<span class="st-tag ${c}" style="left:${(x/60*100).toFixed(2)}%;top:${((1-y/33)*100).toFixed(2)}%">${t}</span>`).join('');
  },
  sync(click){
    if(this.shown!==cliff){this.shown=cliff;this.land=history(cliff.ev,ST_SCALE);}
    if(!click){this.paint(this.land);this.tags(this.land);}
    stage.querySelectorAll('[data-no]').forEach(b=>{const at=order.indexOf(Number(b.dataset.no));b.classList.toggle('active',at>=0);b.setAttribute('aria-pressed',at>=0);b.querySelector('i').textContent=at<0?'':at+1;});
    bind('no',i=>number(i)); $('commit').disabled=order.length<cliff.ev.length; on('commit',replay);
    if(click)sound((noise,tone)=>{noise(0,.08,'bandpass',2400,1500,.2);tone(.02,.06,'triangle',300,220,.1);});
  },
  // 정한 차례대로 땅을 다시 만듭니다
  play(ok,done){
    const box=$('st-cliff'), step=ok?620:520, last=ok||tries===1; box.classList.add('is-run'); tell('정한 차례대로 시간을 돌립니다');
    let g=blank(ST_SCALE); this.paint(g);
    order.forEach((x,k)=>after(250+k*step,()=>{
      const e=cliff.ev[x]; g=happen(g,e); this.paint(g); $('st-now').textContent=(k+1)+'. '+eventText(e);
      stage.querySelectorAll('[data-no]').forEach(b=>b.classList.toggle('is-now',Number(b.dataset.no)===x));
      sound((noise,tone)=>({dep:()=>noise(0,.45,'lowpass',700,260,.4),cut:()=>noise(0,.5,'bandpass',2600,900,.26),dike:()=>{noise(0,.45,'lowpass',200,620,.6);tone(0,.4,'sine',50,86,.4);},fault:()=>{noise(0,.3,'lowpass',900,90,.9);tone(0,.4,'sine',62,34,.6);},bend:()=>tone(0,.5,'sine',70,44,.5),tilt:()=>tone(0,.5,'sine',44,70,.5)})[e.op]());
    }));
    const end=250+order.length*step;
    after(end+150,()=>{stage.querySelectorAll('.is-now').forEach(b=>b.classList.remove('is-now'));$('st-now').textContent=ok?'지금의 절벽과 똑같습니다':'이 차례로는 다른 절벽이 됩니다';tell($('st-now').textContent);sound((noise,tone)=>ok?chime(tone):buzz(tone));});
    after(end+(ok?1100:1500),()=>{
      if(last){this.paint(this.land);this.tags(this.land);box.classList.remove('is-run');$('st-now').textContent='';stage.querySelectorAll('[data-no]').forEach(b=>{b.classList.add('active','is-true');b.querySelector('i').textContent=Number(b.dataset.no)+1;});}
      done();
    });
  },
  retry(){ $('st-cliff').classList.remove('is-run'); $('st-now').textContent=''; stage.querySelectorAll('button').forEach(b=>b.disabled=false); this.sync(); tell('어긋난 곳부터 번호를 빼고 다시 붙여 보세요'); },
};
