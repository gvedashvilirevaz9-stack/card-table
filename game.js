"use strict";
const d=decks.find(x=>x.id===new URLSearchParams(location.search).get('deck'))||decks[0];
const destiny=d.id==='destiny',historyGame=d.id==='history',numbersGame=d.id==='numbers';
const data={},stage=$('#stage');
const eras={all:tr("Все эпохи"),early:'1450–1788',age:'1789–1913',now:'1914–2025'};
const groups={all:tr("Все фигуры"),candle:tr("Свечи"),turn:tr("Развороты"),tri:tr("Треугольники"),chan:tr("Каналы"),flag:tr("Флаги"),wedge:tr("Клинья")};
const sides={long:tr("Вверх"),short:tr("Вниз"),flat:tr("Вбок")}, kinds={otboy:tr("Отбой"),break:tr("Пробой"),false:tr("Ложный пробой")};
const places=[tr("Прошлое"),tr("Настоящее"),tr("Будущее")];
let mode=numbersGame?'numbers':historyGame?'history':'figures',era='all',order='random',group='all',lengthChoice=10;
let round=null,bag=[],drawn=[],drawPage=0,screen='',active=false,run=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.title=d.title+' · Sunspace Cards';
document.documentElement.style.setProperty('--accent',d.color);
document.body.className='room '+d.id;
if(historyGame)$('#backdrop').innerHTML='<div class="sunray"></div><div class="sunDust"><i></i><i></i><i></i></div>';
if(historyGame||destiny){
 // Flame positions and table highlights are normalized to the uncropped 3:2 paintings.
 const lights=historyGame?[[98.55,61.7,97.6,87.7]]:
 [[7.16,4.4,9.7,30],[13.46,16.3,16.7,36],[2.33,38,5.5,53],[98.3,16.3,95,43],[94.1,24.3,90,40]];
 const layer=document.createElement('div');
 layer.className='lightPlane';
 layer.setAttribute('aria-hidden','true');
 layer.innerHTML=lights.map(([x,y,x2,y2],i)=>
  `<div class="candle" style="--x:${x}%;--y:${y}%;--rx:${x2}%;--ry:${y2}%;--offset:-${i*1.23}s;--pulse:${4.17+i*.31}s"><i></i><b></b></div>`
 ).join('');
 $('#backdrop').prepend(layer);
}
$('#bar').innerHTML=`<button class="exit" id="exit">${icon('back')}${tr("Колоды")}</button><strong>${icon(d.icon,23)}${d.title}</strong><div class="utils">${CardsLang.picker()}${editions.control()}${soundButton()}${avatar()}</div>`;
function leave(){
 hush();if(parent===window)location.assign(CardsLang.localURL(new URL('./?v='+editions.version,location.href)).href);
 else parent.postMessage({type:'sunspace.cards.exit'},location.origin);
}
$('#exit').onclick=()=>{
 if(!active)return leave();
 show('<h2>'+tr("Выйти из колоды?")+'</h2><p>'+tr("Незавершённая партия не попадёт в результаты.")+'</p><button class="primary" data-act="close">'+tr("Продолжить")+'</button><button class="ghost" id="quit">'+tr("Выйти в каталог")+'</button>');
 $('#quit').onclick=leave;
};
function change(name,html){
 stopReview();
 screen=name;stage.className=name;stage.innerHTML=html;
 window.scrollTo(0,0);
}
function random(n){
 const x=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;
 do{crypto.getRandomValues(x)}while(x[0]>=limit);
 return x[0]%n;
}
function mix(arr){
 const out=arr.slice();
 for(let i=out.length-1;i>0;i--){const j=random(i+1);[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
function confetti(big=false){
 if(reduced)return;
 const root=document.createElement('div');root.className='burst';document.body.append(root);
 for(let i=0;i<(big?95:34);i++){
 const el=document.createElement('i');root.append(el);
 el.style.background=[d.color,'#fff','#ffdd79','#87ffdf','#cd9aff'][i%5];
 const x=(Math.random()-.5)*(big?110:58),y=10+Math.random()*38;
 el.animate([{transform:'translate(0,0) rotate(0)'},{transform:`translate(${x*.6}vw,-${y}vh) rotate(${x*8}deg)`,offset:.36},{transform:`translate(${x}vw,58vh) rotate(${x*18}deg)`,opacity:0}],{duration:1050+Math.random()*750,easing:'ease-out',fill:'both'});
 }
 setTimeout(()=>root.remove(),1900);
}
function choices(field,values,selected,cls='toggle'){
 return `<div class="${cls}">${Object.entries(values).map(([val,label])=>`<button data-field="${field}" data-value="${val}" aria-pressed="${String(selected)===val}">${label}</button>`).join('')}</div>`;
}
function pool(){
 return data[mode].filter(c=>historyGame?era==='all'||c.era===era:mode==='levels'||group==='all'||c.group===group);
}
function menu(){
 run++;active=false;round=null;window.speechSynthesis?.cancel();
 if(parent!==window)parent.postMessage({type:'sunspace.cards.clean'},location.origin);
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 if(destiny){
 const last=bestToday(d.id);
 change('entrance',`<div class="oracle"><button class="orb" aria-label="${tr("Спросить шар")}" id="ask"><img src="assets/orb.webp" alt="${tr("Хрустальный шар")}"></button>
 <div class="genre">${icon('moon')} ${dateText(day())}</div><h1>${tr("Три карты дня")}</h1>
 <p id="whisper" aria-live="polite">${tr("Задумайте вопрос. Выберите три карты, чтобы увидеть прошлое, настоящее и возможное будущее.")}</p>
 <button class="primary" id="start">${icon('shine')}${tr("Перемешать 78 карт")}</button>
 ${last?'<button class="textbtn" id="last">'+tr("Вернуться к раскладу дня")+'</button>':''}
 ${window.speechSynthesis?`<label class="voice"><input type="checkbox" id="voice" ${read('voice',false)?'checked':''}> ${tr("Голос оракула")}</label>`:''}
 <small>${tr("Игра для размышления")}</small></div>`);
 if(last)$('#last').onclick=()=>displayResult(last,true);
 if($('#voice'))$('#voice').onchange=e=>{save('voice',e.target.checked);if(e.target.checked){if(!sound)$('[data-act=sound]').click();say(tr("Задайте свой вопрос."))}else speechSynthesis.cancel()};
 let thought=0;
 $('#ask').onclick=()=>{sfx('turn');const msg=[tr("Что из прошлого стоит взять с собой?"),tr("Какой выбор перед вами сегодня?"),tr("Каким вы видите следующий шаг?")][thought++%3];$('#whisper').textContent=msg;say(msg)};
 $('#start').onclick=startDraw;return;
 }
 if(numbersGame)return Numbers.menu();
 const count=pool().length;
 if(![Math.min(count,10),Math.min(count,20)].includes(lengthChoice))lengthChoice=Math.min(count,10);
 const opts=historyGame?
 `<div class="field"><h3>${tr("Эпоха")}</h3>${choices('era',eras,era,'chips')}</div>
 <div class="field"><h3>${tr("Порядок событий")}</h3>${choices('order',{random:tr("Случайно"),sorted:tr("По годам")},order)}</div>`:
 `<div class="field">${choices('mode',{figures:tr("Фигуры"),levels:tr("Уровни")},mode)}</div>
 ${mode==='figures'?`<div class="field"><h3>${tr("Тип фигуры")}</h3>${choices('group',groups,group,'chips')}</div>`:''}`;
 const sizes=count<=10?{[count]:count+' '+tr("карт")}:{10:tr("Спринт · 10"),[Math.min(20,count)]:tr("Марафон ·")+' '+Math.min(count,20)};
 change('entrance',`<section class="setup panel">
 <div class="genre">${icon(d.icon)} ${d.kind} · ${count} ${count===1?tr("карта"):tr("карт")}</div>
 <h1>${historyGame?tr("В каком году?"):mode==='figures'?tr("Куда пойдёт цена?"):tr("Что за уровень?")}</h1>
 <p>${historyGame?tr("Прочитайте описание события и выберите год из четырёх вариантов."):mode==='figures'?tr("Последние шесть свечей скрыты. Предскажите движение цены по первым шестнадцати."):tr("Рассмотрите весь график. Определите, отскочила ли цена от линии или пробила её.")}</p>
 ${opts}<div class="field"><h3>${tr("Длина партии")}</h3>${choices('length',sizes,lengthChoice)}</div>
 <button class="primary" id="start">${icon('play',16)}${tr("Начать игру")}</button><button class="textbtn" id="rules">${icon('info',17)}${tr("Как начисляются очки")}</button></section>`);
 if(historyGame)installLayoutControl();
 stage.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{
 const v=b.dataset.value;
 switch(b.dataset.field){
 case 'era':era=v;break;case 'order':order=v;break;case 'mode':mode=v;break;case 'group':group=v;break;case 'length':lengthChoice=+v;
 }
 sfx('pick');menu();
 });
 $('#rules').onclick=()=>show(`<h2>${tr("Правила игры")}</h2><p>${tr("Раунд состоит из 5 карт. Первый верный ответ приносит 100 XP. За серию вы получаете 125, 150, 175 и затем 200 XP за каждый следующий верный ответ. Ошибка прерывает серию. Уже набранные очки сохраняются.")}</p><br><p>${tr("Ступень зависит от доли верных ответов. Пороги пяти ступеней — 0%, 40%, 60%, 80% и 100%. Для прохождения нужно 60%.")}</p><br><p>${historyGame?tr("Звание специалиста даётся за три верных ответа об одной эпохе."):tr("Фигуры и уровни взяты из исторических графиков. Игра не даёт торговых рекомендаций.")}</p>`);
 $('#start').onclick=startQuiz;
}
function startDraw(){
 if(parent!==window)parent.postMessage({type:'sunspace.cards.clean'},location.origin);
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 run++;active=true;drawn=[];drawPage=0;bag=mix(data.tarot);
 ambience(d.id);sfx('turn');say(tr("Выберите карту прошлого."));
 change('reading',`<div class="readingHead"><div class="crystal"><img src="assets/orb.webp" alt=""><b>✧</b></div>
 <div><div class="genre">${tr("Три карты дня")}</div><h1 id="prompt" aria-live="polite">${tr("Выберите карту прошлого")}</h1></div></div>
 <div class="spread">${places.map((p,i)=>`<div class="slot"><div class="space">${icon(['moon','shine','hour'][i],29)}</div><span>${p}</span><b></b></div>`).join('')}</div>
 <div id="drawzone"></div>`);
 wireOrb();fan();
}
function wireOrb(){
 const el=$('.crystal');
 el.onpointerdown=e=>{
 el.setPointerCapture(e.pointerId);const r=el.getBoundingClientRect();
 const x=e.clientX-r.left,y=e.clientY-r.top;
 el.onpointermove=p=>{
 const a=el.getBoundingClientRect();
 el.style.left=(parseFloat(el.style.left||0)+Math.min(innerWidth-a.width,Math.max(0,p.clientX-x))-a.left)+'px';
 el.style.top=(parseFloat(el.style.top||0)+Math.min(innerHeight-a.height,Math.max(0,p.clientY-y))-a.top)+'px';
 };
 el.onlostpointercapture=()=>{el.onpointermove=null;el.style.left='0px';el.style.top='0px';sfx('pick')};
 };
}
function fan(refill=false){
 const total=bag.length,size=innerWidth<610?9:17,pages=Math.ceil(total/size);
 drawPage%=pages;
 const start=drawPage*size,len=Math.min(total-start,size);
 $('#drawzone').innerHTML=`<div class="fan${refill?' refill':''}" style="--len:${len}">${bag.slice(start,start+len).map((_,i)=>{
 const v=(i-(len-1)/2)/Math.max(1,(size-1)/2);
 return `<button class="backcard" aria-label="${tr("Выбрать карту")} ${i+start+1}" data-pick="${i+start}" style="--v:${v};--at:${50+v*42}%;--r:${v*18}deg;--h:${v*v*29}%;--j:${i}"><span></span></button>`;
 }).join('')}</div><div class="fanTools"><span>${start+1}–${start+len} ${tr("из")} ${total} ${tr("карт")}</span><button id="more" class="ghost">${tr("Другие карты")}</button></div>`;
 $('#more').onclick=()=>{drawPage++;sfx('pick');fan()};
 document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>draw(+b.dataset.pick,b));
}
function draw(i,btn){
 if(drawn.length>=3||!btn.isConnected||$('#drawzone').inert)return;
 const n=drawn.length,c=bag.splice(i,1)[0];drawn.push(c);
 const slot=stage.querySelectorAll('.slot')[n];
 if(editions.second)return dealTarot(c,n,slot,btn);
 const r=btn.getBoundingClientRect();
 const place=slot.querySelector('.space');
 place.innerHTML=`<button class="revealed" aria-label="${tr("Рассмотреть ·")} ${c.ru}"><img src="${c.src}" alt="${c.ru}"></button>`;
 const target=place.querySelector('button'),to=target.getBoundingClientRect();
 target.onclick=()=>detail(c,n);
 if(!reduced)target.animate([{transform:`translate(${r.x-to.x}px,${r.y-to.y}px) rotateY(160deg) scale(.54)`,opacity:0},{transform:'translate(0) rotateY(0) scale(1)',opacity:1}],{duration:680,easing:'cubic-bezier(.22,.7,.2,1)'});
 finishDraw(c,n,slot);
}
function flyToSlot(source,target){
 if(reduced)return Promise.resolve();
 const from=source.getBoundingClientRect(),to=target.getBoundingClientRect();
 const style=getComputedStyle(source);
 const matrix=new DOMMatrixReadOnly(style.transform);
 const angle=Math.atan2(matrix.b,matrix.a);
 const scale=parseFloat(style.width)*Math.hypot(matrix.a,matrix.b)/to.width;
 const dx=from.left+from.width/2-to.left-to.width/2;
 const dy=from.top+from.height/2-to.top-to.height/2;
 const flight=target.animate([
  {transform:`translate(${dx}px,${dy}px) rotate(${angle}rad) scale(${scale})`},
  {transform:'translateY(-1.2%) scale(1.015)',offset:.80},
  {transform:'none'}
 ],{duration:540,easing:'cubic-bezier(.24,.62,.32,1)'});
 return flight.finished.catch(()=>{});
}
function dealTarot(c,n,slot,btn){
 const seq=run,zone=$('#drawzone'),place=slot.querySelector('.space');
 const target=document.createElement('button'),back=document.createElement('span');
 target.className='revealed dealing';
 target.setAttribute('aria-label',tr("Карта рубашкой вверх"));
 target.disabled=true;
 back.className='tarotBack';
 target.append(back);
 place.replaceChildren(target);
 const landed=flyToSlot(btn,target);
 btn.style.visibility='hidden';
 zone.inert=true;
 sfx('pick');
 const current=()=>seq===run&&target.isConnected;
 async function reveal(){
  target.disabled=true;
  target.querySelector('.retryCard')?.remove();
  let img;
  try{
   // Keep progressive JPEG scans off the table. Reuse this exact decoded element.
   img=await loadImage(c.src);
   if(img.decode)await img.decode();
  }catch{
   await landed;
   if(!current())return;
   const retry=document.createElement('span');
   retry.className='retryCard';retry.textContent=tr("Повторить");
   target.append(retry);
   target.setAttribute('aria-label',tr("Повторить загрузку карты"));
   target.disabled=false;
   target.onclick=reveal;
   return;
  }
  await landed;
  if(!current())return;
  img.alt='';img.draggable=false;img.style.visibility='hidden';
  target.append(img);
  await flipCard(back,img);
  if(!current())return;
  img.alt=c.ru;
  target.setAttribute('aria-label',tr("Рассмотреть ·")+' '+c.ru);
  target.classList.remove('dealing');
  target.onclick=()=>detail(c,n);
  target.disabled=false;
  zone.inert=false;
  finishDraw(c,n,slot,true);
 }
 return reveal();
}
function finishDraw(c,n,slot,refill=false){
 slot.querySelector('b').textContent=c.ru;
 $('.crystal b').textContent=['☾','✦','☀'][n];$('.crystal').animate([{filter:'brightness(2.4)'},{filter:'brightness(1)'}],{duration:1300});
 sfx('turn');say(c.ru+'. '+c.light);
 $('#prompt').textContent=[tr("Выберите карту настоящего"),tr("Выберите карту будущего"),tr("Ваши карты открыты")][n];
 if(n<2)fan(refill);
 else{
 stage.classList.add('complete');
 const r=makeRecord(drawn.map(c=>data.tarot.indexOf(c)),[],0);
 logResult(r);active=false;
 $('#drawzone').innerHTML=`<div class="readBtn"><p>${tr("Нажмите на карту, чтобы прочесть её значение.")}</p><button class="primary" id="destinyResult">${icon('shine')}${tr("Узнать ступень дня")}</button></div>`;
 $('#destinyResult').onclick=()=>displayResult(r,false);
 }
}
function detail(c,n){

 show(`<button id="artZoom" aria-label="${tr("На весь экран")}"><img class="enlarge" src="${c.src}" alt="${c.ru}"></button><section><div class="genre">${places[n]}</div><h2>${c.ru}</h2><p>${tr("Светлая сторона —")} ${c.light}.</p><p>${tr("Теневая сторона —")} ${c.shadow}.</p><button class="ghost" id="artFull">${icon('full')}${tr("Только карта")}</button></section>`,'detail');
 $('#artZoom').onclick=$('#artFull').onclick=()=>show(`<img src="${c.src}" alt="${c.ru}">`,'zoom artFull');

}
function startQuiz(practice=null){
 run++;active=true;
 if(numbersGame){
 const list=Array.isArray(practice)?mix(practice):Numbers.list();
 round={list,at:0,answers:[],xp:0,streak:0,best:0,locked:false,practice:Array.isArray(practice)};
 ambience(d.id);sfx('open');return question();
 }
 let q=pool();
 if(historyGame&&order==='sorted'){
 q.sort((a,b)=>a.year-b.year||a.n-b.n);q=q.slice(random(q.length-lengthChoice+1));
 }else q=mix(q);
 round={list:q.slice(0,lengthChoice),at:0,answers:[],xp:0,streak:0,best:0,locked:false};
 ambience(d.id);sfx('open');dealQuestion();
}
const conceal=s=>s.replace(/\b(?:1[4-9]\d{2}|20\d{2})(?:\s*[–—-]\s*(?:1[4-9]\d{2}|20\d{2}))?\b/g,'____');
function years(c){
 const bounds=era==='all'?[1450,2025]:eras[c.era].split('–').map(Number);
 const set=new Set([c.year]);
 for(const delta of mix(Array.from({length:48},(_,i)=>i-24))){
  const year=c.year+delta;
  if(year>=bounds[0]&&year<=bounds[1])set.add(year);
  if(set.size===4)break;
 }
 return mix([...set]);
}
function chart(c,open){
 return `<div class="blackframe ${open?'open':''}"><img draggable="false" src="${c.src}" alt="${tr("График")} ${esc(c.asset)}">${mode==='figures'?'<div class="mask"><b>?</b></div>':''}</div>`;
}
function quizHeader(q){
 const number=q.at+1;
 const first=q.list.length>25?5*Math.floor(q.at/5):0;
 const shown=q.list.length>25?q.list.slice(first,first+5):q.list;
 return `<div class="hud"><div>${q.practice?tr("Практика"):tr("Раунд")+' '+(Math.floor(q.at/5)+1)+' '+tr("из")+' '+Math.ceil(q.list.length/5)}</div><span>${tr("Карта")} ${number} / ${q.list.length}</span>
 <span class="combo">${icon('bolt',17)}<b id="chain">${q.streak}</b></span><b id="points">${q.practice?'✓ '+q.answers.filter(Boolean).length:fmt(q.xp)+' XP'}</b></div>
 <div class="track">${shown.map((_,i)=>`<i class="${first+i<q.at?q.answers[first+i]?'good':'bad':first+i===q.at?'current':''}"></i>`).join('')}</div>`;
}
function question(turn=false){
 const q=round,c=q.list[q.at],number=q.at+1;
 q.locked=false;
 if(numbersGame)return Numbers.question(q,c);
 const opts=historyGame?years(c).map(y=>[String(y),y]):Object.entries(mode==='figures'?sides:kinds);
 const answer=String(historyGame?c.year:mode==='figures'?c.side:c.kind);
 const heading=historyGame?tr("В каком году?"):mode==='figures'?tr("Куда пойдёт цена?"):tr("Что за уровень?");
 const prompt=historyGame?esc(conceal(c.fact)):esc(c.asset)+' · '+(mode==='figures'?tr("16 свечей открыто"):tr("Определите тип движения"));
 const art=historyGame?`<img class="eventPic" src="${c.src}" alt="${tr("Иллюстрация события")}">`:chart(c,false);
 change('quiz',`${quizHeader(q)}
 <div class="quizRow"><button class="illustration" id="zoom" aria-label="${tr("Увеличить изображение")}">${art}<span>${icon('zoom')}</span></button>
 <div class="qa panel"><h1>${heading}</h1><p id="fact">${prompt}</p>
 <div class="answers">${opts.map(([key,label])=>`<button data-answer="${key}">${label}</button>`).join('')}</div>
 <div id="feedback" role="status"></div></div></div>`);
 if(historyGame) installLayoutControl();
 $('#zoom').onclick=()=>show(historyGame?art:chart(c,q.locked),'zoom');
 const img=$('#zoom img');
 const buttons=Array.from(stage.querySelectorAll('[data-answer]'));
 buttons.forEach(b=>{b.disabled=true;b.onclick=()=>answerNow(b,answer,buttons,c)});
 const unlock=()=>buttons.forEach(b=>b.disabled=false);
 const enable=turn ? prepareFlip($('#zoom'),unlock) : unlock;
 const fail=()=>{if(!img.isConnected)return;$('#feedback').innerHTML='<button class="ghost" id="retry">'+tr("Загрузить картинку ещё раз")+'</button>';$('#retry').onclick=()=>{$('#feedback').replaceChildren();img.src=c.src}};
 img.onload=()=>{img.onload=null;enable()};
 img.onerror=fail;
 if(img.complete)img.naturalWidth?img.onload():fail();
 if(q.list[number])new Image().src=q.list[number].src;
}
function answerNow(b,answer,buttons,c){
 const q=round;if(q.locked||!b.isConnected)return;
 q.locked=true;
 const ok=b.dataset.answer===answer,gain=ok&&!q.practice?points(q.streak):0;
 q.answers.push(Number(ok));q.xp+=gain;q.streak=ok?q.streak+1:0;q.best=Math.max(q.streak,q.best);
 buttons.forEach(el=>{
  el.disabled=true;
  el.className=el.dataset.answer===answer?'correct':el===b?'incorrect':'fade';
  if(el===b||el.className==='correct'){
   const note=el===b?(ok?tr("ваш ответ, верно"):tr("ваш ответ, ошибка")):tr("верный ответ");
   el.setAttribute('aria-label',el.textContent+', '+note);
  }
 });
 $('#points').textContent=q.practice?'✓ '+q.answers.filter(Boolean).length:fmt(q.xp)+' XP';$('#chain').textContent=q.streak;
 $('.current').className=ok?'good':'bad';
 if(historyGame)$('#fact').textContent=c.fact;
 else if(!numbersGame){$('.blackframe').classList.add('open');$('#fact').textContent=c.asset+' · '+c.date;}
 const right=numbersGame?c.options[0]:historyGame?c.year+' · '+c.title:c.title+' · '+(mode==='figures'?sides[c.side]+' · ':'')+c.date;
 const end=q.at+1===q.list.length,boundary=(q.at+1)%5===0;
 if(end&&!q.practice){
 q.record=makeRecord(q.list.map(card=>data[mode].indexOf(card)),q.answers,numbersGame?3:mode==='levels'?2:1);
 logResult(q.record);active=false;
 }
 $('#feedback').innerHTML=`<p><b class="${ok?'positive':'negative'}">${ok?(q.practice?tr("Верно!"):tr("Верно! +")+gain+' XP'):tr("Ошибка")}</b> · ${esc(right)}</p>${numbersGame?Numbers.solution(c,ok):''}
 <button class="primary" id="next">${end?tr("Посмотреть результат"):boundary&&!q.practice?tr("Завершить раунд"):tr("Следующая карта")}</button>`;
 if(numbersGame&&ok){
  $('.optionalSolution').ontoggle=e=>{
   if(e.currentTarget.open&&e.currentTarget.isConnected)e.currentTarget.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'});
  };
 }
 sfx(ok?'yes':'no');if(ok)confetti();
 $('#next').onclick=()=>{
 if(end)return q.practice?Numbers.endPractice(q):displayResult(q.record,false);
 if(!b.isConnected)return;
 if(editions.second&&d.id==='future')return advanceFuture(q);
 q.at++;
 if(boundary&&!q.practice){
 const won=q.answers.slice(-5).reduce((s,a)=>s+a,0);
 change('interval',`<section class="panel"><div class="genre">${tr("Раунд")} ${q.at/5} ${tr("завершён")}</div><h1>${won} ${tr("из 5")}</h1><p>${fmt(q.xp)} ${tr("XP за игру · Серия")} ${q.streak}</p><button class="primary" id="continue">${tr("Начать раунд")} ${q.at/5+1}</button></section>`);
 $('#continue').onclick=dealQuestion;
 }else question();
 };
 if(editions.second&&d.id==='future'&&!end)reviewFuture(q);
 if($('#next').getBoundingClientRect().bottom>innerHeight)$('#next').scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'});
}
async function boot(){
 try{
 change('loading',tr("Открываем колоду…"));
 await Promise.all(d.files.map(async f=>{const res=await fetch('data/'+f+'.json');if(!res.ok)throw Error(f);data[f]=await res.json()}));
 if(destiny)for(const card of data.tarot){
 const pair=meanings[card.kind]?.[data.tarot.filter(c=>c.kind===card.kind).indexOf(card)];
 if(pair)[card.light,card.shadow]=pair.split('|');
 }
 for(const f of d.files)CardsLang.adapt(f,data[f]);
 if(location.hash.startsWith('#r=')){
  try{return displayResult(decodeRecord(location.hash.slice(3)),true)}
  catch{toast(tr("Не удалось открыть результат. Начните новую игру."))}
 }
 menu();
 }catch{change('loading','<button class="ghost" id="again">'+tr("Повторить загрузку")+'</button>');$('#again').onclick=boot}
}
// Editorial readings for the four minor suits. Keep the original source data intact.
const meanings={
 wands:[
 'идея, от которой хочется встать и действовать|первую искру легко погасить чужим сомнением',
 'перед вами два пути, и оба заслуживают внимания|можно долго смотреть вдаль и так и не выйти из дома',
 'первые плоды работы уже видны|не торопите то, чему ещё нужно время',
 'есть с кем отпраздновать маленькую победу|за праздником можно забыть о следующем шаге',
 'спор помогает увидеть сильную идею|желание победить мешает слышать других',
 'ваши усилия наконец заметили|легко попасть в зависимость от аплодисментов',
 'у вас достаточно сил защитить своё решение|не каждое возражение требует боя',
 'новости ускоряют дело|скорость обгоняет смысл',
 'после долгого пути вы знаете, на что способны|усталость заставляет ждать подвоха',
 'большое дело подходит к концу|пора разделить нагрузку с другими',
 'любопытство открывает новое занятие|восторг от старта быстро проходит',
 'смелый шаг меняет обстановку|можно рвануть с места, не спросив дороги',
 'ваш азарт передаётся окружающим|желание всё контролировать утомляет',
 'вы видите цель и умеете увлечь других|чужие идеи тоже заслуживают места'
 ],
 cups:[
 'появляется место для нового чувства|сердцу трудно открыться после обиды',
 'два человека готовы услышать друг друга|ожидания мешают увидеть человека рядом',
 'друзья разделят вашу радость|за шумом компании можно забыть о себе',
 'пауза помогает понять, чего хочется|привычка мешает заметить приглашение',
 'даже после потери часть дорогого остаётся с вами|взгляд задержался на том, чего уже нет',
 'тёплое воспоминание возвращает силы|прошлое кажется красивее настоящего',
 'воображение показывает сразу несколько путей|красивая мечта может заслонить реальный выбор',
 'вы готовы оставить то, что перестало радовать|уйти иногда проще, чем поговорить',
 'можно порадоваться тому, что уже есть|за новым желанием не видно исполненного',
 'близкие дают чувство дома|идеальная картинка мешает честному разговору',
 'неожиданное признание согревает|чувство ещё трудно выразить словами',
 'искренний жест сближает|обещание прозвучало раньше решения',
 'вы тонко чувствуете настроение близких|чужие переживания вытесняют свои',
 'вы сохраняете спокойствие даже в сильных чувствах|за внешним спокойствием трудно разглядеть вас'
 ],
 swords:[
 'нужные слова наконец нашлись|точное слово может больно задеть',
 'есть время взвесить обе стороны|молчание откладывает трудный выбор',
 'честность помогает пережить боль|старая обида окрашивает новый разговор',
 'отдых возвращает ясность|пауза затянулась',
 'можно выйти из спора и сберечь силы|цена победы выше, чем казалось',
 'расстояние помогает увидеть выход|не всё удастся оставить позади',
 'находчивость открывает обходной путь|недомолвки подрывают доверие',
 'можно проверить, какие ограничения реальны|привычный страх сужает выбор',
 'тревогу можно назвать и обсудить|мысли ходят по кругу и мешают уснуть',
 'тяжёлая глава наконец заканчивается|сложно поверить, что впереди есть другой путь',
 'один точный вопрос меняет разговор|подозрение легко принять за наблюдательность',
 'решительность помогает быстро разобраться|поспешный вывод ведёт к спору',
 'вы ясно видите границу между своим и чужим|прямота звучит резче, чем хотелось',
 'доводы складываются в ясное решение|у чувств тоже есть право голоса'
 ],
 pents:[
 'перед вами осязаемая возможность|ресурс останется бесполезным без первого шага',
 'вы находите ритм между двумя делами|переключения забирают слишком много сил',
 'разные умения складываются в общее дело|неясные роли мешают сотрудничеству',
 'созданный запас даёт опору|страх потери мешает пользоваться накопленным',
 'помощь ближе, чем кажется|просить о поддержке сейчас непросто',
 'сегодня можно и делиться, и принимать помощь|подарок может обернуться обязательством',
 'появились первые признаки роста|результат не всегда виден сразу',
 'мастерство растёт с каждым повторением|за оттачиванием мелочей теряется цель',
 'самостоятельность приносит удовольствие|привычка справляться в одиночку отдаляет людей',
 'результат вашей работы пригодится и другим|чужие ожидания могут стать грузом',
 'новый навык стоит попробовать на практике|одних планов пока недостаточно',
 'ровный темп помогает завершить начатое|порядок превращается в рутину',
 'забота проявляется в простых делах|на себя снова не осталось времени',
 'опыт даёт уверенность в завтрашнем дне|стремление всё удержать мешает переменам'
 ]
};
boot();
