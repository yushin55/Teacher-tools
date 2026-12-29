// 바꿔치기한 낱말: 편지를 베껴 쓴 사람이 낱말 하나를 뜻이 통하지 않게 바꾸었습니다. 바뀐 낱말을 찾고 원래 낱말을 붙입니다.
//   text 의 [ ] 가 고를 수 있는 낱말 · bad 바뀐 낱말의 순서(0부터) · was 원래 낱말 · slips 붙일 종이 셋 · gist 글의 뜻 · why 까닭
const LETTERS=[
  [{to:'Dear Mina,',text:'Please water my plants every morning. The weather has been very hot and [wet], so the soil turns hard [quickly]. If you [forget] even one day, the leaves will fall. Thank you for being so [careful].',bad:0,was:'dry',slips:['dry','cloudy','mild'],
    gist:'화분에 아침마다 물을 달라는 부탁입니다.',why:'흙이 금방 딱딱해진다고 했으니 날씨는 축축한(wet) 것이 아니라 건조합니다(dry)'},
   {to:'Dear Jun,',text:'I arrived at the old station an hour [early], so I had time to look around. The big clock was [broken] and always showed three. A [kind] guard told me the real time, and I [missed] my train without any trouble.',bad:3,was:'caught',slips:['caught','repaired','followed'],
    gist:'일찍 도착한 역에서 역무원 덕분에 기차를 잘 탔다는 이야기입니다.',why:'진짜 시간을 알려 준 덕분에 아무 문제가 없었으니, 기차를 놓친(missed) 것이 아니라 탔습니다(caught)'}],
  [{to:'On multitasking',text:'Many people believe that doing two things at once saves time. In fact, the brain can [focus] on only one difficult task. Each time we switch, we [lose] a few seconds and make more mistakes. Doing one thing at a time is [slower] in the end, even if it [feels] less busy.',bad:2,was:'faster',slips:['faster','harder','louder'],
    gist:'여러 일을 한꺼번에 하면 오히려 시간이 더 든다는 글입니다.',why:'일을 바꿀 때마다 시간을 잃는다고 했으니, 한 번에 하나씩 하는 편이 느린(slower) 것이 아니라 빠릅니다(faster)'},
   {to:'On bees',text:'Bees may look [tiny], but our meals depend on them. As they fly from flower to flower, they [carry] pollen that helps fruit grow. Where bees disappear, farmers pick [more] fruit. This is why many cities now [plant] flowers on their rooftops.',bad:2,was:'less',slips:['less','sweeter','cheaper'],
    gist:'벌이 사라지면 우리가 먹을 열매도 줄어든다는 글입니다.',why:'열매가 자라게 돕는 벌이 사라졌으니, 열매를 더 많이(more)가 아니라 더 적게(less) 거둡니다'}],
  [{to:'On ice cream and accidents',text:'Ice cream sales and swimming accidents both [rise] in July. Does ice cream [cause] accidents? Of course not. Hot weather increases both. When two things happen together, we should be [quick] to say that one leads to the other, because a [hidden] third reason may be at work.',bad:2,was:'slow',slips:['slow','proud','happy'],
    gist:'함께 일어난다고 해서 원인과 결과인 것은 아니라는 글입니다.',why:'숨은 까닭이 따로 있을 수 있으니, 성급하게(quick)가 아니라 신중하게(slow) 말해야 합니다'},
   {to:'On a candle in a jar',text:'When a candle burns in a closed jar, the flame grows [stronger] and finally dies. The wax has not [run out]; the oxygen has. If you [lift] the lid in time, fresh air enters and the flame becomes [bright] again.',bad:0,was:'weaker',slips:['weaker','taller','cleaner'],
    gist:'닫힌 병 속의 촛불은 산소가 모자라 꺼진다는 글입니다.',why:'산소가 줄어 결국 꺼진다고 했으니, 불꽃은 강해지는(stronger) 것이 아니라 약해집니다(weaker)'}],
  [{to:'On taking photos',text:'Some museums ask visitors to put their phones away. At first many people [complained]. Yet those who took no photos later remembered the paintings in [less] detail. The camera, it seems, lets us [store] an image without truly looking. By saving everything, we may [weaken] our own memory.',bad:1,was:'greater',slips:['greater','similar','false'],
    gist:'사진으로 남기면 오히려 기억에는 덜 남는다는 글입니다.',why:'사진을 찍으면 기억이 약해진다고 했으니, 찍지 않은 사람은 덜(less)이 아니라 더(greater) 자세히 기억합니다'},
   {to:'On price tags',text:'Prices ending in .99 are no [accident]. We read from left to right, so 4.99 [feels] closer to four than to five. The real difference is only one cent, which is almost [nothing]. Still, the first number shapes how we judge the price, and sales often [fall] as a result.',bad:3,was:'rise',slips:['rise','freeze','begin'],
    gist:'끝자리가 .99인 가격은 더 싸게 느껴진다는 글입니다.',why:'가격이 더 싸게 느껴진다고 했으니, 판매는 줄어드는(fall) 것이 아니라 늘어납니다(rise)'}],
  [{to:'On a map of London',text:'In 1854, a deadly disease spread through one part of London. Most doctors [blamed] bad air. A doctor named John Snow [accepted] this idea. He marked every death on a map and found that the cases [gathered] around one water pump. When its handle was [removed], people stopped drinking the [dirty] water.',bad:1,was:'questioned',slips:['questioned','copied','published'],
    gist:'콜레라가 나쁜 공기가 아니라 물 때문에 퍼진다는 것을 지도로 밝힌 존 스노의 이야기입니다.',why:'지도를 그려 물 펌프라는 다른 원인을 찾아냈으니, 그 생각을 받아들인(accepted) 것이 아니라 의심했습니다(questioned)'},
   {to:'On too many choices',text:'The more choices we have, the happier we should be, or so it [seems]. In one study, shoppers who saw 24 jams were far less [likely] to buy than shoppers who saw only six. Too many options can [relax] the mind and make every choice feel [harder]. Sometimes the best way to help people decide is to [limit] the menu.',bad:2,was:'tire',slips:['tire','train','open'],
    gist:'고를 것이 너무 많으면 오히려 고르기 어렵다는 글입니다.',why:'고르기가 더 어렵게 느껴진다고 했으니, 많은 선택지는 마음을 편하게(relax) 하는 것이 아니라 지치게(tire) 합니다'}],
];
const parts=letter=>letter.text.split(/\[([^\]]+)\]/); // 홀수 번째가 고를 수 있는 낱말
const wordsOf=letter=>parts(letter).filter((_,i)=>i%2);
const restored=letter=>{let k=-1;return parts(letter).map((x,i)=>i%2?(++k===letter.bad?letter.was:x):x).join('');};
const letterPoints=(found,pasted,tries)=>found&&pasted?[10,6][tries]:found||pasted?3:0;
let round,score,letters,letter,slips,word,slip,tries;
function start(){round=score=0;letters=LETTERS.map(list=>shuffle(list)[0]);begin();}
function begin(){
  letter=letters[round]; slips=shuffle(letter.slips); word=slip=-1; tries=0;
  board(scene.view(),progress(round,letters.length,score)); scene.sync();
}
function paste(){
  const found=word===letter.bad, pasted=slips[slip]===letter.was, ok=found&&pasted, last=ok||tries===1, bad=wordsOf(letter)[letter.bad];
  freeze(); $('status').textContent='';
  scene.play(ok,()=>{
    if(!last){tries++;thaw();scene.retry();nope(found?'바뀐 낱말은 찾았어요. 앞뒤 문장에 넣어 읽어 보고 다른 낱말을 붙이세요.':pasted?'붙일 낱말은 맞았어요. 그런데 떼어 낸 낱말은 원래 편지에 있던 말이에요.':'그 낱말은 원래 편지에 있던 말이에요. 앞뒤 문장과 뜻이 부딪치는 낱말을 찾으세요.');return;}
    const gain=letterPoints(found,pasted,tries); score+=gain; hud(progress(round,letters.length,score));
    verdict=ok?'right':gain?'partial':'wrong';
    solution={answer:bad+' 대신 '+letter.was,steps:'<b>원래 편지</b><br>'+escapeText(restored(letter))+'<br><br>'+letter.gist};
    outcome('+'+gain+'점 · '+letter.why+'.',round===letters.length-1,()=>{
      if(++round===letters.length) finish('감정 완료 · '+score+'점','바뀐 낱말은 그 문장만 보면 그럴듯합니다. 앞뒤 문장의 뜻과 맞는지까지 읽어야 찾을 수 있습니다.');
      else begin();
    });
  });
}
