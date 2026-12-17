'use strict';
// The stream of dialogue is shared, so pressing two pads never mixes voices.
const theme=$('#theme'), voice=$('#voice'), welcome=$('#introSound');
const voices=[4,0,3,5,1,2,6,7,9];
const normal=.24;
theme.src=clips[11];
theme.volume=normal;
voice.volume=.94;
let owner=null, vToken=0, fadeFrame, toastTimer;
function tip(text){
 const n=$('.soundNote');
 n.textContent=text;
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>n.textContent='',2700);
}
function duck(low){
 cancelAnimationFrame(fadeFrame);
 const start=theme.volume,goal=low?.04:normal,t=performance.now();
 function fade(now){
   const p=Math.min(1,(now-t)/(low?95:420));
   theme.volume=start+(goal-start)*Math.max(0,p);
   if(p<1)fadeFrame=requestAnimationFrame(fade);
 }
 fadeFrame=requestAnimationFrame(fade);
}
function markVoice(el,on){
 if(!el)return;
 el.classList.toggle('speaking',on);
 if(el.matches('.quickListen,#listen,.pad')){
   el.querySelector('use').setAttribute('href',on?'#halt':'#vol');
   el.setAttribute('aria-pressed',String(on));
   if(el.matches('.quickListen'))el.querySelector('span').textContent=on?'Durdur':'Dinle';
   if(el.id==='listen')el.lastChild.nodeValue=on?'Durdur':'Dinle';
 }
}
function stopVoice(){
 vToken++;
 voice.pause();
 markVoice(owner,false);
 owner=null;
 duck(false);
}
function lineAudio(i,el,force=false){
 const same=el&&el===owner&&!voice.paused;
 stopVoice();
 if(same&&!force)return;
 const token=vToken;
 owner=el;markVoice(owner,true);
 voice.src=clips[i];duck(true);
 voice.play().catch(()=>{
   if(token!==vToken)return;
   stopVoice();tip('Ses açılamadı. Bir kez daha dokun.');
 });
}
voice.onended=stopVoice;
$('#listen').onclick=()=>lineAudio(voices[showId],$('#listen'));
function soundState(on){
 audible=on;
 const btn=$('#sound');
 btn.setAttribute('aria-pressed',String(on));
 btn.querySelector('use').setAttribute('href',on?'#vol':'#mute');
 btn.querySelector('span').textContent=on?'Ses açık':'Ses kapalı';
 document.body.classList.toggle('musicOn',on);
 if(!on){theme.pause();stopVoice();return}
 const A=window.AudioContext||window.webkitAudioContext;
 if(A)try{audio ||= new A();audio.resume().catch(()=>{})}catch{}
 theme.play().catch(()=>{if(audible){soundState(false);tip('Müzik için ses düğmesine dokun.')}});
}
$('#sound').onclick=()=>soundState(!audible);
function enter(on){
 welcome.close();
 soundState(on);
 document.body.classList.add('started');
 if(on)party(true);
}
$('#withMusic').onclick=()=>enter(true);
$('#silent').onclick=()=>enter(false);
welcome.oncancel=e=>{e.preventDefault();enter(false)};
welcome.showModal();
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopVoice();theme.pause()}
 else if(audible)theme.play().catch(()=>soundState(false));
});

// The incoming call never uses a real phone number, mic, or camera.
const board=[
 [0,'Böhöhöyt!',15,'Güdrət, ciddi ol dedik. Bu ne şimdi?'],
 [3,'Helal olsun!',6,'Kahveyi sen ödeyecekmişsin. Haberi aldı.'],
 [2,'Ayıp oluyor',9,'Görüldü attın diye aile grubuna yazmış.'],
 [4,'Problem ne?',12,'“Müsait misin?” yazdı. Cevabı beklemeden aradı.'],
 [6,'Güreş mi var?',20,'Salona kayıt olduk. Şimdilik sadece soyunma odasına gidiyoruz.'],
 [7,'Canım yanmaz',23,'Masaya serçe parmağını çarpmadan iki saniye önce.']
];
function phoneLine(pic,reply,mode){
 $('#caller').src='assets/kare-'+pic+'.webp';
 $('#caller').alt='Recep abinin tepkisi';
 $('#ringStatus').textContent=mode;
 $('#callCopy').textContent=reply;
 $('.handset').classList.add('answered');
}
board.forEach(([track,title,pic,reply])=>{
 const btn=document.createElement('button');
 btn.className='pad';
 btn.innerHTML=icon('vol')+'<span>'+title+'</span>';
 btn.onclick=()=>{
   phoneLine(pic,reply,'Sesli mesaj');
   lineAudio(track,btn);
 };
 $('.pads').append(btn);
});
let callsTaken=0,declines=0;
$('#accept').onclick=()=>{
 const [sound,pic,txt]=[
  [4,7,'“Güdrət, aşağıdayım.” Kanka, bu adam senin adresi nereden biliyor?'],
  [6,20,'“Rahat giyin” dedin diye evden güreş mayosuyla çıkmış.'],
  [0,15,'İki saattir konuşuyorsun. Mikrofonun kapalıymış.']
 ][callsTaken++%3];
 phoneLine(pic,txt,'Bağlandı');
 if(audible)lineAudio(sound,$('#accept'),true);
 else stopVoice();
};
$('#reject').onclick=()=>{
 const [sound,pic,txt]=[
  [2,9,'Güdrət, aramayı reddettin. Şimdi kapı çalıyor.'],
  [9,12,'Yedi cevapsız arama. Sekizincisi annenden.'],
  [8,23,'Telefonu sessize aldın. Bu sefer balkondan sesleniyor.']
 ][declines++%3];
 phoneLine(pic,txt,'Cevapsız arama');
 if(audible)lineAudio(sound,$('#reject'),true);
 else stopVoice();
};

// A film contact sheet advances as the reader scrolls. Buttons also seek directly.
const filmScenes=[
 [14,'Plan çok basit','“Kanka, bir kahve içer kalkarız.”','Recep salonda oturuyor.'],
 [18,'Konumu Güdrət attı','Kafeye giderken niye pasaport soruyorlar?','Recep uçak koltuğunda şaşırıyor.'],
 [0,'Masayı dışarı kurmuşlar','“Deniz manzaralı olsun” dedin de bu kadarını beklemiyordum.','Recep sahilde tek başına.'],
 [4,'Wi-Fi şifresi?','Güdrət, burada şebeke için ağaca çıkıyoruz.','Recep suyun içinde yürüyor.'],
 [21,'Sipariş geldi','İki Türk kahvesi söyledik. Balık niye canlı?','Recep sahilde balık tutuyor.'],
 [1,'Dönüşü ben hallettim','Benzin derdi yok. Sen kürek çek, ben yolu tarif ederim.','Recep bambu salda.'],
 [5,'Annem arıyor','“Oğlum neredesin?” Mahalledeyiz anne, arkadaki deniz filtre.','Sahilde telefonla fotoğraf çekiliyor.']
];
const tour=$('#tur'),film=$('.film'),stops=$('.stops'),projection=$('.projection');
const staticReel=matchMedia('(prefers-reduced-motion: reduce), (max-height: 540px)');
let scene=-1;
function seek(i){
 const bar=$('header').offsetHeight;
 if(staticReel.matches){film.children[i].scrollIntoView({block:'center'});return}
 const y=tour.getBoundingClientRect().top+scrollY-bar+(tour.offsetHeight-projection.offsetHeight)*i/(filmScenes.length-1);
 window.scrollTo({top:y,behavior:'instant'});
}
filmScenes.forEach(([pic,title,line,alt],i)=>{
 const f=document.createElement('figure');
 f.innerHTML='<img loading="lazy" alt="'+alt+'" src="assets/kare-'+pic+'.webp"><figcaption><b>'+title+'</b><span>'+line+'</span></figcaption>';
 film.append(f);
 const dot=document.createElement('button');
 dot.setAttribute('aria-label',title);
 dot.onclick=()=>{seek(i);play([300+i*55],.05)};
 stops.append(dot);
});
let touchAt;
film.addEventListener('touchstart',e=>{touchAt=e.touches[0]?.clientX},{passive:true});
film.addEventListener('touchend',e=>{
 const distance=touchAt-e.changedTouches[0]?.clientX;
 if(Math.abs(distance)>62&&!staticReel.matches)seek(Math.max(0,Math.min(filmScenes.length-1,scene+Math.sign(distance))));
},{passive:true});
const gauge=$('.journey i'), cover=$('.cover'), reel=$('.reel');
let dragging=false;
const clamp=x=>Math.min(1,Math.max(0,x));
function sync(){
 dragging=false;
 const h=innerHeight,shift=scrollY,full=document.documentElement.scrollHeight-h;
 const box=tour.getBoundingClientRect(),bar=$('header').offsetHeight;
 gauge.style.transform='scaleX('+clamp(shift/Math.max(1,full))+')';
 if(!motion.matches){
   if(shift<cover.offsetHeight+200)cover.style.setProperty('--travel',clamp(shift/cover.offsetHeight));
   for(const section of floatSections){
     const r=section.getBoundingClientRect();
     if(r.top<h&&r.bottom>0)section.style.setProperty('--flow',clamp((h-r.top)/(h+r.height))-.5);
   }
 }
 if(staticReel.matches||box.top>h+40||box.bottom<0)return;
 const k=clamp((bar-box.top)/Math.max(1,tour.offsetHeight-projection.offsetHeight))*(filmScenes.length-1);
 const progress=clamp((k-Math.floor(k)-.16)/.68);
 const step=Math.floor(k)+progress*progress*(3-2*progress);
 const w=film.children[0].offsetWidth, stride=film.children[1].offsetLeft-film.children[0].offsetLeft;
 film.style.transform='translate3d('+((reel.clientWidth-w)/2-stride*step)+'px,0,0)';
 const idx=Math.round(k);
 if(scene!==idx){
   scene=idx;
   [...stops.children].forEach((btn,i)=>btn.setAttribute('aria-current',String(i===idx)));
   [...film.children].forEach((frame,i)=>frame.classList.toggle('now',i===idx));
   $('#sceneCount').textContent=(idx+1)+' / '+filmScenes.length;
 }
}
const floatSections=['#geyik','#alo','#orman','#test','#muzlar','#kahve','#iletisim'].map($);
floatSections.forEach((section,j)=>{
 for(let i=0;i<2;i++){
   const deco=document.createElement('i');
   deco.className='floater f'+i;
   deco.setAttribute('aria-hidden','true');
   deco.innerHTML=(i+j)%2?'<img src="assets/muz.svg" alt="">':icon('star');
   section.append(deco);
 }
});
function scheduleScene(){if(!dragging){dragging=true;requestAnimationFrame(sync)}}
addEventListener('scroll',scheduleScene,{passive:true});
addEventListener('resize',scheduleScene);
addEventListener('load',scheduleScene);
sync();
if(!motion.matches){
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)e.target.classList.toggle('inView',e.isIntersecting);
 },{threshold:.12});
 floatSections.forEach(el=>observer.observe(el));
 document.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||scrollY>cover.offsetHeight)return;
   cover.style.setProperty('--px',e.clientX/innerWidth-.5);
   cover.style.setProperty('--py',e.clientY/innerHeight-.5);
 },{passive:true});
 document.addEventListener('click',e=>{
  const b=e.target.closest('.btn,.pad,.pick button,.choice,.banana,.bubble');
  if(!b||!e.detail||b.closest('dialog')||!Element.prototype.animate)return;
  const word=document.createElement('span');
  word.className='bam';
  word.textContent=choose(['HOP!','PAT!','OOO!','ŞAK!','BAM!']);
  word.style.left=Math.max(50,Math.min(innerWidth-54,e.clientX))+'px';
  word.style.top=Math.max(92,e.clientY)+'px';
  $('#fx').append(word);
  word.animate([{transform:'translate(-50%,-35%) rotate(-12deg) scale(.3)'},{transform:'translate(-50%,-125%) rotate(9deg) scale(1.3)',offset:.36},{transform:'translate(-50%,-240%) rotate(-8deg)',opacity:0}],{duration:590,easing:'ease-out'}).onfinish=()=>word.remove();
 },true);
}
