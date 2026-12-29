// 반응식 타일 공장: 화학식은 그대로 두고 계수만 바꿔, 반응 전과 후의 원자 수를 같게 합니다.
//   atoms 는 [원소, 그림의 x, y]. 원자 수는 이 목록에서 세므로 그림과 계산이 늘 같습니다
const MATTER={
  H2:{f:'H₂',name:'수소',atoms:[['H',-9,0],['H',9,0]]},
  O2:{f:'O₂',name:'산소',atoms:[['O',-12,0],['O',12,0]]},
  N2:{f:'N₂',name:'질소',atoms:[['N',-12,0],['N',12,0]]},
  H2O:{f:'H₂O',name:'물',atoms:[['H',-15,10],['H',15,10],['O',0,-3]]},
  NH3:{f:'NH₃',name:'암모니아',atoms:[['H',-17,8],['H',17,8],['H',0,17],['N',0,-4]]},
  H2O2:{f:'H₂O₂',name:'과산화 수소',atoms:[['H',-22,12],['H',22,-12],['O',-11,0],['O',11,0]]},
  CH4:{f:'CH₄',name:'메테인',atoms:[['H',-16,-11],['H',16,-11],['H',-16,12],['H',16,12],['C',0,0]]},
  CO2:{f:'CO₂',name:'이산화 탄소',atoms:[['O',-21,0],['O',21,0],['C',0,0]]},
  NaHCO3:{f:'NaHCO₃',name:'탄산수소 나트륨',atoms:[['Na',-29,0],['O',-8,-15],['O',-8,15],['O',19,0],['H',34,-9],['C',3,0]]},
  Na2CO3:{f:'Na₂CO₃',name:'탄산 나트륨',atoms:[['Na',-31,-10],['Na',31,10],['O',-13,8],['O',13,-10],['O',3,18],['C',0,0]]},
};
const REACTIONS=[
  {name:'물 만들기',fact:'수소가 타면 산소와 결합해 물이 됩니다.',left:['H2','O2'],right:['H2O'],best:[2,1,2]},
  {name:'암모니아 만들기',fact:'공기 속 질소로 비료의 원료인 암모니아를 만듭니다.',left:['N2','H2'],right:['NH3'],best:[1,3,2]},
  {name:'과산화 수소 분해',fact:'상처에 바른 과산화 수소수에서 거품이 나는 까닭입니다.',left:['H2O2'],right:['H2O','O2'],best:[2,2,1]},
  {name:'메테인 연소',fact:'도시가스의 주성분인 메테인이 탈 때 일어나는 반응입니다.',left:['CH4','O2'],right:['CO2','H2O'],best:[1,2,1,2]},
  {name:'탄산수소 나트륨 분해',fact:'베이킹 소다를 넣은 반죽이 구울 때 부푸는 까닭입니다.',left:['NaHCO3'],right:['Na2CO3','H2O','CO2'],best:[2,1,1,1]},
];
const ELEMENT={H:'수소',O:'산소',N:'질소',C:'탄소',Na:'나트륨'};
const MAX=6;
// 물질 목록과 계수로 원소마다 원자 수를 셉니다
const count=(names,coef)=>names.reduce((sum,m,i)=>{for(const [el] of MATTER[m].atoms)sum[el]=(sum[el]||0)+coef[i];return sum;},{});
const tally=(r,coef)=>{const a=count(r.left,coef),b=count(r.right,coef.slice(r.left.length));return Object.keys(a).map(el=>({el,before:a[el],after:b[el]||0}));};
const balanced=(r,coef)=>tally(r,coef).every(t=>t.before===t.after);
const gcdAll=list=>list.reduce(function g(a,b){return b?g(b,a%b):a;});
const formula=(r,coef)=>{const part=(m,i)=>(coef[i]>1?coef[i]:'')+MATTER[m].f;return r.left.map((m,i)=>part(m,i)).join(' + ')+' → '+r.right.map((m,i)=>part(m,i+r.left.length)).join(' + ');};
const plantPoints=(tries,simple)=>[10,6][tries]-(simple?0:3);
let round,score,coef,tries,seen;
function start(){round=score=0;begin();}
function begin(){
  const r=REACTIONS[round]; coef=r.best.map(()=>1); tries=0; seen=false; // seen: 원자 수 계기판이 켜졌는가
  board(scene.view(r),progress(round,REACTIONS.length,score)); scene.sync();
}
function change(i,by){ const v=coef[i]+by; if(v<1||v>MAX)return; coef=coef.map((c,k)=>k===i?v:c); scene.sync(i); }
function runPlant(){
  const r=REACTIONS[round], ok=balanced(r,coef), simple=gcdAll(coef)===1, last=ok||tries===1;
  freeze(); seen=true;
  scene.play(ok,()=>{
    const off=tally(r,coef).filter(t=>t.before!==t.after).map(t=>ELEMENT[t.el]+' 원자가 반응 전 '+t.before+'개, 반응 후 '+t.after+'개').join('<br>');
    if(!last){tries++;thaw();scene.retry();nope('원자 수가 아직 달라요. 계수를 고쳐 한 번 더 맞춰 보세요.\n'+off.replace(/<br>/g,'\n'));return;}
    const gain=ok?plantPoints(tries,simple):0, names=[...r.left,...r.right];
    score+=gain; hud(progress(round,REACTIONS.length,score));
    verdict=ok?(simple?'right':'partial'):'wrong';
    solution={answer:formula(r,r.best),steps:tally(r,r.best).map(t=>ELEMENT[t.el]+' 원자: 반응 전 '+t.before+'개, 반응 후 '+t.after+'개').join('<br>')};
    outcome('+'+gain+'점 · '+(!ok?off:simple?formula(r,r.best):'원자 수는 맞지만 계수를 더 줄일 수 있어요.')+'<br>계수의 비는 '+names.map(m=>MATTER[m].name).join(' : ')+' = '+r.best.join(' : '),round===REACTIONS.length-1,()=>{
      if(++round===REACTIONS.length) finish('반응식 완성 · '+score+'점','화학식의 작은 숫자를 바꾸면 다른 물질이 됩니다. 그래서 반응식은 앞의 계수만 바꿔 맞춥니다.');
      else begin();
    });
  });
}
