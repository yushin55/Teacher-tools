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
// 지금 고른 사업들의 비용과 세 분야 합계
function tally(){
  const needs=plans[round].slice(1);
  const [cost,...totals]=[1,2,3,4].map(j=>[...selected].reduce((sum,i)=>sum+projects[i][j],0));
  return {needs,cost,totals,ok:totals.every((n,i)=>n>=needs[i])};
}
// 모습은 scenes/council.js: view(plan) 원탁과 도시, sync(tally) 건물·계기판·표결, play(done) 확정
function draw(){
  board(scene.view(plans[round]),progress(round,3,score));
  bind('project',i=>{selected.has(i)?selected.delete(i):selected.add(i);votes.clear();scene.sync(tally());});
  bind('vote',i=>{votes.has(i)?votes.delete(i):votes.add(i);scene.sync(tally());});
  on('pass',()=>{
    const {cost}=tally();
    freeze();
    scene.play(()=>{
      score+=10+12-cost;
      hud(progress(round,3,score));
      verdict='right';
      outcome('+'+(22-cost)+'점 · 세 위원회가 모두 찬성했습니다. '+(cost<12?'기본 10점에 아낀 예산 '+(12-cost)+'점을 더했습니다.':'예산은 모두 썼습니다.')+'<br>고르지 못한 사업 가운데 가장 아쉬운 것은 무엇인가요?',round===2,()=>{
        if(++round===3)finish('도시 계획 수립 · '+score+'점','같은 예산이라도 필요한 서비스에 따라 선택은 달라집니다. 포기한 대안 중 가장 가치 있는 것이 기회비용입니다.');
        else begin();
      });
    });
  });
  scene.sync(tally());
}
