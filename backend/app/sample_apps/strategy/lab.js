const liquids=[0.8,1,1.2,1.4,1.6,1.8,2,2.2];
let round,score,secret,tests,samples;
function start(){round=score=0;begin();}
function begin(){
  secret=shuffle(liquids)[0]; tests=[];
  samples=shuffle(liquids.slice(1).map((d,i)=>{
    const volume=[10,20,30][(i+round)%3];
    return {density:Math.round(d*10-1)/10,volume,mass:Math.round((d-0.1)*volume)};
  }));
  draw();
}
function draw(){
  board('<h2>미지의 액체 밀도는 얼마일까요?</h2><p>시료를 최대 3개 넣어 보세요. 시료의 밀도(질량 ÷ 부피)가 액체보다 작으면 뜨고 크면 가라앉습니다. 정답은 4점에서 실험 횟수만큼 차감합니다.</p>'+
    '<div class="grid">'+samples.map((s,i)=>'<button data-test="'+i+'" '+(tests.includes(i)?'class="active" disabled':tests.length===3?'disabled':'')+'>'+String.fromCharCode(65+i)+' · '+s.mass+'g / '+s.volume+'mL<small>'+(tests.includes(i)?s.density+' g/mL · '+(s.density<secret?'↑ 뜸':'↓ 가라앉음'):'실험하기')+'</small></button>').join('')+'</div>'+
    '<strong>실험 '+tests.length+' / 3 · 결론을 선택하세요 (g/mL)</strong><div class="grid">'+liquids.map((n,i)=>'<button data-answer="'+i+'" '+(!tests.length?'disabled':'')+'>'+n.toFixed(1)+'</button>').join('')+'</div>',progress(round,3,score));
  bind('test',i=>{tests.push(i);draw();});
  bind('answer',i=>{
    const gain=liquids[i]===secret?4-tests.length:0;
    score+=gain;
    $('score').textContent=progress(round,3,score);
    stage.querySelectorAll('button').forEach(b=>b.disabled=true);
    stage.querySelector('[data-answer="'+liquids.indexOf(secret)+'"]').classList.add('active');
    verdict=gain>0?'right':'wrong';
    const steps=tests.map(k=>{
      const s=samples[k];
      return s.mass+' ÷ '+s.volume+' = '+s.density+(s.density<secret?' &lt; ':' &gt; ')+secret;
    }).join('<br>');
    solution={answer:secret.toFixed(1)+' g/mL',steps};
    outcome('선택 '+liquids[i]+' · 실제 밀도 '+secret+' g/mL · +'+gain+'점<br>'+steps,round===2,()=>{
      if(++round===3)finish('시료 분석 완료 · '+score+'점','남은 밀도 후보의 가운데에 있는 시료를 고르면 매번 후보를 절반으로 줄일 수 있습니다.');
      else begin();
    });
  });
}
