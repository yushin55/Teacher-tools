const groups=['교통','환경','복지'];
const projects=[
  ['마을버스',4,5,0,2],['도시 숲',4,0,6,1],['돌봄 교실',4,0,1,6],
  ['자전거길',3,3,3,0],['무장애 보도',3,3,0,3],['그늘 쉼터',3,0,3,3],
  ['공유 정류장',2,2,1,1],['텃밭 교실',2,0,2,2]
];
const plans=[['새 학기',5,5,5],['폭염 경보',4,8,5],['고령화 대응',5,4,8]];
let round,score,selected,votes;
function start(){round=score=0;begin();}
function begin(){ selected=new Set();votes=new Set();draw(); }
function draw(){
  const [title,...needs]=plans[round];
  const [cost,...totals]=[1,2,3,4].map(j=>[...selected].reduce((sum,i)=>sum+projects[i][j],0));
  const ok=totals.every((n,i)=>n>=needs[i]);
  board('<div class="spread"><h2>'+title+'</h2><strong>남은 예산 '+(12-cost)+' / 12칸</strong></div>'+
    '<p>사업을 선택하거나 취소해 세 목표를 모두 채우세요. 각 위원회가 근거를 설명하고 동의하면 예산안을 확정합니다. 남긴 예산 한 칸마다 보너스 1점입니다.</p>'+
    '<div class="grid">'+groups.map((g,i)=>'<div class="tile">'+g+'<b>'+totals[i]+' / '+needs[i]+'</b><div class="meter"><i style="width:'+Math.min(100,totals[i]/needs[i]*100)+'%"></i></div></div>').join('')+'</div>'+
    '<div class="grid">'+projects.map(([name,c,t,e,w],i)=>'<button data-project="'+i+'" aria-pressed="'+selected.has(i)+'" '+(selected.has(i)?'class="active"':cost+c>12?'disabled':'')+'>'+(selected.has(i)?'✓ ':'')+name+' · '+c+'칸<small>교통 '+t+' · 환경 '+e+' · 복지 '+w+'</small></button>').join('')+'</div>'+
    '<div class="row">'+groups.map((g,i)=>'<button data-vote="'+i+'" '+(!ok?'disabled':votes.has(i)?'class="active"':'')+'>'+g+' '+(votes.has(i)?'✓ 찬성':'동의')+'</button>').join('')+'</div>'+
    '<button id="pass" class="primary" '+(votes.size===3?'':'disabled')+'>예산안 확정</button>',progress(round,3,score));
  bind('project',i=>{selected.has(i)?selected.delete(i):selected.add(i);votes.clear();draw();});
  bind('vote',i=>{votes.has(i)?votes.delete(i):votes.add(i);draw();});
  on('pass',()=>{
    score+=10+12-cost;
    stage.querySelectorAll('button').forEach(b=>b.disabled=true);
    $('score').textContent=progress(round,3,score);
    verdict='right';
    outcome('세 위원회 합의 성공 · 기본 10점 + 절약 '+(12-cost)+'점. 선택하지 못한 사업 하나의 가치를 이야기해 보세요.',round===2,()=>{
      if(++round===3)finish('도시 계획 수립 · '+score+'점','같은 예산이라도 필요한 서비스에 따라 선택은 달라집니다. 포기한 대안 중 가장 가치 있는 것이 기회비용입니다.');
      else begin();
    });
  });
}
