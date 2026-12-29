// 초상화의 방: 가문의 초상화(가계도)를 보고 은발이 어떻게 유전되는지, 각 사람의 유전자형은 무엇인지 추리합니다.
//   은발은 한 쌍의 대립유전자로 정해지는 가상의 형질입니다. A 는 우성, a 는 열성
//   mode 'D' 은발이 우성(상염색체) · 'R' 은발이 열성(상염색체) · 'X' 은발이 열성(X 염색체). told 가 있으면 라운드 시작에 알려 줍니다
//   답은 적어 두지 않고, 초상화와 맞는 유전자형을 모두 따져 구합니다(solve). tests 가 답이 하나로 정해지는지 확인합니다
//   people: [이름, 성별, 은발, 세대, 가로 자리(0~1), 아버지, 어머니]   ask: 빈 명패 세 개
const WALL=(told,modes,rows,ask,why)=>({told,modes,people:rows.map(([name,sex,silver,gen,x,dad=-1,mom=-1])=>({name,sex,silver:!!silver,gen,x,dad,mom})),ask,why});
const ROOMS=[
  [WALL('R',['R'],[['아버지','m',0,0,.3],['어머니','f',0,0,.7],['아들','m',1,1,.3,0,1],['딸','f',0,1,.7,0,1]],[{of:2},{of:0},{of:3}],
    ['아들은 열성인 은발이므로 aa입니다.','아들에게 a를 하나 주었는데 흑발이므로 아버지는 Aa입니다. 어머니도 같습니다.','부모가 모두 Aa이므로 흑발인 딸은 AA일 수도, Aa일 수도 있습니다.']),
   WALL('R',['R'],[['아버지','m',1,0,.3],['어머니','f',0,0,.7],['딸','f',1,1,.3,0,1],['아들','m',0,1,.7,0,1]],[{of:0},{of:1},{of:3}],
    ['아버지는 열성인 은발이므로 aa입니다.','딸이 은발(aa)이므로 어머니도 a를 하나 가지고 있습니다. 흑발이니 Aa입니다.','아들은 아버지에게서 a를 받았고 흑발이므로 Aa입니다.'])],
  [WALL('D',['D'],[['아버지','m',1,0,.3],['어머니','f',0,0,.7],['아들','m',0,1,.3,0,1],['딸','f',1,1,.7,0,1]],[{of:1},{of:0},{of:3}],
    ['은발이 우성이므로 흑발인 어머니는 aa입니다.','흑발인 아들(aa)에게 a를 주었으므로 은발인 아버지는 Aa입니다.','딸은 어머니에게서 a를 받았고 은발이므로 Aa입니다.']),
   WALL('D',['D'],[['아버지','m',1,0,.3],['어머니','f',1,0,.7],['아들','m',0,1,.3,0,1],['딸','f',1,1,.7,0,1]],[{of:2},{of:1},{of:3}],
    ['은발이 우성이므로 흑발인 아들은 aa입니다.','아들에게 a를 주었는데 은발이므로 어머니는 Aa입니다. 아버지도 같습니다.','부모가 모두 Aa이므로 은발인 딸은 AA일 수도, Aa일 수도 있습니다.'])],
  [WALL('',['D','R'],[['아버지','m',1,0,.3],['어머니','f',1,0,.7],['큰아들','m',1,1,.16,0,1],['딸','f',0,1,.5,0,1],['작은아들','m',1,1,.84,0,1]],[{mode:1},{of:0},{next:[0,1],silver:1}],
    ['은발인 부모에게서 흑발인 딸이 태어났으므로 은발이 우성입니다.','흑발인 딸(aa)에게 a를 주었으므로 아버지는 Aa입니다.','Aa와 Aa 사이에서 은발(AA, Aa)이 태어날 확률은 3/4입니다.']),
   WALL('',['D','R'],[['아버지','m',0,0,.3],['어머니','f',0,0,.7],['큰딸','f',0,1,.16,0,1],['아들','m',1,1,.5,0,1],['작은딸','f',0,1,.84,0,1]],[{mode:1},{of:1},{next:[0,1],silver:1}],
    ['흑발인 부모에게서 은발인 아들이 태어났으므로 은발이 열성입니다.','은발인 아들(aa)에게 a를 주었으므로 어머니는 Aa입니다.','Aa와 Aa 사이에서 은발(aa)이 태어날 확률은 1/4입니다.'])],
  [WALL('X',['X'],[['할아버지','m',1,0,.18],['할머니','f',0,0,.5],['어머니','f',0,1,.34,0,1],['아버지','m',0,1,.7],['아들','m',1,2,.34,3,2],['딸','f',0,2,.7,3,2]],[{of:0},{of:2},{next:[3,2],silver:1,sex:'m'}],
    ['남자는 X 염색체가 하나뿐이므로 은발인 할아버지는 XᵃY입니다.','어머니는 할아버지에게서 Xᵃ를 받았고 흑발이므로 XᴬXᵃ입니다.','XᴬY와 XᴬXᵃ 사이에서 태어나는 네 경우 가운데 은발인 아들(XᵃY)은 하나이므로 1/4입니다.']),
   WALL('X',['X'],[['아버지','m',0,0,.3],['어머니','f',1,0,.7],['아들','m',1,1,.3,0,1],['딸','f',0,1,.7,0,1]],[{of:1},{of:3},{next:[0,1],silver:1}],
    ['여자가 열성 형질을 나타내려면 두 X 염색체에 모두 a가 있어야 하므로 XᵃXᵃ입니다.','딸은 어머니에게서 Xᵃ를, 아버지에게서 Xᴬ를 받아 XᴬXᵃ입니다.','아들은 모두 어머니의 Xᵃ를 받아 은발이고, 딸은 모두 흑발입니다. 그래서 1/2입니다.'])],
  [WALL('',['D','R','X'],[['할아버지','m',0,0,.18],['할머니','f',0,0,.5],['딸','f',1,1,.34,0,1],['사위','m',0,1,.7],['손녀','f',0,2,.34,3,2],['손자','m',1,2,.7,3,2]],[{mode:1},{of:3},{next:[3,2],silver:1}],
    ['흑발인 부모에게서 은발인 딸이 태어났으므로 열성입니다. X 염색체에 있다면 은발인 딸의 아버지도 은발이어야 하므로 상염색체 유전입니다.','손자가 은발(aa)이므로 흑발인 사위도 a를 하나 가지고 있습니다. 그래서 Aa입니다.','사위 Aa와 딸 aa 사이에서 은발(aa)이 태어날 확률은 1/2입니다.']),
   WALL('',['D','R','X'],[['할아버지','m',0,0,.18],['할머니','f',1,0,.5],['딸','f',1,1,.34,0,1],['사위','m',1,1,.7],['손녀','f',1,2,.34,3,2],['손자','m',0,2,.7,3,2]],[{mode:1},{of:2},{next:[3,2],silver:1}],
    ['은발인 딸 부부에게서 흑발인 손자가 태어났으므로 은발이 우성입니다. 우성인 형질이므로 X 염색체 열성 유전도 아닙니다.','흑발인 할아버지(aa)에게서 a를 받았고 은발이므로 딸은 Aa입니다.','Aa와 Aa 사이에서 은발(AA, Aa)이 태어날 확률은 3/4입니다.'])],
];
const MODE_NAMES={D:'은발이 우성',R:'은발이 열성',X:'X 염색체 열성'};
const EITHER='AA·Aa', ODDS=['0','1/4','1/2','3/4','1'];
const modeName=(room,m)=>room.modes.includes('X')&&room.modes.length>1?{D:'상염색체 우성',R:'상염색체 열성',X:'X 염색체 열성'}[m]:MODE_NAMES[m];
// 한 방식에서 이 사람이 가질 수 있는 유전자형, 부모에게서 나올 수 있는 자녀의 유전자형
const genes=(mode,sex)=>mode==='X'?sex==='m'?['AY','aY']:['AA','Aa','aa']:['AA','Aa','aa'];
const shows=(mode,g)=>mode==='D'?g.includes('A'):!g.includes('A'); // 이 유전자형이면 은발인가
function children(mode,dad,mom){ // [유전자형, 성별] 네 가지(상염색체는 여덟 가지)가 같은 확률
  const list=[];
  for(const a of dad)for(const b of mom){
    const g=a==='Y'?b+'Y':[a,b].sort().join('');
    if(mode==='X')list.push([g,a==='Y'?'m':'f']);else list.push([g,'m'],[g,'f']);
  }
  return list;
}
// 초상화와 어긋나지 않는 경우를 모두 찾아, 빈 명패마다 가능한 답을 모읍니다
function solve(room){
  const found=room.ask.map(()=>new Set());
  for(const mode of room.modes){
    const set=[];
    const walk=i=>{
      if(i===room.people.length){
        room.ask.forEach((q,k)=>found[k].add(q.mode?mode:'of' in q?set[q.of]:odds(mode,set[q.next[0]],set[q.next[1]],q)));return;
      }
      const p=room.people[i];
      for(const g of genes(mode,p.sex)){
        if(shows(mode,g)!==p.silver)continue;
        if(p.dad>=0&&!children(mode,set[p.dad],set[p.mom]).some(([c,s])=>c===g&&s===p.sex))continue;
        set[i]=g;walk(i+1);
      }
    };
    walk(0);
  }
  return found.map(s=>[...s].sort());
}
function odds(mode,dad,mom,{silver,sex}){
  const all=children(mode,dad,mom), hit=all.filter(([g,s])=>shows(mode,g)===!!silver&&(!sex||s===sex)).length/all.length;
  return ODDS[hit*4];
}
const answersOf=room=>solve(room).map(list=>list.length===1?list[0]:list.join()==='AA,Aa'||list.join()==='Aa,AA'?EITHER:'?');
const optionsOf=(room,q)=>q.mode?room.modes:q.next?ODDS:room.told==='X'?genes('X',room.people[q.of].sex):['AA','Aa','aa',EITHER];
// 화면에 적는 말. X 염색체 유전은 XᴬXᵃ 처럼 적습니다
const showOption=(room,q,v)=>q.mode?modeName(room,v):q.next?v:room.told==='X'?v.replace(/[Aa]/g,c=>c==='A'?'Xᴬ':'Xᵃ'):v===EITHER?'둘 다 가능':v;
const askText=(room,q)=>q.mode?'은발은 어떻게 유전될까요?':q.next?room.people[q.next[0]].name+'와 '+room.people[q.next[1]].name+'의 다음 아이가 '+(q.sex?'은발인 아들일':'은발일')+' 확률':room.people[q.of].name+'의 유전자형';
const roomPoints=(right,tries)=>right===3?[10,6][tries]:right===2?3:0;
let round,score,halls,room,answers,plates,tries;
function start(){round=score=0;halls=ROOMS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  room=halls[round]; answers=answersOf(room); plates=['','','']; tries=0;
  board(scene.view(),progress(round,halls.length,score)); scene.sync();
}
function engrave(){
  const ok=plates.map((v,i)=>v===answers[i]), right=ok.filter(Boolean).length, last=right===3||tries===1;
  freeze(); $('status').textContent='';
  scene.play(ok,last,()=>{
    if(!last){tries++;thaw();scene.retry();nope('명패 세 개 가운데 '+(right?right+'개가 맞아요.':'맞는 것이 없어요.')+' 자녀의 머리색에서 부모의 유전자를 거꾸로 찾아보세요.');return;}
    const gain=roomPoints(right,tries); score+=gain; hud(progress(round,halls.length,score));
    verdict=right===3?'right':gain?'partial':'wrong';
    solution={answer:room.ask.map((q,i)=>showOption(room,q,answers[i])).join(', '),steps:room.ask.map((q,i)=>'<b>'+askText(room,q)+': '+showOption(room,q,answers[i])+'</b><br>'+room.why[i]).join('<br>')};
    outcome('+'+gain+'점 · '+room.why[0]+(right===3?'<br>'+room.why[2]:''),round===halls.length-1,()=>{
      if(++round===halls.length) finish('가문의 비밀이 풀렸습니다 · '+score+'점','형질이 같은 부모에게서 다른 형질의 아이가 태어나면, 아이에게 나타난 형질이 열성입니다. 열성인 사람의 유전자형부터 정하고, 거기서 부모의 유전자를 거꾸로 찾으세요.');
      else begin();
    });
  });
}
