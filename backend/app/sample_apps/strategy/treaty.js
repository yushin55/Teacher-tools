// 불탄 조약문: 불에 타 흩어진 조항을 원래 조약문에 되돌려 놓습니다. 개항부터 국권을 빼앗기기까지의 조약과 늑약을 다룹니다.
//   DOCS 문서(이름, 맺은 해, 배경) · CLAUSES 조항(d 문서, t 쉬운 말로 푼 내용, why 가려낼 단서)
//   조항은 원문을 그대로 옮기지 않고 뜻이 같은 쉬운 말로 풀었습니다. bare 라운드에서는 이름이 타서 맺은 해만 보입니다
const DOCS={
  gang:{name:'강화도 조약',year:1876,note:'운요호 사건 뒤 일본과 맺은 첫 근대 조약'},
  mi:{name:'조·미 수호 통상 조약',year:1882,note:'서양 나라와 처음 맺은 조약'},
  cheong:{name:'조·청 상민 수륙 무역 장정',year:1882,note:'임오군란 뒤 청과 맺은 장정'},
  ui:{name:'한·일 의정서',year:1904,note:'러·일 전쟁이 일어나자 강요한 문서'},
  first:{name:'제1차 한·일 협약',year:1904,note:'러·일 전쟁 중 고문을 두게 한 협약'},
  eulsa:{name:'을사늑약',year:1905,note:'러·일 전쟁 뒤 군대로 위협하며 강요'},
  shin:{name:'한·일 신협약',year:1907,note:'고종을 물러나게 한 뒤 강요'},
  hapbang:{name:'한국 병합 조약',year:1910,note:'국권을 완전히 빼앗은 문서'},
};
const CLAUSES={
  g1:{d:'gang',t:'조선은 자주국이며 일본과 평등한 권리를 가진다.',why:'청의 간섭을 막으려고 일본이 넣은 조항입니다'},
  g2:{d:'gang',t:'부산 말고도 항구 두 곳을 더 연다.',why:'이 조항으로 원산과 인천이 열렸습니다'},
  g3:{d:'gang',t:'일본 항해자가 조선 해안을 자유롭게 측량하게 한다.',why:'해안 측량을 허락한 불평등 조항입니다'},
  m1:{d:'mi',t:'한 나라가 다른 나라에 업신여김을 당하면 서로 도와 중재한다.',why:'미국과의 조약에 처음 들어간 거중 조정입니다'},
  m2:{d:'mi',t:'들어오고 나가는 상품에 관세를 매긴다.',why:'강화도 조약 때는 없던 관세가 처음 들어갔습니다'},
  m3:{d:'mi',t:'다른 나라에 준 혜택은 미국에도 똑같이 준다.',why:'최혜국 대우를 처음 인정한 조항입니다'},
  c1:{d:'cheong',t:'이 장정은 청이 속방인 조선을 특별히 대우한 것이다.',why:'조선을 청의 속방이라고 적었습니다'},
  c2:{d:'cheong',t:'청 상인은 한성과 양화진에 가게를 열 수 있다.',why:'청 상인이 한성까지 들어오게 한 조항입니다'},
  u1:{d:'ui',t:'일본은 군사 작전에 필요한 땅을 수시로 쓸 수 있다.',why:'러·일 전쟁에 필요한 땅을 쓰려는 조항입니다'},
  u2:{d:'ui',t:'대한 제국이 위험해지면 일본이 곧바로 필요한 조치를 한다.',why:'전쟁을 구실로 군대를 움직이려는 조항입니다'},
  f1:{d:'first',t:'일본이 추천하는 일본인 한 명을 재정 고문으로 둔다.',why:'재정 고문 메가타가 들어온 근거입니다'},
  f2:{d:'first',t:'일본이 추천하는 외국인 한 명을 외교 고문으로 둔다.',why:'외교 고문 스티븐스가 들어온 근거입니다'},
  e1:{d:'eulsa',t:'일본 정부를 거치지 않고는 다른 나라와 조약을 맺지 못한다.',why:'외교권을 빼앗은 조항입니다'},
  e2:{d:'eulsa',t:'황제 아래에 통감을 두고, 통감은 외교를 맡는다.',why:'통감부가 들어선 근거입니다'},
  s1:{d:'shin',t:'통감이 추천하는 일본인을 대한 제국 관리로 임명한다.',why:'일본인 차관이 들어와 차관 정치가 시작되었습니다'},
  s2:{d:'shin',t:'법령을 만들 때는 미리 통감의 승인을 받는다.',why:'외교를 넘어 나라 안의 정치까지 통감이 쥐었습니다'},
  s3:{d:'shin',t:'고위 관리를 뽑고 내보낼 때는 통감의 동의를 받는다.',why:'관리의 임명까지 통감이 쥐었습니다'},
  h1:{d:'hapbang',t:'황제는 모든 통치권을 완전히, 영원히 일본 황제에게 넘긴다.',why:'국권을 모두 빼앗은 조항입니다'},
  h2:{d:'hapbang',t:'일본은 대한 제국을 일본 제국에 병합하는 것을 승낙한다.',why:'나라를 합친다는 말이 직접 나옵니다'},
};
const FIRES=[
  [{docs:['gang','mi'],scraps:['g2','g3','m1','m2']},{docs:['gang','mi'],scraps:['g1','g2','m1','m3']}],
  [{docs:['gang','mi','cheong'],scraps:['g1','g3','m1','c1','c2']},{docs:['gang','mi','cheong'],scraps:['g1','g2','m2','m3','c1']}],
  [{docs:['ui','first','eulsa'],scraps:['u1','f1','f2','e1','e2']},{docs:['ui','first','eulsa'],scraps:['u1','u2','f1','e1','e2']}],
  [{docs:['eulsa','shin','hapbang'],scraps:['e1','e2','s1','s2','h1']},{docs:['eulsa','shin','hapbang'],scraps:['e1','s1','s3','h1','h2']}],
  [{docs:['mi','eulsa','shin'],bare:true,scraps:['m1','m3','e1','s2','s3']},{docs:['gang','first','hapbang'],bare:true,scraps:['g1','g3','f1','f2','h1']}],
];
const treatyPoints=(wrong,tries)=>wrong===0?[10,6][tries]:wrong===1?3:0;
let round,score,fires,fire,scraps,placed,held,tries;
function start(){round=score=0;fires=FIRES.map(list=>shuffle(list)[0]);begin();}
function begin(){
  fire=fires[round]; scraps=shuffle(fire.scraps); placed=scraps.map(()=>-1); held=0; tries=0;
  board(scene.view(),progress(round,fires.length,score)); scene.sync();
}
// 조각을 집고 조약문을 누르면 그 자리에 놓이고, 남은 조각을 이어서 집습니다
function drop(doc){if(held<0)return;placed[held]=doc;const next=placed.indexOf(-1);held=next;scene.sync('drop');}
function lift(i){held=held===i&&placed[i]<0?-1:i;placed[i]=-1;scene.sync('lift');}
function restore(){
  const ok=scraps.map((c,i)=>fire.docs[placed[i]]===CLAUSES[c].d), wrong=ok.filter(x=>!x).length, last=!wrong||tries===1;
  freeze(); $('status').textContent='';
  scene.play(ok,last,()=>{
    if(!last){tries++;thaw();scene.retry();nope('조각 '+wrong+'개가 제자리가 아니에요. 어느 나라와, 무슨 일이 있은 뒤에 맺었는지 떠올려 보세요.');return;}
    const gain=treatyPoints(wrong,tries); score+=gain; hud(progress(round,fires.length,score));
    verdict=!wrong?'right':gain?'partial':'wrong';
    const miss=ok.findIndex(x=>!x), key=CLAUSES[scraps[miss<0?0:miss]];
    solution={answer:fire.docs.map(d=>DOCS[d].name+' '+scraps.filter(c=>CLAUSES[c].d===d).length+'개').join(', '),steps:fire.docs.map(d=>'<b>'+DOCS[d].name+' ('+DOCS[d].year+')</b><br>'+DOCS[d].note+'<br>'+scraps.filter(c=>CLAUSES[c].d===d).map(c=>CLAUSES[c].t+' '+CLAUSES[c].why+'.').join('<br>')).join('<br><br>')};
    outcome('+'+gain+'점 · ‘'+key.t.replace(/\.$/,'')+'’는 '+DOCS[key.d].name+'의 조항입니다.<br>'+key.why+'.',round===fires.length-1,()=>{
      if(++round===fires.length) finish('조약문 복원 완료 · '+score+'점','조약의 조항에는 그때의 형편이 담겨 있습니다. 문을 열게 한 조약에서 외교권, 나라 안의 정치, 마침내 국권까지 차례로 빼앗아 간 과정을 이어 보세요.');
      else begin();
    });
  });
}
