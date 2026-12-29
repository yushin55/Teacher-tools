// 잘라 낼 한 컷: 다섯 컷 가운데 글의 흐름에서 벗어난 한 문장을 잘라 내고, 잘린 자리를 이어 줄 말을 고릅니다.
//   cut 은 잘라 낼 컷의 번호(1~3), link 는 그 다음 컷 앞에 붙일 이음말입니다. 첫 컷은 글의 주제라서 자를 수 없습니다
const REELS=[
  [{name:'SLEEP',lines:['Many students study late at night before an exam.','They believe that more hours at the desk will bring better scores.','School desks are now made in many different sizes.','The brain needs sleep to store what it has learned.','A very short night can wipe out hours of hard work.'],cut:2,link:'However',words:['However','For example','As a result','In other words'],
    gist:'시험 전날 늦게까지 공부하지만, 배운 것을 기억하려면 잠이 필요하다는 글입니다.',odd:'책상 크기는 낱말 desk만 겹칠 뿐 잠과 기억 이야기가 아닙니다',tie:'오래 공부하면 좋다는 믿음을 뒤집는 말이 이어지므로 However(그러나)로 잇습니다'},
   {name:'LIBRARY',lines:['Libraries are no longer places only for quiet reading.','The first printed books were heavy and expensive.','Many of them now lend tools, board games, or even musical instruments.','People can try a new hobby before they buy anything.','Borrowing also saves money and space at home.'],cut:1,link:'For example',words:['For example','However','In contrast','Otherwise'],
    gist:'도서관이 책이 아닌 물건도 빌려준다는 글입니다.',odd:'초기 인쇄 책의 무게와 값은 요즘 도서관의 달라진 역할과 이어지지 않습니다',tie:'책이 아닌 물건의 예가 이어지므로 For example(예를 들어)로 잇습니다'}],
  [{name:'HONEYBEE',lines:['When a honeybee finds flowers, it does not keep the secret.','It returns to the hive and performs a dance that shows the way.','Honey can stay good in a jar for many years.','The other bees can fly straight to the flowers.','A short dance saves the whole hive hours of searching.'],cut:2,link:'As a result',words:['As a result','However','For example','Instead'],
    gist:'꿀벌이 춤으로 꽃의 위치를 알려 준다는 글입니다.',odd:'꿀을 오래 보관할 수 있다는 말은 벌이 길을 알리는 방법과 관계가 없습니다',tie:'춤으로 길을 알려 준 결과가 이어지므로 As a result(그 결과)로 잇습니다'},
   {name:'FASHION',lines:['Cheap clothes have changed the way we shop.','Cotton grows best in warm and sunny places.','Many of us buy more than we need and wear each item only a few times.','Before long, a lot of these clothes end up in the trash.','The real price of a cheap T-shirt is paid by the environment.'],cut:1,link:'As a result',words:['As a result','However','Otherwise','In contrast'],
    gist:'값싼 옷이 소비 습관을 바꾸고 환경에 부담을 준다는 글입니다.',odd:'목화가 잘 자라는 곳은 옷을 사는 습관과 관계가 없습니다',tie:'쇼핑 방식이 달라진 결과가 이어지므로 As a result(그 결과)로 잇습니다'}],
  [{name:'TIME',lines:['People do not see time in the same way.','In some cultures, arriving ten minutes late is a sign of disrespect.','The earliest mechanical clocks had only one hand.','Guests in other cultures are expected to arrive a little late.','Knowing this difference can prevent a lot of misunderstanding.'],cut:2,link:'In contrast',words:['In contrast','As a result','For example','In short'],
    gist:'문화마다 시간을 대하는 태도가 다르다는 글입니다.',odd:'초기 시계의 바늘 수는 문화에 따른 시간 약속과 관계가 없습니다',tie:'앞 문화와 반대되는 문화가 이어지므로 In contrast(그와 반대로)로 잇습니다'},
   {name:'NATURE',lines:['Nature has given engineers some of their best ideas.','When they face a hard problem, they often study animals and plants.','A fast train in Japan got its long nose from the beak of a kingfisher.','Kingfishers usually build their nests near rivers.','A popular fastener was inspired by seeds that stuck to a dog’s fur.'],cut:3,link:'Similarly',words:['Similarly','However','As a result','Otherwise'],
    gist:'자연에서 발명의 실마리를 얻는다는 글입니다.',odd:'물총새가 둥지를 짓는 곳은 물총새를 본뜬 발명과 관계가 없습니다',tie:'자연을 본뜬 비슷한 예가 하나 더 이어지므로 Similarly(마찬가지로)로 잇습니다'}],
  [{name:'FAILURE',lines:['Failure is rarely fun, but it can be a useful teacher.','An inventor may test hundreds of materials before one finally works.','Each failed test costs time and money.','Glass is a material that can be recycled many times.','It also removes one wrong answer from the list.'],cut:3,link:'Nevertheless',words:['Nevertheless','For example','In other words','Therefore'],
    gist:'실패에도 배울 것이 있다는 글입니다.',odd:'유리를 재활용할 수 있다는 말은 실패에서 배우는 일과 관계가 없습니다',tie:'돈과 시간이 들지만 그래도 얻는 것이 있다는 말이 이어지므로 Nevertheless(그럼에도)로 잇습니다'},
   {name:'ILLUSION',lines:['Our eyes are easily tricked by the things around an object.','Good lighting is important when you take pictures of food.','The same meal looks bigger on a small plate than on a large one.','People with large plates may serve themselves more than they need.','Changing the plate may be easier than changing the habit.'],cut:1,link:'For example',words:['For example','However','Instead','Nevertheless'],
    gist:'주변 물건 때문에 크기를 잘못 보게 된다는 글입니다.',odd:'음식 사진의 조명은 접시 크기 때문에 생기는 착각과 관계가 없습니다',tie:'눈이 속는 구체적인 경우가 이어지므로 For example(예를 들어)로 잇습니다'}],
  [{name:'ATTENTION',lines:['Information online is free, but our attention is not.','Every app competes to keep us looking at the screen a little longer.','Phone screens have become larger and much brighter.','The minutes we spend there are the product being sold.','Before we click, we should ask who gains from the next minute.'],cut:2,link:'In other words',words:['In other words','However','For example','Similarly'],
    gist:'앱이 우리의 주의와 시간을 두고 경쟁한다는 글입니다.',odd:'화면의 크기와 밝기는 앱이 우리의 시간을 사고판다는 주장과 관계가 없습니다',tie:'앞 문장을 더 분명하게 바꾸어 말하므로 In other words(다시 말해)로 잇습니다'},
   {name:'APOLOGY',lines:['A good apology is harder than it looks.','It must name what went wrong and avoid the word “but.”','It should also say what will be different next time.','Many languages have more than one word for “friend.”','The other person hears an excuse, not an apology.'],cut:3,link:'Otherwise',words:['Otherwise','For example','In addition','Similarly'],
    gist:'제대로 된 사과에 필요한 것을 말하는 글입니다.',odd:'친구를 뜻하는 낱말의 수는 사과하는 방법과 관계가 없습니다',tie:'그렇게 하지 않으면 생기는 일이 이어지므로 Otherwise(그러지 않으면)로 잇습니다'}],
];
const filmPoints=(cutOk,linkOk,tries)=>cutOk&&linkOk?[10,6][tries]:cutOk||linkOk?3:0;
// 이어 붙인 글. 잘라 낸 컷을 빼고, 이음말을 다음 컷 앞에 붙입니다
const joined=(reel,cut=reel.cut,link=reel.link)=>reel.lines.map((l,i)=>i===cut+1?link+', '+l[0].toLowerCase()+l.slice(1):l).filter((_,i)=>i!==cut);
let round,score,reels,reel,cut,link,tapes,tries;
function start(){round=score=0;reels=REELS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  reel=reels[round]; cut=link=-1; tries=0; tapes=shuffle(reel.words);
  board(scene.view(),progress(round,reels.length,score)); scene.sync();
}
function splice(){
  const cutOk=cut===reel.cut, linkOk=tapes[link]===reel.link, ok=cutOk&&linkOk, last=ok||tries===1;
  freeze(); $('status').textContent='';
  scene.play(ok,()=>{
    if(!last){tries++;thaw();scene.retry();nope(cutOk?'잘라 낸 컷은 맞았어요. 앞뒤 문장이 어떤 사이인지 보고 이음말을 다시 고르세요.':linkOk?'이음말은 맞았어요. 그런데 잘라 낸 컷이 글의 주제와 이어지는 문장이에요.':'잘라 낸 컷도, 이음말도 달라요. 첫 컷의 주제와 이어지지 않는 문장을 찾으세요.');return;}
    const gain=filmPoints(cutOk,linkOk,tries); score+=gain; hud(progress(round,reels.length,score));
    verdict=ok?'right':gain?'partial':'wrong';
    solution={answer:(reel.cut+1)+'번 컷을 자르고 '+reel.link+'로 잇기',steps:'<b>이어 붙인 글</b><br>'+joined(reel).map(escapeText).join(' ')+'<br><br>'+reel.gist};
    outcome('+'+gain+'점 · '+reel.odd+'.<br>'+reel.tie+'.',round===reels.length-1,()=>{
      if(++round===reels.length) finish('편집 완료 · '+score+'점','같은 낱말이 나온다고 같은 이야기는 아닙니다. 첫 문장의 주제와 이어지는지 먼저 보고, 이음말로 앞뒤 문장의 사이를 확인하세요.');
      else begin();
    });
  });
}
