"use strict";
// A shared card contains only public game data. Never import it into local rankings.
const points=streak=>100+Math.min(streak,4)*25;
function summarize(ids,answers,type,person,date){
 const list=numbersGame?data.numbers:type===0?data.tarot:type===1?(historyGame?data.history:data.figures):data.levels;
 const cards=ids.map(i=>list[i]);
 if(cards.some(c=>!c))throw Error('Unknown card');
 let xp=0,level=1,hits=0,best=0,streak=0,award='',period='';
 if(destiny){
  const balance=cards.reduce((n,c)=>n+({bright:1,dark:-1,mixed:0}[c.tone]||0),0);
  level=Math.max(1,Math.min(5,3+balance));
 }else{
  answers.forEach(a=>{if(a){hits++;xp+=points(streak++);best=Math.max(best,streak)}else streak=0});
  const pct=hits/cards.length;level=1+[.4,.6,.8,1].filter(v=>pct>=v).length;
  if(historyGame){
   const tally={early:0,age:0,now:0};
   cards.forEach((c,i)=>{if(answers[i])tally[c.era]++});
   const era=Object.keys(tally).sort((a,b)=>tally[b]-tally[a])[0];
   if(tally[era]>=3){award=tr("Специалист эпохи");period=eras[era]}
  }else if(numbersGame){
   ({award,period}=Numbers.award(cards,answers));
  }else if(pct>=.6){award=type===2?tr("Эксперт по уровням"):tr("Эксперт по фигурам");period=best+' '+tr("подряд")}
 }
 return {id:d.id,day:date,pic:person.pic,name:person.name,level,xp,n:cards.length,hits,best,award,period,ids,answers,type};
}
function makeRecord(ids,answers,type){
 const r=summarize(ids,answers,type,profile(),day());
 const raw=JSON.stringify([1,d.id,r.day,r.name,r.pic,type,ids,answers.join('')]);
 r.code=btoa(String.fromCharCode(...new TextEncoder().encode(raw))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
 return r;
}
function decodeRecord(code){
 if(code.length>950)throw Error('Invalid length');
 const bytes=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
 const [version,id,date,name,pic,type,ids,bits]=JSON.parse(new TextDecoder().decode(bytes));
 if(version!==1||id!==d.id||typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
 typeof name!=='string'||name.length>22||!Number.isInteger(pic)||pic<0||pic>7||!Array.isArray(ids)||
 ids.some(i=>!Number.isInteger(i)||i<0)||new Set(ids).size!==ids.length||typeof bits!=='string'||!/^[01]*$/.test(bits)||
 (numbersGame?(type!==3||![5,10,20,25,100].includes(ids.length)||bits.length!==ids.length):destiny?(ids.length!==3||bits||type!==0):(![5,10,15,20].includes(ids.length)||bits.length!==ids.length||!(historyGame?[1]:[1,2]).includes(type))))throw Error('Invalid score');
 return {...summarize(ids,[...bits].map(Number),type,{name,pic},date),code};
}
function cardsFor(r){
 return r.ids.map(i=>(numbersGame?data.numbers:destiny?data.tarot:historyGame?data.history:r.type===2?data.levels:data.figures)[i]);
}
function readingText(cards){
 const major=cards.filter(c=>c.kind==='major').length;
 const same=cards.every(c=>c.kind===cards[0].kind);
 const suit={cups:tr("чувствам"),wands:tr("действию"),swords:tr("мыслям и решениям"),pents:tr("практическим делам")};
 return major>=2?tr("В раскладе преобладают старшие арканы. Какое большое решение стоит за вашим вопросом?"):same?tr("Все три карты одной масти. Сегодня стоит присмотреться к")+' '+suit[cards[0].kind]+'.':
 cards[0].tone==='dark'&&cards[2].tone==='bright'?tr("От тени к свету. Что раньше мешало, а теперь может стать опорой?"):cards[2].tone==='dark'?tr("Последняя карта предлагает замедлиться. Что стоит обдумать, прежде чем действовать?"):tr("Карты открывают разные стороны вопроса. Какой небольшой шаг вы готовы сделать сегодня?");
}
function displayResult(r,review){
 active=false;const step=++run;
 if(!review){sfx(destiny?'turn':'win');if(!destiny&&r.level>=3)confetti(true)}
 const cards=cardsFor(r);
 const label=destiny?tr("Ваш расклад"):r.level===5?tr("Без единой ошибки"):r.level>=3?tr("Испытание пройдено"):tr("Попробуйте ещё раз");
 const yrs=historyGame?cards.filter((c,i)=>r.answers[i]).map(c=>c.year).sort((a,b)=>a-b):[];
 const block=destiny?
 `<div class="trio">${cards.map((c,i)=>`<button data-detail="${i}"><strong>${places[i]} · ${c.ru}</strong>${c.tone==='dark'?c.shadow:c.light}</button>`).join('')}</div>
 <p>${readingText(cards)}</p><details><summary>${tr("Как определяется ступень")}</summary>${tr("От равновесия на третьей ступени светлая карта поднимает на одну, тёмная опускает на одну, смешанная оставляет на месте. Это символ дня, а не оценка удачи.")}</details>`:
 `<div class="scoreGrid"><div><b>${r.hits} / ${r.n}</b>${tr("Верных ответов")}</div><div><b>${r.best}</b>${tr("Лучшая серия")}</div><div><b>${fmt(r.xp)} XP</b>${tr("За игру")}</div></div>
 <p>${100*r.hits} ${tr("XP за ответы +")} ${r.xp-100*r.hits} ${tr("XP за серии.")} ${review?'':tr("Всего в колоде")+' '+fmt(total(d.id))+' XP.'}</p>
 ${r.award?`<div class="special">${icon('trophy')} ${r.award} · ${r.period}</div>`:''}
 ${yrs.length?`<p>${tr("Угаданные годы")}<br><strong>${yrs.join(' · ')}</strong></p>`:''}
 ${numbersGame?Numbers.review(cards,r.answers):`<details><summary>${tr("Разбор партии")}</summary>${cards.map((c,i)=>`<p>${icon(r.answers[i]?'check':'close',16)} ${historyGame?c.year+' · '+esc(c.fact):esc(c.asset+' · '+c.date+' · '+c.title+(r.type===2?'':' · '+sides[c.side]))}</p>`).join('')}</details>`}`;
 change('finish',`<div class="posterWrap"><canvas id="print" width="1080" height="1350" aria-label="${d.title} · ${esc(r.name)} · ${rank(r)}"></canvas></div>
 <section class="summary panel"><div class="genre">${review?tr("Сохранённый результат"):label} · ${r.level} / 5</div>
 <h1>${rank(r)}</h1>${block}
 <div class="resultActions"><button class="primary" id="share">${icon('share')}${tr("Поделиться")}</button>
 <button class="ghost" id="replay">${destiny?tr("Новый расклад"):tr("Новая игра")}</button></div></section>`);
 $('.summary').querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>detail(cards[b.dataset.detail],+b.dataset.detail));
 $('#replay').onclick=destiny?startDraw:menu;
 if(numbersGame&&$('#practice'))$('#practice').onclick=()=>startQuiz(cards.filter((_,i)=>!r.answers[i]));
 const canvas=$('#print');
 let file=null;
 const render=paint(canvas,r,cards).then(()=>new Promise(resolve=>canvas.toBlob(blob=>{
 if(blob)file=new File([blob],d.id+'-'+r.day+'.png',{type:'image/png'});resolve();
 },'image/png'))).catch(()=>{if(run===step)toast(tr("Не удалось собрать картинку. Можно поделиться ссылкой."))});
 $('#share').onclick=async()=>{await render;if(run===step)shareWindow(r,file)};
 canvas.onclick=()=>show(`<img src="${canvas.toDataURL()}" alt="${rank(r)}">`,'zoom');
}
function loadImage(src){
 return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src});
}
async function paint(canvas,r,cards){
 const ctx=canvas.getContext('2d');
 const [bg,avatarPic,cup,...arts]=await Promise.all(['assets/hall.webp',face(r),'assets/cup.webp',...(destiny?cards.map(c=>c.src):[])].map(loadImage));
 await document.fonts.load('700 50px Manrope');await document.fonts.load('700 50px Lora');
 const accent=d.color;
 const text=(s,y,size,color='#fff',font='Manrope',max=945)=>{
 ctx.fillStyle=color;ctx.textAlign='center';ctx.font='700 '+size+'px '+font;
 const width=ctx.measureText(s).width;
 if(width>max)ctx.font='700 '+Math.max(size*.70,Math.floor(size*max/width))+'px '+font;
 ctx.fillText(s,540,y,max);
 };
 ctx.drawImage(bg,0,0,1080,1350);
 const glow=ctx.createRadialGradient(540,525,40,540,610,795);
 glow.addColorStop(0,accent+'80');glow.addColorStop(1,'#060916cf');
 ctx.fillStyle=glow;ctx.fillRect(0,0,1080,1350);
 ctx.strokeStyle=accent+'aa';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(28,28,1024,1294,44);ctx.stroke();
 text('SUNSPACE   /   '+d.title.toUpperCase(),105,34,accent);
 text(rank(r),211,76,'#fff','Lora');
 for(let i=0;i<r.level*10;i++){
 ctx.fillStyle=i%2?'#fff8':accent;ctx.beginPath();ctx.arc(70+(i*367)%932,243+(i*131)%625,2+i%4,0,7);ctx.fill();
 }
 if(destiny){
  arts.forEach((im,i)=>{ctx.save();ctx.translate(540+(i-1)*291,i===1?511:560);ctx.rotate((i-1)*.115);ctx.shadowColor='#05010b';ctx.shadowBlur=26;ctx.drawImage(im,-137,-244,274,488);ctx.restore()});
 }else{
  ctx.save();ctx.filter=r.level<3?'grayscale(90%)':r.level<5?'saturate(80%)':'none';
  const layer=document.createElement('canvas');layer.width=layer.height=628;
  const g=layer.getContext('2d');g.drawImage(cup,0,0,628,628);
  g.globalCompositeOperation='destination-in';
  for(const dir of [0,1]){
   const fade=g.createLinearGradient(0,0,dir*628,(1-dir)*628);
   [[0,'transparent'],[.055,'#000'],[.9,'#000'],[1,'transparent']].forEach(([at,col])=>fade.addColorStop(at,col));
   g.fillStyle=fade;g.fillRect(0,0,628,628);
  }
  ctx.drawImage(layer,226,242);ctx.restore();
  ctx.save();ctx.beginPath();ctx.arc(540,441,94,0,Math.PI*2);ctx.clip();ctx.drawImage(avatarPic,446,347,188,188);ctx.restore();
 }
 text(r.name,923,52);
 text(destiny?tr("Ступень")+' '+r.level+' '+tr("из 5"):r.hits+' '+tr("из")+' '+r.n+'  ·  '+fmt(r.xp)+' XP',1000,55,accent);
 for(let i=0;i<5;i++){
 const height=13+i*8;
 ctx.fillStyle=r.level>i?accent:'#ffffff3a';ctx.beginPath();ctx.roundRect(260+i*114,1080-height,104,height,6);ctx.fill();
 }
 if(destiny){
  const titles=cards.map(c=>c.ru);
  ctx.font='700 40px Manrope';
  if(ctx.measureText(titles.join(' · ')).width>924){
   titles.forEach((s,i)=>text(s,1132+46*i,36));
  }else text(titles.join(' · '),1158,40);
 }else text(r.award?r.award+'  ·  '+r.period:tr("Лучшая серия  ·")+'  '+r.best,1158,40,'#fff','Manrope',924);
 if(numbersGame)text(Numbers.caption(cards),1212,31,'#f3e8d7');
 if(historyGame&&r.hits){
  const years=cards.filter((c,i)=>r.answers[i]).map(c=>c.year).sort((a,b)=>a-b);
  if(years.length>10)text(years.splice(0,Math.ceil(years.length/2)).join(' · '),1198,27,'#f3e8d7');
  text(years.join(' · '),r.hits>10?1233:1212,29,'#f3e8d7');
 }
 text(dateText(r.day)+'    /    Sunspace Cards',1281,30,'#d6d5e8');
}
function shareWindow(r,file){
 const url=CardsLang.localURL(new URL('./',location.href));url.searchParams.set('deck',d.id);url.searchParams.set('v',editions.version);url.hash='r='+r.code;
 const msg=`${d.title} · ${rank(r)} · ${scoreText(r)} | Sunspace Cards`;
 const shareLinks=[['Telegram','https://t.me/share/url?url='+encodeURIComponent(url.href)+'&text='+encodeURIComponent(msg)],['WhatsApp','https://wa.me/?text='+encodeURIComponent(msg+' '+url.href)],['X','https://twitter.com/intent/tweet?text='+encodeURIComponent(msg)+'&url='+encodeURIComponent(url.href)]];
 show(`<h2>${tr("Поделиться")}</h2><p>${tr("QR-код откроет эту карточку с именем и результатом.")}</p>
 <canvas id="qr" aria-label="${tr("QR-код результата")}"></canvas>
 ${navigator.share?'<button class="primary" id="send">'+tr("Поделиться с устройства")+'</button>':''}
 <div class="shareLinks">${shareLinks.map(([name,link])=>`<a class="linkbtn" href="${link}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('')}</div>
 <button class="ghost" id="copy">${icon('link')}${tr("Копировать ссылку")}</button>
 ${file?`<a class="linkbtn" id="download" download="${file.name}">${icon('download')}${tr("Скачать PNG")}</a>`:''}`,'shareModal');
 const qr=new QRCode(0,0);qr.addData(url.href);qr.make();
 const cv=$('#qr'),ctx=cv.getContext('2d'),n=qr.getModuleCount();
 cv.width=cv.height=(n+8)*6;ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle='#080b18';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*6,(y+4)*6,6,6);
 if(file){const blobUrl=URL.createObjectURL(file);$('#download').href=blobUrl;modal.addEventListener('close',()=>URL.revokeObjectURL(blobUrl),{once:true})}
 $('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(url.href);toast(tr("Ссылка скопирована"))}
 catch{const el=document.createElement('input');el.className='name';el.value=url.href;el.readOnly=true;modal.append(el);el.select()}
 };
 if($('#send'))$('#send').onclick=async()=>{
 const payload=file&&navigator.canShare?.({files:[file]})?{files:[file],title:msg,text:msg}:{title:msg,text:msg,url:url.href};
 try{await navigator.share(payload)}catch(e){if(e.name!=='AbortError')toast(tr("Можно сохранить картинку или скопировать ссылку."))}
 };
}
