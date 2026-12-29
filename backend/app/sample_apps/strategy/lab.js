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
// 모습은 scenes/lab.js: view() 실험실, sync() 남은 실험, test(i) 시료 넣기, play(i,gain,done) 결론
function draw(){
  board(scene.view(),progress(round,3,score));
  bind('test',i=>{tests.push(i);scene.sync();scene.test(i);});
  bind('answer',i=>{
    const gain=liquids[i]===secret?4-tests.length:0;
    freeze();
    scene.play(i,gain,()=>{
      score+=gain;
      hud(progress(round,3,score));
      verdict=gain>0?'right':'wrong';
      const steps=tests.map(k=>{
        const s=samples[k];
        return s.mass+' g ÷ '+s.volume+' mL = '+s.density+' g/mL, 액체보다 '+(s.density<secret?'작아서 떴습니다.':'커서 가라앉았습니다.');
      }).join('<br>');
      solution={answer:secret.toFixed(1)+' g/mL',steps};
      outcome('+'+gain+'점 · '+(gain?'액체의 밀도는 '+secret:'고른 밀도는 '+liquids[i])+' g/mL입니다.<br>'+steps,round===2,()=>{
        if(++round===3)finish('시료 분석 완료 · '+score+'점','남은 밀도 후보의 가운데에 있는 시료를 고르면 매번 후보를 절반으로 줄일 수 있습니다.');
        else begin();
      });
    });
  });
  scene.sync();
}
