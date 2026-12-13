"use strict";
// Changing the view keeps the same question and answers.
const layoutRoot=document.documentElement;
const layoutDeck=new URLSearchParams(location.search).get('deck')==='numbers'?'numbers':'history';
const viewKey=layoutDeck+'View', viewPref=layoutDeck+'-view';
const firstView=layoutDeck==='numbers'&&innerWidth>740?'table':'card';
layoutRoot.dataset[viewKey]=read(viewPref,firstView)==='table'?'table':'card';
function installLayoutControl(){
 const container=document.createElement('div');
 container.className='historyViews';
 container.setAttribute('role','group');
 container.setAttribute('aria-label',layoutDeck==='numbers'?tr("Вид Numbers"):tr("Вид History"));
 const items=[
  ['table',tr("Стол"),'M3 4h18v13H3z M8 21h8 M12 17v4'],
  ['card',tr("Телефон"),'M6 3Q6 2 7 2H17Q18 2 18 3V21Q18 22 17 22H7Q6 22 6 21Z M11 19h2']
 ];
 container.innerHTML=items.map(([id,title,path])=>`<button data-viewmode="${id}" aria-pressed="${id===layoutRoot.dataset[viewKey]}"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>${title}</button>`).join('');
 container.onclick=e=>{
  const mode=e.target.closest('[data-viewmode]')?.dataset.viewmode;
  if(!mode)return;
  layoutRoot.dataset[viewKey]=mode;
  save(viewPref,mode);
  for(const btn of container.children)btn.setAttribute('aria-pressed',String(btn.dataset.viewmode===mode));
 };
 if($('.hud'))$('.hud').prepend(container);
 else if($('.setup'))$('#start').before(container);
}
const futureBack='cards/backs/back-trade.jpg';
let review=null;
function stopReview(){
 if(!review)return;
 cancelAnimationFrame(review.frame);
 review.controls.remove();
 review=null;
}
function dealQuestion(){
 if(editions.second && d.id==='future') coveredQuestion();
 else question();
}
function coveredQuestion(){
 const q=round;
 q.locked=true;
 q.covered=true;
 const boundary=q.at>0&&q.at%5===0;
 const caption=boundary?`${tr("Раунд")} ${q.at/5} ${tr("завершён ·")} ${q.answers.slice(-5).reduce((a,b)=>a+b,0)} ${tr("из 5")}`:mode==='figures'?tr("Фигуры"):tr("Уровни");
 change('quiz',`${quizHeader(q)}
 <div class="quizRow covered">
 <button class="illustration tradeBack" aria-label="${tr("Перевернуть карту")}"><img draggable="false" src="${futureBack}" alt=""></button>
 <section class="qa panel">
 <div class="genre">${icon('cards',19)}${caption}</div>
 <h1>${tr("Карта")} ${q.at+1} ${tr("из")} ${q.list.length}</h1>
 <p>${mode==='figures'?tr("Откройте график и выберите направление цены."):tr("Откройте график и определите, как цена отреагировала на уровень.")}</p>
 <button id="openChart" class="primary">${icon('cards',21)}${tr("Открыть карту")}</button>
 </section></div>`);
 // Download the chart in the background without showing the answer or firing any countdown.
 new Image().src=q.list[q.at].src;
 const reveal=()=>{
  if(!q.covered||round!==q)return;
  q.covered=false;
  sfx('pick');
  question(true);
 };
 $('#openChart').onclick=reveal;
 $('.tradeBack').onclick=reveal;
}
// Destiny and Future turn the two sides together, only after the face is ready.
async function flipCard(back,front){
 if(reduced){front.style.visibility='visible';back.remove();return}
 const opt={duration:620,easing:'cubic-bezier(.35,.06,.18,1)',fill:'both'};
 const rotate=angle=>'perspective(1050px) rotateY('+angle+'deg)';
 const outgoing=back.animate([{transform:rotate(0)},{transform:rotate(-180)}],opt);
 const incoming=front.animate([{transform:rotate(180)},{transform:rotate(0)}],opt);
 front.style.visibility='visible';
 await Promise.allSettled([outgoing.finished,incoming.finished]);
 back.remove();
 outgoing.cancel();incoming.cancel();
}
function prepareFlip(art,unlock){
 const chart=art.querySelector('.blackframe');
 const lid=document.createElement('img');
 lid.className='tradeLid';lid.src=futureBack;lid.alt='';lid.draggable=false;
 art.append(lid);
 const lens=art.querySelector(':scope > span');
 stage.classList.add('chartTurn');
 art.disabled=true;
 if(lens)lens.hidden=true;
 chart.style.visibility='hidden';
 return async()=>{
  if(!art.isConnected)return;
  if(editions.second)await flipCard(lid,chart);
  if(!art.isConnected)return;
  lid.remove();chart.style.visibility='visible';art.disabled=false;
  if(lens)lens.hidden=false;
  unlock();
 };
}
function advanceFuture(q){
 if(q!==round||q.covered||!q.locked||q.at+1>=q.list.length||q.answers.length!==q.at+1)return;
 stopReview();q.at++;coveredQuestion();
}
function reviewFuture(q){
 stopReview();
 const controls=document.createElement('div');
 controls.className='reviewControls';
 controls.setAttribute('aria-live','off');
 controls.innerHTML=`<div class="reviewLabel"><span>${tr("До следующей карты")} <b>4</b> ${tr("с")}</span><button type="button" aria-pressed="false">${tr("Пауза")}</button></div><div class="reviewBar"><i></i></div>`;
 const next=$('#next');
 next.before(controls);
 const toggle=controls.querySelector('button'),bar=controls.querySelector('i'),value=controls.querySelector('b');
 const duration=4000;
 const local={controls,frame:0,paused:false,last:performance.now(),left:duration};
 review=local;
 toggle.onclick=()=>{
  local.paused=!local.paused;
  local.last=performance.now();
  toggle.textContent=local.paused?tr("Продолжить"):tr("Пауза");
  toggle.setAttribute('aria-pressed',String(local.paused));
 };
 function tick(now){
  if(review!==local)return;
  if(!editions.second||q!==round||!next.isConnected||q.covered)return stopReview();
  if(!local.paused&&!document.hidden&&!modal.open)local.left-=Math.max(0,Math.min(100,now-local.last));
  local.last=now;
  if(local.left<=0)return advanceFuture(q);
  const seconds=String(Math.ceil(local.left/1000));
  if(value.textContent!==seconds)value.textContent=seconds;
  if(!reduced)bar.style.transform='scaleX('+local.left/duration+')';
  local.frame=requestAnimationFrame(tick);
 }
 local.frame=requestAnimationFrame(tick);
}
document.addEventListener('editionchanged',()=>{
 if(d.id!=='future'||screen!=='quiz'||!round)return;
 const q=round;
 if(!editions.second){
  stopReview();
  if(q.covered){q.covered=false;question()}
 }else if(q.locked&&!q.covered&&q.answers.length===q.at+1&&q.at+1<q.list.length){
  reviewFuture(q);
 }
});
