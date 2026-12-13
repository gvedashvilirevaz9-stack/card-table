"use strict";
const decks = [
 {id:'destiny', title:'Destiny', kind:tr("Таро"), icon:'moon', count:78, cover:'assets/cover-0.webp', color:'#bc97ff', score:tr("Destiny Score"), files:['tarot'], about:tr("Вытяните три карты Таро и откройте свой расклад на сегодня.")},
 {id:'history', title:'History', kind:tr("Викторина"), icon:'hour', count:160, cover:'assets/cover-1.webp', color:'#ffb865', score:tr("History Knowledge Score"), files:['history'], about:tr("Угадайте год события из истории открытий, изобретений и перемен.")},
 {id:'future', title:'Future', kind:tr("Трейдинг"), icon:'chart', count:205, cover:'assets/cover-2.webp', color:'#59e4c2', score:tr("Trading Score"), files:['figures','levels'], about:tr("Изучите биржевой график и угадайте, куда пойдёт цена.")},
 {id:'numbers', title:'Numbers', kind:tr("Практикум"), icon:'pi', count:100, cover:'assets/numbers.svg', color:'#ffcf77', score:tr("Numbers Score"), files:['numbers'], about:tr("От дюймов до орбит. Проверьте себя и разберите решения.")}
];
const paths = {
 pi:'M3 8Q4 5 7 5H21 M9 5C9 15 8 18 5 20 M16 5V16Q16 21 21 18',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 heart:'M20.5 5.7a5.5 5.5 0 0 0-8.5 1 5.5 5.5 0 0 0-8.5-1C-.9 11 6.1 16.7 12 21c5.9-4.3 12.9-10 8.5-15.3Z',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0Z M6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v4m-4 2h8m-6-2h4',
 cards:'M10 5l9-2q1.5-.3 2 1.3l2 12q.2 1.6-1.2 2L12 20q-1.6.3-1.8-1.5l-2-11.6Q8 5.4 10 5ZM5 6 2 7q-1 .3-.6 2l4 12q.3 1 2 .6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
 muted:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
 moon:'M20 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 10 11Z M17 3v6m-3-3h6',
 hour:'M5 3h14M5 21h14M7 3v3q0 4 5 6-5 2-5 6v3M17 3v3q0 4-5 6 5 2 5 6v3M8 7h8M8 18h8',
 chart:'M5 3v4m0 8v5m-2-5V7h4v8zM12 6v6m0 5v5m-2-5v-5h4v5zM19 2v3m0 9v4m-2-4V5h4v9z',
 play:'M6 4.4q0-1.7 1.5-.9L21 12 7.5 20.5q-1.5.8-1.5-.9Z',
 close:'M6 6l12 12M6 18 18 6',back:'M15 5l-7 7 7 7',
 shine:'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7z',check:'M4 12l5 5L20 6',
 share:'M15 6a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM15 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM3 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM9 11l6-4m0 10-6-4',
 download:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5', zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6M7 10h6m-3-3v6',
 link:'M10 7l2-2a5 5 0 0 1 7 7l-2 2M7 10l-2 2a5 5 0 0 0 7 7l2-2M9 15l6-6',
 info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM12 11v6m0-10v.3',
 full:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6'
};
const icon = (id,size=20)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="${id==='play'?'currentColor':'none'}"><path d="${paths[id]}"/></svg>`;
const $ = sel=>document.querySelector(sel);
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const fmt = n=>n.toLocaleString(CardsLang.tag);
const day = ()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const dateText=d=>new Date(d+'T12:00').toLocaleDateString(CardsLang.tag,{day:'numeric',month:'long',year:'numeric'});
const key='sunspace.cards.v1.';
const memory={};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(key+k))??memory[k]??d}catch{return memory[k]??d}};
function save(k,v){
 memory[k]=v;
 try{localStorage.setItem(key+k,JSON.stringify(v))}catch{toast(tr("Память браузера недоступна. Данные останутся до закрытия окна."))}
}
const defaultName=tr("Путник");
const profile=()=>{
 const p=read('profile',{pic:0});
 return {...p,name:p.name||defaultName};
};
const face=p=>`assets/user-${p.pic}.webp`;
const results=()=>read('scores',[]);
const records=id=>results().filter(a=>a.id===id);
const total=id=>read('total.'+id,0);
const bestToday=id=>records(id).filter(r=>r.day===day()).sort((a,b)=>id==='destiny'?0:b.xp-a.xp)[0];
function logResult(r){
 save('scores',[r,...results()].slice(0,500));
 if(r.xp)save('total.'+r.id,total(r.id)+r.xp);
}
const ranks={
 numbers:[tr("Ученик"),tr("Практик"),tr("Знаток"),tr("Мастер формул"),tr("Виртуоз чисел")],
 destiny:[tr("Тишина"),tr("Поиск"),tr("Равновесие"),tr("Решимость"),tr("Сияние")],
 history:[tr("Путешественник"),tr("Летописец"),tr("Исследователь"),tr("Хранитель эпох"),tr("Повелитель времени")],
 future:[tr("Наблюдатель"),tr("Стажёр биржи"),tr("Аналитик"),tr("Стратег"),tr("Мастер рынка")]
};
const rank=r=>ranks[r.id][r.level-1];
const scoreText=r=>!r?'—':r.id==='destiny'?r.level+' / 5':fmt(r.xp)+' XP';
const avatar=()=>`<button class="avatar" aria-label="${tr("Профиль")}" title="${tr("Профиль")}" data-act="profile"><img src="${face(profile())}" alt=""></button>`;
const soundButton=()=>`<button class="circle" data-act="sound" aria-label="${sound?tr("Выключить звук"):tr("Включить звук")}" title="${sound?tr("Выключить звук"):tr("Включить звук")}">${icon(sound?'sound':'muted',21)}</button>`;
function toast(msg){
 $('.toast')?.remove();
 const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=msg;
 ($('dialog[open]')||document.body).append(el);setTimeout(()=>el.remove(),3000);
}
const modal=$('dialog');
function show(html,cls=''){
 modal.className=cls;
 modal.innerHTML=`<button class="circle x" data-act="close" aria-label="${tr("Закрыть")}">${icon('close')}</button>${html}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function editProfile(){
 let p=profile();
 show(`<h2>${tr("Профиль")}</h2><p>${tr("Выберите портрет для наград.")}</p><div class="portraits">${Array.from({length:8},(_,i)=>`<button aria-label="${tr("Портрет")} ${i+1}" aria-pressed="${i===p.pic}" data-pic="${i}"><img src="${face({pic:i})}" alt=""></button>`).join('')}</div>
 <form><label>${tr("Ваше имя")}<input class="name" maxlength="22" value="${esc(p.name)}" placeholder="${defaultName}" autocomplete="off"></label><button class="primary">${tr("Сохранить")}</button></form>`);
 modal.querySelectorAll('[data-pic]').forEach(el=>el.onclick=()=>{
 modal.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');el.setAttribute('aria-pressed','true');p.pic=Number(el.dataset.pic);sfx('pick');
 });
 modal.querySelector('form').onsubmit=e=>{
 e.preventDefault();p.name=$('.name').value.trim();if(p.name===defaultName)p.name='';save('profile',p);modal.close();
 document.querySelectorAll('.avatar img').forEach(i=>i.src=face(p));
 };
}
let sound=read('sound',true),context,ambient,atmosphere;
function initAudio(){
 if(!sound||!window.AudioContext)return;
 try{context??=new AudioContext();if(context.state==='suspended')context.resume().catch(()=>{})}catch{}
}
function note(freq,delay,time,gain=.04,wave='sine',end=freq){
 const ctx=context;if(!sound||!ctx)return;
 const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
 osc.type=wave;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+time);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+time);
 osc.connect(g).connect(ctx.destination);osc.start(t);osc.stop(t+time+.01);
}
function sfx(type){
 initAudio();
 let notes=({open:[392,587,784],pick:[670],yes:[523,659,784],no:[220,164],win:[392,523,659,784,1047],turn:[329,493,659,988]})[type]||[440];
 notes.forEach((f,i)=>{note(f,.085*i,type==='turn'?2.1:.58,.065);note(f*2,.085*i,.3,.011)});
}
function hush(){clearInterval(ambient);window.speechSynthesis?.cancel();if(context?.state==='running')context.suspend().catch(()=>{})}
function ambience(id){
 clearInterval(ambient);atmosphere=id;if(!sound)return;initAudio();
 const chord={destiny:[146.8,220,293.7,349,440],history:[196,246.9,293.7,392,493],numbers:[164.81,246.94,329.63,370,493.88],future:[110,164.8,220,329.6,440]}[id];
 if(!chord)return;
 let t=0;const pulse=()=>{if(document.hidden)return;note(chord[0],0,5,.027);note(chord[1],.5,4,.014);note(chord[2+t%3],1.4,3,.019);note(chord[4-t%2],2.2,1.9,.012);t++};
 pulse();ambient=setInterval(pulse,4300);
}
function say(s){
 if(!sound||!read('voice',false)||!window.speechSynthesis)return;
 const v=new SpeechSynthesisUtterance(s);v.lang=CardsLang.tag;v.rate=.83;v.pitch=.88;v.volume=.74;
 speechSynthesis.cancel();speechSynthesis.speak(v);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 switch(b.dataset.act){
 case 'close':modal.close();break;
 case 'profile':editProfile();break;
 case 'sound':sound=!sound;save('sound',sound);b.outerHTML=soundButton();if(sound){sfx('pick');ambience(atmosphere)}else hush();break;
 }
});
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left||e.target===modal&&e.clientX>modal.getBoundingClientRect().right)modal.close()});
window.addEventListener('pagehide',hush);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(sound&&atmosphere)ambience(atmosphere)});

