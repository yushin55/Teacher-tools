// 암호실의 원판: 가로챈 전문의 실마리로 원판을 몇 칸 돌렸는지(열쇠) 알아냅니다. 원판이 여러 장이면 글자마다 차례로 번갈아 씁니다.
//   plain 원래 글 · keys 원판마다 밀린 칸 수(A 가 몇 칸 뒤의 글자가 되는지) · clue first 첫 낱말을 안다 / last 끝 낱말을 안다 / freq E 가 가장 많다
const WIRES=[
  [{plain:'HELLO THIS IS EAGLE',keys:[3],clue:'first'},{plain:'HELLO MEET ME TONIGHT',keys:[7],clue:'first'}],
  [{plain:'MEET ME WHERE THE THREE TREES END',keys:[11],clue:'freq'},{plain:'SEE THE GREEN DESK BEFORE SEVEN',keys:[5],clue:'freq'}],
  [{plain:'AGENT NINE IS AT THE DOOR',keys:[4,9],clue:'first'},{plain:'DANGER DO NOT OPEN THE BOX',keys:[2,15],clue:'first'}],
  [{plain:'LOOK UNDER THE OLD CLOCK OVER',keys:[6,13],clue:'last'},{plain:'MEET AT THE BLUE GATE OVER',keys:[8,3],clue:'last'}],
  [{plain:'SECRET MEETING AT MIDNIGHT',keys:[3,8,19],clue:'first'},{plain:'THE MAP IS UNDER THE ROOF OVER',keys:[5,1,20],clue:'last'}],
];
const AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const shift=(ch,k)=>AZ[(AZ.indexOf(ch)+k%26+26)%26];
// 띄어쓰기는 세지 않고, 글자마다 원판을 차례로 바꿔 가며 밉니다
function run(text,keys,way){let n=0;return [...text].map(ch=>ch===' '?ch:shift(ch,way*keys[n++%keys.length])).join('');}
const encode=(text,keys)=>run(text,keys,1), decode=(text,keys)=>run(text,keys,-1);
// 글자마다 어느 원판을 쓰는지. 빈칸은 -1
const wheelOf=(text,n)=>{let k=0;return [...text].map(ch=>ch===' '?-1:k++%n);};
const count=text=>Object.entries([...text.replaceAll(' ','')].reduce((m,c)=>({...m,[c]:(m[c]||0)+1}),{})).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));
const knownWord=w=>w.clue==='freq'?'E':w.clue==='first'?w.plain.split(' ')[0]:w.plain.split(' ').at(-1);
const clueText=w=>w.clue==='first'?'첫 낱말은 '+knownWord(w):w.clue==='last'?'끝 낱말은 '+knownWord(w):'영어 글에는 E가 가장 많이 나온다';
const wirePoints=(right,n,tries)=>right===n?[10,6][tries]:n>1&&right===n-1?3:0;
let round,score,wires,wire,secret,keys,moved,tries;
function start(){round=score=0;wires=WIRES.map(list=>shuffle(list)[0]);begin();}
function begin(){
  wire=wires[round]; secret=encode(wire.plain,wire.keys); keys=wire.keys.map(()=>0); moved=false; tries=0;
  board(scene.view(),progress(round,wires.length,score)); scene.sync();
}
function rotate(i,by){keys[i]=(keys[i]+by+26)%26;moved=true;scene.sync(i);}
function decipher(){
  const n=wire.keys.length, ok=keys.map((k,i)=>k===wire.keys[i]), right=ok.filter(Boolean).length, last=right===n||tries===1;
  freeze(); $('status').textContent='';
  scene.play(right===n,decode(secret,keys),()=>{
    if(!last){tries++;thaw();scene.retry();nope(right?'원판 '+n+'장 가운데 '+right+'장만 맞았어요. 글자의 색과 같은 색의 원판을 맞추세요.':wire.clue==='freq'?'막대그래프에서 가장 긴 글자가 E가 되도록 원판을 돌려 보세요.':'암호 글자가 아는 낱말의 글자가 되도록 한 글자씩 맞대어 보세요.');return;}
    const gain=wirePoints(right,n,tries), known=knownWord(wire); score+=gain; hud(progress(round,wires.length,score));
    verdict=right===n?'right':gain?'partial':'wrong';
    const top=count(secret)[0], at=wire.clue==='last'?secret.replaceAll(' ','').length-known.length:0, letters=secret.replaceAll(' ','');
    const how=wire.clue==='freq'?'암호문에 가장 많이 나온 '+top[0]+'('+top[1]+'번)를 E로 보면 '+wire.keys[0]+'칸 밀린 암호입니다':wire.keys.map((k,i)=>{const p=[...known].findIndex((_,x)=>(at+x)%n===i);return letters[at+p]+' → '+known[p]+'이므로 '+(n>1?(i+1)+'번 원판은 ':'')+k+'칸';}).join(', ')+'입니다';
    const many=(26**n).toLocaleString('ko-KR');
    solution={answer:wire.keys.join(', ')+'칸',steps:how+'.<br>원래 글: '+wire.plain+'<br>원판이 '+n+'장이면 맞춰 볼 열쇠가 '+many+'가지입니다.'};
    outcome('+'+gain+'점 · '+how+'.<br>원래 글은 '+wire.plain+'입니다.',round===wires.length-1,()=>{
      if(++round===wires.length) finish('해독 완료 · '+score+'점','열쇠가 26가지뿐인 암호는 금방 풀립니다. 원판을 늘리면 가짓수가 크게 늘지만, 아는 낱말이 하나라도 새어 나가면 그 틈으로 풀립니다.');
      else begin();
    });
  });
}
