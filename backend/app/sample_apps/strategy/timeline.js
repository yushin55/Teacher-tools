// 빈칸 연표 대결: 이미 걸린 두 사건을 기준으로 새 사건의 자리를 정하고, 뒤집어 연도를 확인합니다.
//   at   늘어놓는 값(연도 + 월/100). 같은 해의 사건은 달까지 적어야 앞뒤가 정해집니다
//   when 카드 뒷면에 적힌 때, d 앞면 설명(연도를 말하지 않고 앞뒤를 추리할 단서), icon 은 scenes/timeline.js 의 그림
const ERAS=[
  {name:'다시 하나가 된 나라',why:'왕건은 고창에서 후백제를 꺾어 힘의 우위를 잡았고, 신라가 스스로 항복한 다음 해에 후백제까지 무너뜨렸습니다.',
    open:[{t:'고려 건국',d:'왕건이 궁예를 몰아낸 신하들의 추대로 왕이 되었다.',at:918,when:'918년',icon:'crown'},
      {t:'후백제 멸망',d:'고려가 마지막 상대를 무너뜨리고 후삼국을 통일했다.',at:936,when:'936년',icon:'flag'}],
    hand:[{t:'후백제 건국',d:'견훤이 완산주를 도읍으로 새 나라를 세웠다. 왕건은 아직 왕이 아니었다.',at:900,when:'900년',icon:'palace'},
      {t:'고창 전투',d:'왕건이 오늘날의 안동에서 후백제군을 크게 이겼다. 신라는 아직 남아 있었다.',at:930,when:'930년',icon:'swords'},
      {t:'신라의 항복',d:'경순왕이 싸우지 않고 나라를 고려에 넘겼다. 이제 남은 상대는 후백제뿐이다.',at:935,when:'935년',icon:'seal'}]},
  {name:'고려와 이웃 나라',why:'거란과의 전쟁이 끝난 뒤 무신들이 권력을 잡았고, 그 무신 정권이 도읍을 강화도로 옮겨 몽골과 맞섰습니다.',
    open:[{t:'귀주 대첩',d:'강감찬이 세 번째로 쳐들어온 거란군을 크게 물리쳤다.',at:1019,when:'1019년',icon:'swords'},
      {t:'몽골의 첫 침입',d:'몽골이 사신이 죽은 일을 구실로 고려에 쳐들어왔다.',at:1231,when:'1231년',icon:'horse'}],
    hand:[{t:'서희의 담판',d:'거란이 처음 쳐들어왔을 때 말로 물러나게 하고 강동 6주를 얻었다.',at:993,when:'993년',icon:'scroll'},
      {t:'무신 정변',d:'차별받던 무신들이 문신을 몰아냈다. 뒤에 몽골과 맞선 것도 무신 정권이다.',at:1170,when:'1170년',icon:'crown'},
      {t:'개경 환도',d:'몽골과 화해한 뒤 강화도로 옮겼던 도읍을 다시 개경으로 옮겼다.',at:1270,when:'1270년',icon:'boat'}]},
  {name:'항구를 연 조선',why:'항구를 연 뒤 개화를 서두른 정변과 농민의 봉기가 이어졌고, 러시아 공사관에서 돌아온 고종이 대한 제국을 세웠습니다.',
    open:[{t:'갑신정변',d:'급진 개화파가 우정총국 축하 잔치를 틈타 정변을 일으켰다.',at:1884,when:'1884년',icon:'torch'},
      {t:'대한 제국 선포',d:'고종이 궁으로 돌아온 뒤 황제 자리에 올랐다.',at:1897,when:'1897년',icon:'palace'}],
    hand:[{t:'강화도 조약',d:'일본과 조약을 맺고 항구를 열었다. 개화 정책은 이 뒤에 시작되었다.',at:1876,when:'1876년',icon:'boat'},
      {t:'동학 농민 운동',d:'농민들이 부패한 관리에 맞서 일어났다. 갑신정변은 이미 실패로 끝난 뒤였다.',at:1894,when:'1894년',icon:'torch'},
      {t:'아관 파천',d:'을미사변 뒤 위협을 느낀 고종이 러시아 공사관으로 거처를 옮겼다.',at:1896,when:'1896년',icon:'horse'}]},
  {name:'독립을 외친 사람들',why:'유학생의 선언이 3·1 운동으로 이어졌고, 그 힘으로 임시 정부가 섰습니다. 다음 해에는 독립군이 만주에서 싸웠습니다.',
    open:[{t:'2·8 독립 선언',d:'도쿄의 조선인 유학생들이 독립을 선언했다.',at:1919.02,when:'1919년 2월',icon:'scroll'},
      {t:'임시 정부 수립',d:'상하이에서 대한민국 임시 정부를 세웠다.',at:1919.04,when:'1919년 4월',icon:'flag'}],
    hand:[{t:'3·1 운동',d:'유학생의 선언 소식이 전해진 뒤 온 나라에서 만세를 불렀다. 독립을 이끌 정부가 필요해졌다.',at:1919.03,when:'1919년 3월',icon:'hands'},
      {t:'봉오동 전투',d:'만세 운동 뒤 늘어난 독립군이 만주에서 처음으로 일본군에 크게 이겼다.',at:1920.06,when:'1920년 6월',icon:'swords'},
      {t:'청산리 대첩',d:'봉오동에서 진 일본이 대군을 보내자 독립군 부대들이 함께 맞서 이겼다.',at:1920.10,when:'1920년 10월',icon:'horse'}]},
  {name:'광장이 바꾼 나라',why:'독재에 맞선 시민의 저항이 되풀이된 끝에, 1987년 대통령을 국민이 직접 뽑는 제도를 되찾았습니다.',
    open:[{t:'4·19 혁명',d:'부정 선거에 맞선 학생과 시민이 이승만 정부를 물러나게 했다.',at:1960,when:'1960년',icon:'torch'},
      {t:'6월 민주 항쟁',d:'시민들이 대통령을 직접 뽑는 제도를 되찾았다.',at:1987,when:'1987년',icon:'ballot'}],
    hand:[{t:'대한민국 정부 수립',d:'헌법을 만들고 이승만을 첫 대통령으로 뽑았다.',at:1948,when:'1948년',icon:'flag'},
      {t:'유신 헌법',d:'박정희 정부가 대통령의 권한을 크게 늘리고 직접 선거를 없앴다.',at:1972,when:'1972년',icon:'scroll'},
      {t:'5·18 민주화 운동',d:'유신 체제가 무너진 뒤 권력을 잡은 신군부에 광주 시민이 맞섰다.',at:1980,when:'1980년',icon:'hands'}]},
];
// 새 사건(at)을 gap 번째 틈에 놓으면 앞뒤가 맞는가
const fits=(line,gap,at)=>(gap===0||line[gap-1].at<at)&&(gap===line.length||at<line[gap].at);
const seat=(line,at)=>{const i=line.findIndex(e=>e.at>at);return i<0?line.length:i;};
const cardPoints=hits=>hits*3+(hits===3?1:0); // 카드마다 3점, 세 장을 모두 맞히면 1점 더
let round,score,line,deck,turn,hits,busy;
function start(){round=score=0;begin();}
function begin(){
  const era=ERAS[round];
  line=[...era.open]; deck=shuffle(era.hand); turn=hits=0;
  board(scene.view(era),progress(round,ERAS.length,score));
  scene.sync();
}
function hang(gap){
  if(busy)return; busy=true;
  const card=deck[turn], ok=fits(line,gap,card.at), to=seat(line,card.at);
  hits+=ok;
  scene.play(card,gap,to,ok,()=>{
    line.splice(to,0,card); busy=false;
    if(++turn<deck.length) return scene.sync();
    const era=ERAS[round], gain=cardPoints(hits);
    score+=gain; hud(progress(round,ERAS.length,score));
    scene.close();
    verdict=hits===deck.length?'right':hits?'partial':'wrong';
    solution={answer:line.map(e=>e.t).join(' → '),steps:line.map(e=>e.when+' · '+e.t).join('<br>')+'<br>'+era.why};
    outcome('+'+gain+'점 · 카드 '+deck.length+'장 '+(hits===deck.length?'모두':'가운데 '+hits+'장을')+' 제자리에 놓았습니다.<br>'+era.why,round===ERAS.length-1,()=>{
      if(++round===ERAS.length) finish('연표 완성 · '+score+'점','연도를 외우지 않아도 원인과 결과를 이으면 앞뒤를 정할 수 있습니다.');
      else begin();
    });
  });
}
