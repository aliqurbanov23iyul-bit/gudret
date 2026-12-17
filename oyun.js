'use strict';
const questions=[
 [9,'Güdrət, dürüst ol.','Kankan “Beş dakikaya oradayım” dedi. Ne yaparsın?',['Eve dönüp bir bölüm daha izlerim.','Annesini arar, çıktı mı diye sorarım.','İki çay söylerim. İkisini de içerim.']],
 [10,'Kumanda sende.','Saat gece iki. Gruptan “Uyudunuz mu?” geldi.',['Sabah “evet” yazarım.','Görüntülü arayıp herkesi uyandırırım.','“Dürüm mü söylüyoruz?” diye sorarım.']],
 [11,'Burada dikkatli düşün.','Kafede hesap masaya bırakıldı. İlk hareketin?',['Cebimde olmayan kartı ararım.','“Bölüşelim” deyip hesap makinesini açarım.','Tatlı söylerim. Hesap geri gider.']],
 [20,'Kanka, göz teması kurma.','Bir goril son muzunu aldı. Şimdi ne olacak?',['Rahatımı bozamam, alsın.','Meydan okurum. Sonra özür dilerim.','Yanına oturup diğer yarısını isterim.']],
 [23,'Son kararın mı?','Güdrət, sabah altıda spora gidiyoruz. Var mısın?',['Alarmı kurarım. Vicdanım rahat uyurum.','Beşte kapına dayanırım.','Spor salonunun yanında börekçi var mı?']]
];
const endings=[
 [14,'Koltuk filozofu','Bir plan iptal olunca dışarıdan “Tüh be”, içeriden “Oh be” diyorsun. En uzun yolculuğun şarj aletiyle priz arası.'],
 [15,'Mahallenin megafonu','Sen “Sessiz olalım” deyince yan apartmanın ışığı yanıyor. Ama biri kankana laf etsin, ilk sen koşarsın.'],
 [6,'Açlığın son patronu','Tokken bile menüye bakıyorsun. Kankanın tabağındaki son patatesi gözlerinle iki kere yedin bile.']
];
const answers=[], choices=$('#choices'), quizTitle=$('#quizQ'), quizSheet=$('.quizPaper');
function renderQuiz(focus=false){
 const k=answers.length,done=k===questions.length;
 const scores=[0,0,0];
 answers.forEach(a=>scores[a]++);
 const id=answers.findLast(a=>scores[a]===Math.max(...scores));
 const [photo,tag,q,options]=done?[endings[id][0],'Güdrət’in karne günü',endings[id][1],[]]:questions[k];
 $('#quizImage').src='assets/kare-'+photo+'.webp';
 $('#quizImage').alt='Recep İvedik • '+tag;
 $('#picNote').textContent=tag;
 $('#quizNum').textContent=done?'Sonucun':'Soru '+(k+1)+' / '+questions.length;
 $('#meter').innerHTML=questions.map((_,i)=>'<i class="'+(i<=k?'filled':'')+'"></i>').join('');
 quizTitle.textContent=q;
 choices.replaceChildren();
 function button(label,action,cls){
  const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=action;
  choices.append(b);
 }
 if(done){
   const p=document.createElement('p');p.textContent=endings[id][2];choices.append(p);
   button('Baştan çöz',()=>{answers.length=0;renderQuiz(true)},'btn yellow');
   party();if(audible)lineAudio([0,6,3][id],null);
 }else{
   const order=[0,1,2].map(i=>(i+k)%3);
   order.forEach(i=>button(options[i],()=>{
    answers.push(i);play([410+k*40,540+k*40]);renderQuiz(true);
   },'choice'));
 }
 $('#backQ').hidden=k===0;
 if(focus){
   quizTitle.focus({preventScroll:true});
   if(quizSheet.getBoundingClientRect().bottom>innerHeight||quizSheet.getBoundingClientRect().top<$('header').offsetHeight)
     quizSheet.scrollIntoView({block:'center'});
   if(!motion.matches)choices.animate([{opacity:.1,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:230});
 }
}
$('#backQ').onclick=()=>{answers.pop();stopVoice();renderQuiz(true)};
renderQuiz();

// Banana hunt. Time is based on elapsed visible time, not animation frames.
let best=0,score=0,round=null;
try{best=Number(localStorage.getItem('gudret-adasi:muz'))||0}catch{}
const field=$('#fruit'),ready=$('#ready'),start=$('#startHunt');
function updateRecord(){$('#best').textContent='Rekorun '+best+' muz'}
updateRecord();
function spawnFruit(lane){
 const banana=document.createElement('button');
 banana.className='catch';
 banana.setAttribute('aria-label','Muzu yakala');
 banana.innerHTML='<img src="assets/muz.svg" alt="">';
 banana.style.left=(lane*25+12.5)+'%';
 const depth=Math.random();
 if(motion.matches)banana.style.top=12+depth*60+'%';
 else banana.style.setProperty('--spin',(Math.random()>.5?1:-1)*140+'deg');
 const speed=motion.matches?2600:Math.max(1780,3050-score*47+depth*200);
 banana.style.setProperty('--fall',speed+'ms');
 banana.style.setProperty('--distance',(field.clientHeight+90)+'px');
 field.append(banana);
 banana.onclick=()=>{
  if(!round||banana.disabled||round.hold)return;
  banana.disabled=true;
  score++;
  $('#points').textContent=score+' muz';
  play([490+score%8*55,795],.065);
  banana.classList.add('caught');
  banana.innerHTML='<span>+1</span>';
  setTimeout(()=>banana.remove(),230);
 };
 banana.onanimationend=e=>{if(e.target===banana&&!motion.matches)banana.remove()};
 if(motion.matches)setTimeout(()=>banana.remove(),speed);
}
function endHunt(){
 round=null;
 field.replaceChildren();
 ready.hidden=false;
 const record=score>best;
 if(record){
  best=score;updateRecord();
  try{localStorage.setItem('gudret-adasi:muz',String(best))}catch{}
 }
 $('#timer').textContent='0 sn';
 $('#result').textContent=score+' muz!'+(record?' Yeni rekor!':'');
 $('#rank').textContent=score===0?'Güdrət, sen de mi gorillerleydin?':score<8?'Manavın yarısı gitti. En azından kabuklar kaldı.':score<17?'Tezgâhı kurtardın. Manav sana bir kahve borçlu.':'Muzlar kurtuldu. Goriller seni engelledi.';
 $('#startHunt span').textContent='Tekrar oyna';
 if(score>=8)party(true);
 play(score>=8?[392,494,587,784]:[330,275,193],.14);
}
function tick(t){
 if(!round||round.hold)return;
 const left=15000-(t-round.start);
 if(left<=0){endHunt();return}
 $('#timer').textContent=Math.min(15,Math.ceil(left/1000))+' sn';
 if(t>=round.next){
  const lanes=[0,1,2,3].filter(l=>!round.used.slice(-2).includes(l));
  const lane=choose(lanes);
  if(left>650)spawnFruit(lane);
  round.used.push(lane);
  round.next=t+Math.max(360,630-score*14);
 }
 round.frame=requestAnimationFrame(tick);
}
start.onclick=()=>{
 if(round)return;
 stopVoice();
 const t=performance.now();
 score=0;round={start:t,next:t,used:[]};
 $('#points').textContent='0 muz';ready.hidden=true;
 $('.arcade').scrollIntoView({block:'center',behavior:'instant'});
 play([262,330,392,523]);tick(t);
};
document.addEventListener('visibilitychange',()=>{
 if(!round)return;
 if(document.hidden){
   cancelAnimationFrame(round.frame);
   round.hold=performance.now();
   field.classList.add('paused');
 }else if(round.hold){
   const time=performance.now()-round.hold;
   round.start+=time;round.next+=time;round.hold=0;
   field.classList.remove('paused');
   tick(performance.now());
 }
});
