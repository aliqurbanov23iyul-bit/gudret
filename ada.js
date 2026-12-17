'use strict';
const $ = sel => document.querySelector(sel);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const choose = list => list[Math.floor(Math.random() * list.length)];
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';

const ticker = ['Güdrət Adası', 'O-nay-lı-yo-rum!', 'Goriller firarda', 'Kahve senden', 'Recep abi burada', 'Agresifim, kompleksliyim'];
const line = ticker.map((t,i) => '<b>' + t + '</b>' + (i%2 ? '<img src="assets/muz.svg" alt="">' : icon('star'))).join('');
$('.crawl').innerHTML = ('<span>' + line.repeat(2) + '</span>').repeat(2);

// Short synthesized comic sound effects. No audio before an explicit click.
let audio;
let audible = false;
function play(notes, length = .086, wave = 'triangle'){
  if (!audio || !audible) return;
  if (audio.state === 'suspended') audio.resume().catch(()=>{});
  notes.forEach((hz,i)=>{
    const t = audio.currentTime + i * length * .8;
    const src = audio.createOscillator(), volume = audio.createGain();
    src.type = wave;
    src.frequency.setValueAtTime(hz,t);
    src.frequency.exponentialRampToValueAtTime(hz*1.15,t+length);
    volume.gain.setValueAtTime(.001,t);
    volume.gain.exponentialRampToValueAtTime(.13,t+.012);
    volume.gain.exponentialRampToValueAtTime(.001,t+length+.06);
    src.connect(volume).connect(audio.destination);
    src.start(t);
    src.stop(t+length+.07);
  });
}
document.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>play([390,580],.062)));

const nav=$('#nav'), menu=$('#menu');
function toggleNav(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.innerHTML=open?icon('close'):'<svg viewBox="0 0 24 24"><path d="M3 5H21M3 12H21M3 19H21"/></svg>';
}
menu.onclick=()=>toggleNav(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.composedPath().includes(menu))toggleNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggleNav(false);menu.focus()}});
const links=[...nav.querySelectorAll('a')], sections=links.map(a=>$(a.hash));
let current=0,scheduled=false;
function scrollFrame(){
  const pos = scrollY;
  const index = pos + innerHeight >= document.documentElement.scrollHeight-4 ? sections.length-1 :
    Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top < innerHeight*.4));
  if(index!==current){
    links[current].removeAttribute('aria-current');
    links[index].setAttribute('aria-current','location');
    current=index;
  }
  if(!motion.matches && pos<innerHeight*1.35){
    $('.island-bg').style.setProperty('--scroll', Math.max(0,pos*.16)+'px');
    $('.crawl').style.transform='translateX('+(-pos*.48)+'px)';
  }
  scheduled=false;
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollFrame)}}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
scrollFrame();
if(!motion.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      e.target.classList.remove('waiting');
      observer.unobserve(e.target);
    }
  },{rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll('.reveal, .strip').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight && getComputedStyle(el).display!=='contents'){
      el.classList.add('waiting');
      observer.observe(el);
    }
  });
}
function party(bananas=false){
  if(motion.matches || !Element.prototype.animate)return;
  const fx=$('#fx');
  if(fx.childElementCount>75)return;
  for(let i=0;i<(bananas?26:48);i++){
    const item=document.createElement(bananas?'img':'i');
    if(bananas){
      item.src='assets/muz.svg';
      item.alt='';
      item.style.width=(30+Math.random()*54)+'px';
    }else{
      item.style.background=choose(['#ffdc32','#fb4b34','#fff9e9','#39dba8','#29a0ca']);
      item.style.width=(9+Math.random()*9)+'px';
      item.style.height=(7+Math.random()*12)+'px';
    }
    const x=Math.random()*innerWidth;
    fx.append(item);
    item.animate([
      {transform:'translate('+x+'px,-100px) rotate(0deg)'},
      {transform:'translate('+(x+Math.random()*300-150)+'px,'+(innerHeight+100)+'px) rotate('+(Math.random()-.5)*1800+'deg)'}
    ],{duration:1200+Math.random()*1200,delay:Math.random()*580,easing:'ease-in',fill:'both'}).onfinish=()=>item.remove();
  }
}
const quips=['Ooo, kimler<br>gelmiş!','Vay be,<br>kankam!','Kahveler<br>senden!','O-nay-lı-<br>yo-rum!','Muzları<br>elleme la!','Şu tipe<br>bak hele!'];
let q=0;
function speak(words){
  const b=$('#quip');
  b.querySelector('span').innerHTML=words;
  b.classList.remove('pop');
  void b.offsetWidth;
  b.classList.add('pop');
}
$('#quip').onclick=()=>{
  q=(q+1)%quips.length;
  speak(quips[q]);
  if(audible) lineAudio([0,4,9,3,1,6][q],$('#quip'));
};
$('#rain').onclick=()=>{
  party(true);speak('Muzları<br>elleme dedik!');play([494,587,740,880,988]);
};

// A full round deals all nine jokes once before reshuffling.
const memes=[
  ['sigma','Güdrət ortama girince','Sakin olun, ben geldim.','Recep elini göğsüne koyup selam veriyor.'],
  ['dans','“Ben dans etmem” diyen kankam','İlk şarkının 8. saniyesi.','Zola adlı goril dans ediyor.'],
  ['onay','“Kahveler benden” deyince','Güdrət’ten anında onay.','Recep telefonda onay veriyor.'],
  ['dusun','Mesajıma “tm” yazınca','O iki harfi üç saattir inceliyorum.','Merdivende kara kara düşünen goril.'],
  ['noluyo','Ön kamerayı yanlışlıkla açtım','Bir an evde yabancı var sandım.','Recep şaşkınlıkla “Noluyo lan?” diyor.'],
  ['muz','“Tokum, bir şey söyleme.”','Benim patatesler tam o sırada…','Meyve yiyen goril.'],
  ['bakis','Güdrət “çıkıyorum” dedi','Henüz yataktan.','Ağır ağır yürüyen goril.'],
  ['depresyon','Pazartesi sabahı 07.00','Alarm çalıyor, ruhum meşgul.','Recep yerde uzanıyor.'],
  ['saka','Hesap geldi, Güdrət kayıp','Kasiyerle birbirimize bakıyoruz.','Goril cama yaklaşıp bakıyor.']
];
let deck=memes.map((_,i)=>i), visible=[], showId=-1;
const viewer=$('#viewer');
function showMeme(i){
  showId=i;
  const [file,head,text,alt]=memes[i];
  $('#caption').textContent=head;
  $('#big').src='assets/'+file+'.gif';
  $('#big').alt=alt;
  $('#joke').textContent=text;
  if(!viewer.open)viewer.showModal();
  if(audible) lineAudio(voices[i],$('#listen'),true);
  else stopVoice();
}
function another(){
  showMeme(choose(memes.map((_,i)=>i).filter(i=>i!==showId)));
}
function deal(){
  if(!deck.length){
    const all=memes.map((_,i)=>i);
    const randomize=list=>{
      for(let i=list.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [list[i],list[j]]=[list[j],list[i]];
      }
      return list;
    };
    deck=randomize(all.filter(i=>!visible.includes(i))).concat(randomize([...visible]));
  }
  visible=deck.splice(0,3);
  $('#strip').replaceChildren(...visible.map(i=>{
    const [file,title,text,alt]=memes[i];
    const card=document.createElement('button');
    card.className='card';
    card.setAttribute('aria-label',title+' — '+text+' GIF’i büyüt');
    card.innerHTML='<h3>'+title+'</h3><span class="frame"><img loading="lazy" alt="'+alt+'" src="assets/'+file+'.gif">'+icon('expand')+'</span><p>'+text+'</p>';
    const frame=card.querySelector('.frame');
    if(file==='dans'){
      frame.classList.add('dance');
      for(let n=0;n<2;n++){
        const twin=frame.querySelector('img').cloneNode();
        twin.alt='';
        frame.append(twin);
      }
    } else if(file==='dusun'||file==='saka'){
      frame.classList.add('portrait');
      frame.style.setProperty('--still','url("assets/'+file+'.gif")');
    }
    card.onclick=()=>showMeme(i);
    const wrap=document.createElement('div'), speaker=document.createElement('button');
    wrap.className='memeWrap';
    speaker.className='quickListen';
    speaker.setAttribute('aria-label',title+' — sesli dinle');
    speaker.innerHTML=icon('vol')+'<span>Dinle</span>';
    speaker.onclick=()=>lineAudio(voices[i],speaker);
    wrap.append(card,speaker);
    return wrap;
  }));
}
deal();
$('#shuffle').onclick=()=>{
  stopVoice();deal();play([523,440,659],.095);
  if(innerWidth<=720)$('#mhead').scrollIntoView({block:'start'});
};
$('#surprise').onclick=$('#next').onclick=another;
$('#dismiss').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
viewer.addEventListener('close',()=>{stopVoice();$('#big').removeAttribute('src');play([280,175],.07)});

let station=0;
const shows=[
 ['ikili.webp','Gündüz kuşağı','Güdrət, kumanda sende. Şimdilik ailecek izlenebilir.','Gece yayınına geç','İki goril karşı karşıya','ORMAN 1'],
 ['belgesel.gif','Gece kuşağı','Güdrət, hani belgesel açacaktın? Annem salona geliyor, değiştir şunu!','Hemen kanalı değiştir','Çiftleşen gorillerin internet memi','ORMAN 2'],
 ['noluyo.gif','Recep abi yayında','Kumandayı koltuğun arasına at, sen de uyuyormuş gibi yap.','Başa sar','Recep abinin “Noluyo lan?” tepkisi','RECEP TV']
];
$('#change').onclick=()=>{
  station=(station+1)%shows.length;
  const [src,title,txt,action,alt,label]=shows[station];
  const screen=$('#screen');
  $('#orman').dataset.station=station;
  $('#orman').style.setProperty('--knob',(station*85-40)+'deg');
  screen.classList.remove('zap');
  void screen.offsetWidth;
  screen.src='assets/'+src;
  screen.alt=alt;
  screen.classList.add('zap');
  $('#show').textContent=title;
  $('#synopsis').textContent=txt;
  $('#change span').textContent=action;
  $('#channel').textContent=label;
  play([170,115,215],.062,'sawtooth');
  if(audible)lineAudio([0,10,1][station],null);
};
function promiseCoffee(){
  $('#pledge').innerHTML='<a href="#iletisim" class="stamp" aria-label="Söz alındı! İletişime geç">Söz alındı!</a>';
  $('#promised').textContent='Kahve sözü alındı. Şimdi buluşma zamanı!';
  $('#lastline').textContent='Söz verdin, Güdrət!';
}
$('#promise').onclick=()=>{
  promiseCoffee();
  try{sessionStorage.setItem('gudret-adasi:kahve','evet')}catch{}
  $('.stamp').focus({preventScroll:true});
  party();play([330,415,494,659],.125);
  if(audible)lineAudio(3,null);
};
try{if(sessionStorage.getItem('gudret-adasi:kahve')==='evet')promiseCoffee()}catch{}
