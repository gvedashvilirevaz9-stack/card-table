"use strict";
const store=$('#store');
let view='all',search='',filter='history',scrollPos=0;
const tabs=[['all','grid',tr("Каталог")],['favs','heart',tr("Избранное")],['scores','trophy',tr("Результаты")]];
const favorites=()=>read('favorites',[]);
function render(){
 const url=new URL(location.href), d=decks.find(x=>x.id===url.searchParams.get('deck'));
 if(d){
  const src=new URL(d.entry||'deck.html',location.href);
  CardsLang.localURL(src);src.searchParams.set('deck',d.id);src.searchParams.set('v',editions.version);
  if(/^#r=[a-zA-Z0-9_-]{1,950}$/.test(url.hash))src.hash=url.hash;
  document.title=d.title+' · Sunspace Cards';document.body.className='playing';
  store.innerHTML=`<iframe title="${d.title}" src="${esc(src.href)}" allow="fullscreen; clipboard-write; web-share" allowfullscreen></iframe>`;return;
 }
 document.title='Sunspace Cards';document.body.className='lobby';
 sound=read('sound',true);
 store.innerHTML=`<header class="mast"><div class="wrap">
 <button class="brand" data-view="all" aria-label="Sunspace Cards"><img src="assets/mark.svg" alt="">Sunspace<span>Cards</span></button>
 <nav>${tabs.map(([t,i,s])=>`<button data-view="${t}" aria-pressed="${view===t}">${icon(i,19)}${s}</button>`).join('')}</nav>
 <div class="utils">${CardsLang.picker()}${editions.control()}${soundButton()}${avatar()}</div></div></header>
 <main class="wrap shelves"><div class="rowTitle"><h1>${view==='all'?tr("Выберите колоду"):view==='favs'?tr("Избранное"):tr("Мои результаты")}</h1>
 ${view==='scores'?'<span class="muted">'+tr("На этом устройстве")+'</span>':`<label class="search">${icon('search',21)}<input type="search" placeholder="${tr("Поиск колод")}" aria-label="${tr("Поиск колод")}" value="${esc(search)}"></label>`}</div>
 <section id="list"></section></main>`;
 if(view==='scores')board();
 else{$('.search input').oninput=e=>{search=e.target.value;catalog()};catalog()}
}
function catalog(){
 const match=s=>s.normalize('NFC').toLocaleLowerCase(CardsLang.tag).replace(/[ıi]̇?/g,'i');
 const fav=favorites(),list=decks.filter(d=>(view==='all'||fav.includes(d.id))&&match([d.title,d.about,d.kind,d.score,d.id==='history'?tr("история"):d.id==='future'?tr("рынок трейд"):d.id==='numbers'?tr("числа математика величины единицы измерения физика геометрия алгебра π пи обучение"):tr("судьба")].join(' ')).includes(match(search.trim())));
 $('#list').className='grid';
 $('#list').innerHTML=list.map((d,i)=>{
 const liked=fav.includes(d.id),value=bestToday(d.id);
 return `<article class="tile ${d.id}" style="--accent:${d.color};--i:${i}">
 <img class="poster" src="${d.cover}" alt="" draggable="false">
 <div class="shade"></div><div class="coverTop"><span>${icon('cards',17)}${d.count} ${tr("карт")}</span>
 <button class="like" aria-label="${liked?tr("Убрать из избранного"):tr("В избранное")} · ${d.title}" aria-pressed="${liked}" data-like="${d.id}">${icon('heart',21)}</button></div>
 <div class="tileText">
 <div class="genre">${icon(d.icon,17)}${d.kind}</div>
 <h2>${d.title}</h2><p>${d.about}</p>
 <div class="daily" title="${d.id==='destiny'?tr("Последняя ступень дня"):tr("Лучший результат сегодня")}"><span>${icon(d.id==='destiny'?'shine':'trophy',16)}${d.score}</span><b>${value?scoreText(value):d.id==='destiny'?'— / 5':'0 XP'}</b></div>
 <button class="launch" data-open="${d.id}" aria-label="${tr("Открыть")} ${d.title}">${icon('play',16)}${tr("Открыть")}</button></div>
 </article>`}).join('')||`<div class="empty">${icon(search?'search':'heart',34)}<h2>${search?tr("Ничего не найдено"):tr("Здесь будут любимые колоды")}</h2><p>${search?tr("Попробуйте другое название."):tr("Нажмите на сердце на обложке, чтобы добавить колоду.")}</p><button class="ghost" data-view="all">${tr("Все колоды")}</button></div>`;
}
function board(){
 const d=decks.find(x=>x.id===filter), rows=records(filter),dest=filter==='destiny';
 if(!dest)rows.sort((a,b)=>b.xp-a.xp||b.level-a.level);
 $('#list').innerHTML=`<div class="board" style="--accent:${d.color}">
 <div class="toggle">${decks.map(x=>`<button data-board="${x.id}" aria-pressed="${x.id===filter}">${icon(x.icon)}${x.title}</button>`).join('')}</div>
 <div class="metrics"><div><span>${dest?tr("Ступень сегодня"):tr("Лучший счёт сегодня")}</span><b>${scoreText(bestToday(d.id))}</b></div>
 <div><span>${dest?tr("Дней с раскладами"):tr("Всего опыта")}</span><b>${dest?new Set(rows.map(r=>r.day)).size:fmt(total(d.id))+' XP'}</b></div>
 <div><span>${dest?tr("Раскладов"):tr("Партий")}</span><b>${rows.length}</b></div></div>
 <h2>${dest?tr("Дневник раскладов"):tr("Таблица рекордов")}</h2>
 <p class="muted">${dest?tr("Последний расклад определяет ступень дня."):tr("100 XP за верный ответ. Каждый следующий подряд даёт ещё 25 XP, до 200 XP за карту.")}</p>
 ${rows.map((r,i)=>`<button data-record="${i}" class="record"><b>${dest?icon('moon'):i+1}</b><img src="${face(r)}" alt=""><div><strong>${esc(r.name)} · ${rank(r)}</strong><span>${dateText(r.day)}${dest?'':' · '+r.hits+'/'+r.n}</span></div><strong>${scoreText(r)}</strong></button>`).join('')||'<p class="empty">'+tr("Здесь появится первый результат.")+'</p>'}
 <button class="primary" data-open="${d.id}">${tr("Открыть")} ${d.title}</button></div>`;
 document.querySelectorAll('[data-record]').forEach(el=>el.onclick=()=>openDeck(filter,rows[el.dataset.record].code));
}
function openDeck(id,code){
 scrollPos=scrollY;
 const u=CardsLang.localURL(new URL(location.href));u.searchParams.set('deck',id);u.searchParams.set('v',editions.version);u.hash=code?'r='+code:'';
 history.pushState({fromLobby:true},'',u);sfx('open');render();
}
function leaveDeck(){
 if(history.state?.fromLobby)history.back();
 else{const u=new URL(location.href);u.searchParams.delete('deck');u.hash='';history.replaceState(null,'',u);render()}
}
window.addEventListener('message',e=>{
 if(e.source!==$('iframe')?.contentWindow||e.origin!==location.origin)return;
 if(e.data?.type==='sunspace.cards.version')editions.select(e.data.value,false);
 if(e.data?.type==='sunspace.cards.exit')leaveDeck();
 if(e.data?.type==='sunspace.cards.clean'&&location.hash)history.replaceState(history.state,'',location.pathname+location.search);
});
window.addEventListener('popstate',()=>{editions.syncAddress();render();if(!$('iframe'))scrollTo(0,scrollPos)});
store.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {view:v,open,like,board:tab}=b.dataset;
 if(v){view=v;search='';render()}
 if(tab){filter=tab;board()}
 if(open)openDeck(open);
 if(like){
 const list=favorites(),liked=list.includes(like);save('favorites',liked?list.filter(id=>id!==like):[...list,like]);sfx('pick');
 if(view==='favs')catalog();else{b.setAttribute('aria-pressed',String(!liked));b.setAttribute('aria-label',(liked?tr("В избранное"):tr("Убрать из избранного"))+' · '+decks.find(d=>d.id===like).title)}
 }
});
let lastDay=day();
setInterval(()=>{if(day()!==lastDay){lastDay=day();if(!$('iframe'))render()}},15000);
render();
