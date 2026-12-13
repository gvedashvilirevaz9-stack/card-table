"use strict";
const Numbers=(()=>{
 const subjects={units:tr("Величины"),math:tr("Математика"),geometry:tr("Геометрия"),physics:tr("Физика")};
 const levels=[tr("Все уровни"),tr("5–6 классы"),tr("7–8 классы"),tr("9–11 классы"),tr("Первый курс"),tr("Вуз")];
 const names={units:tr("Мастер измерений"),math:tr("Знаток математики"),geometry:tr("Знаток геометрии"),physics:tr("Знаток физики")};
 const pick={subject:'all',level:'0',order:'rise',length:'10'};
 function pool(){
  return data.numbers.filter(c=>(pick.subject==='all'||pick.subject===c.subject)&&(+pick.level===0||c.level===+pick.level));
 }
 function list(){
  const chosen=pool(),size=+pick.length;
  if(pick.order==='mix'||+pick.level)return mix(chosen).slice(0,size);
  // Each mixed-level ascent contains the same number of tasks from each tier.
  return levels.slice(1).flatMap((_,i)=>mix(chosen.filter(c=>c.level===i+1)).slice(0,size/5));
 }
 const buttons=(field,items,cls)=>`<div class="${cls}">${Object.entries(items).map(([id,title])=>`<button data-setting="${field}" data-value="${id}" aria-pressed="${pick[field]===id}">${title}</button>`).join('')}</div>`;
 function menu(){
  change('numberMenu',`<div class="volume" aria-hidden="true"><div class="bookCover"><strong>${tr("Числа")}<br>${tr("вокруг нас")}</strong><small>${tr("100 задач &nbsp; ✦ &nbsp; 5 ступеней")}</small></div></div>
  <section class="panel setup">
   <div class="genre">${icon('pi',19)} ${tr("Numbers · 100 карт")}</div>
   <h1>${tr("Числа вокруг нас")}</h1>
   <p>${tr("Выберите один из четырёх ответов. «Инфо» подскажет ход решения без потери очков.")}</p>
   <div class="field"><h3>${tr("Тема")}</h3>${buttons('subject',{all:tr("Все"),...subjects},'chips topics')}</div>
   <div class="field"><h3>${tr("Сложность")}</h3>${buttons('level',levels,'grades')}</div>
   <div class="field" id="sequence"><h3>${tr("Порядок")}</h3>${buttons('order',{rise:tr("По нарастающей"),mix:tr("Вразброс")},'toggle')}</div>
   <div class="field"><h3>${tr("Карты за партию")}</h3><div id="sizes"></div></div>
   <button class="primary" id="start"></button>
   <button class="textbtn" id="rules">${icon('info',17)} ${tr("Уровни и очки")}</button>
  </section>`);
  installLayoutControl();
  function update(){
   const n=pool().length,sizes=[...new Set([5,10,20,n])].filter(v=>v<=n);
   if(!sizes.includes(+pick.length))pick.length=String(n);
   $('#sizes').innerHTML=buttons('length',Object.fromEntries(sizes.map(v=>[v,v===n?tr("Все")+' '+v:v])),'toggle');
   $('#sequence').hidden=!!+pick.level;
   stage.querySelectorAll('[data-setting]').forEach(el=>el.setAttribute('aria-pressed',String(pick[el.dataset.setting]===el.dataset.value)));
   $('#start').innerHTML=icon('play',16)+tr("Начать ·")+' '+pick.length+' '+tr("карт");
  }
  $('.setup').addEventListener('click',e=>{
   const b=e.target.closest('[data-setting]');if(!b)return;
   const {setting,value}=b.dataset;
   pick[setting]=value;update();sfx('pick');
   if(setting==='length')$('#sizes [aria-pressed="true"]').focus({preventScroll:true});
  });
  update();
  $('#start').onclick=()=>startQuiz();
  $('#rules').onclick=()=>show(`<h2>${tr("Как проходить колоду")}</h2>
   <p>${tr("Классы и курсы подсказывают примерную сложность. В каждой из четырёх тем по пять задач на каждую ступень.")}</p>
   <p>${tr("«По нарастающей» ведёт от школьных задач к университетским. «Вразброс» перемешивает весь выбор. На одной ступени карты всегда перемешаны.")}</p>
   <p>${tr("Нажмите «Инфо» рядом с уровнем, чтобы вспомнить формулу или правило. Это не влияет на очки. После ошибки появится разбор с числами из задачи.")}</p>
   <p>${tr("В раунде пять карт. Верные ответы подряд дают 100, 125, 150, 175 и дальше по 200 XP. Ошибка обнуляет серию. Для зачёта нужно 60% верных ответов.")}</p>
   <p>${tr("Ответьте верно хотя бы на три вопроса одной темы с точностью от 75%, чтобы получить специализацию. Повтор ошибок в конце не меняет счёт.")}</p>`,'numberRules');
 }
 function paper(c){
  const idx=data.numbers.indexOf(c)+1;
  return `<article class="paper" aria-label="${subjects[c.subject]}">
   <header><span>${icon('pi',19)} Numbers</span><span>№ ${String(idx).padStart(3,'0')}</span></header>
   <div class="engraving">${diagram(c.art)}</div>
   <strong class="formula" style="--letters:${Math.max(7,c.print.length)}">${esc(c.print)}</strong>
   <footer><i></i>${subjects[c.subject]}<i></i></footer>
  </article>`;
 }
 function solution(c,ok){
  const worked=`<div class="numberSolution">
   <b class="ruleLine">${esc(c.rule)}</b>
   <p class="reason">${esc(c.why)}</p>
  </div>`;
  return ok?`<details class="optionalSolution"><summary><span class="whenClosed">${tr("Показать решение")}</span><span class="whenOpen">${tr("Скрыть решение")}</span></summary>${worked}</details>`:worked;
 }
 function question(q,c){
  const ids=mix([0,1,2,3]);
  change('quiz',`${quizHeader(q)}
   <div class="quizRow">
   ${paper(c)}
   <section class="qa panel">
    <div class="grade"><span class="steps" aria-label="${tr("Ступень")} ${c.level} ${tr("из 5")}">${levels.slice(1).map((_,i)=>`<i class="${i<c.level?'lit':''}"></i>`).join('')}</span> ${levels[c.level]}
     <button type="button" class="hintToggle" aria-controls="numberHint" aria-expanded="false" title="${tr("Подсказка без потери очков")}">${icon('info',17)} ${tr("Инфо")}</button>
    </div>
    <div id="numberHint" aria-hidden="true"><div>
     <aside class="hintNote" aria-label="${tr("Как решить задачу")}">
      <b class="ruleLine">${esc(c.rule)}</b>
      <p>${esc(c.hint)}</p>
     </aside>
    </div></div>
    <h1>${esc(c.question)}</h1>
    <div class="answers">${ids.map(i=>`<button data-answer="${i}">${esc(c.options[i])}</button>`).join('')}</div>
    <div id="feedback" role="status"></div>
   </section></div>`);
  installLayoutControl();
  const toggle=$('.hintToggle'),hint=$('#numberHint');
  toggle.onclick=()=>{
   const open=toggle.getAttribute('aria-expanded')!=='true';
   toggle.setAttribute('aria-expanded',String(open));
   hint.setAttribute('aria-hidden',String(!open));
   if(open&&!q.locked){
    // Measure the final layout only. Leave the diagram in view even on short screens.
    Promise.allSettled(hint.getAnimations().map(a=>a.finished)).then(()=>{
     if(!hint.isConnected||hint.getAttribute('aria-hidden')!=='false'||q.locked)return;
     const overflow=$('.qa .answers').getBoundingClientRect().bottom+16-innerHeight;
     const room=$('.engraving').getBoundingClientRect().top-8;
     if(overflow>0&&room>0)window.scrollBy({top:Math.min(overflow,room),behavior:reduced?'instant':'smooth'});
    });
   }
  };
  const group=Array.from(stage.querySelectorAll('[data-answer]'));
  group.forEach(b=>b.onclick=()=>answerNow(b,'0',group,c));
 }
 function totals(cards,answers){
  return Object.keys(subjects).map(id=>{
   let n=0,hits=0;
   cards.forEach((c,i)=>{if(c.subject===id){n++;hits+=answers[i]}});
   return {id,n,hits};
  }).filter(s=>s.n);
 }
 function award(cards,answers){
  const top=totals(cards,answers).filter(s=>s.hits>=3&&s.hits/s.n>=.75).sort((a,b)=>b.hits/b.n-a.hits/a.n||b.hits-a.hits)[0];
  return top?{award:names[top.id],period:top.hits+' '+tr("из")+' '+top.n}:{award:'',period:''};
 }
 function caption(cards){
  const topic=cards.every(c=>c.subject===cards[0].subject)?subjects[cards[0].subject]:tr("Разные темы");
  const grade=cards.every(c=>c.level===cards[0].level)?levels[cards[0].level]:tr("Разные уровни");
  return topic+'  ·  '+grade;
 }
 function review(cards,answers){
  const count=answers.filter(a=>!a).length;
  return `<div class="subjectScores">${totals(cards,answers).map(s=>`<div>${subjects[s.id]} <b>${s.hits} / ${s.n}</b></div>`).join('')}</div>
   <details><summary>${tr("Разбор решений")}</summary><div class="studyNotes">${cards.map((c,i)=>`<p>${icon(answers[i]?'check':'close',16)} <b>${esc(c.print)}</b> · ${esc(c.question)}<strong>${esc(c.options[0])}</strong><span class="ruleLine">${esc(c.rule)}</span>${esc(c.why)}</p>`).join('')}</div></details>
   ${count?`<button id="practice" class="ghost">${tr("Повторить ошибки ·")} ${count}</button>`:''}`;
 }
 function endPractice(q){
  const missed=q.list.filter((_,i)=>!q.answers[i]);
  active=false;
  change('interval',`<section class="panel"><div class="genre">${tr("Практика")}</div><h1>${q.list.length-missed.length} ${tr("из")} ${q.list.length}</h1>
  <p>${missed.length?tr("Можно разобрать оставшиеся задачи ещё раз."):tr("Все задачи решены верно!")} ${tr("Счёт партии сохранён.")}</p>
  ${missed.length?'<button id="retryPractice" class="primary">'+tr("Повторить ошибки")+'</button>':''}<button id="newNumbers" class="ghost">${tr("К выбору задач")}</button></section>`);
  if(missed.length)$('#retryPractice').onclick=()=>startQuiz(missed);
  $('#newNumbers').onclick=()=>menu();
 }
 // Notebook figures are independent of the correct answer and scale with the card.
 function diagram(art){
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,cls='')=>`<path d="${d}" class="${cls}"/>`;
  const oval=(x,y,rx,ry=rx,cls='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${cls}"/>`;
  const text=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`;
  const points=(a,cls='ink')=>a.map(([x,y])=>oval(x,y,3,3,cls)).join('');
  const around=(count,r1,r2)=>seq(count,i=>`<path d="M150 ${100-r1} V${100-r2-(i%5?0:5)}" transform="rotate(${360*i/count} 150 100)"/>`);
  const axis=path('M21 148H279m-8-5 8 5-8 5M67 175V18l-5 8m5-8 5 8')+text(279,167,'x')+text(48,23,'y');
  let v='';
  switch(art){
   case 'rule':
    v=`<g transform="rotate(-17 150 100)">${path('M20 68h260v64H20z','wash')}${seq(51,i=>path('M'+(25+5*i)+' 68v'+(i%10===0?29:i%5?10:18)))}${seq(6,i=>text(25+50*i,119,i))}${path('M24 55v-9m0 4h251m0-4v9','accent')}</g>`;break;
   case 'flask':
    v=path('M119 20h62m-50 0v50l-56 91q-8 15 11 15h128q19 0 11-15l-56-91V20')+path('M106 116Q125 109 150 116T194 116L221 162Q225 172 213 172H87Q75 172 79 162Z','water')+seq(6,i=>path('M'+(106+i*6)+' '+(148-i*10)+'h'+(i%2?10:18)))+oval(161,140,5)+oval(173,126,3)+text(216,91,'V');break;
   case 'clock':
    v=oval(150,100,78)+oval(150,100,82)+around(60,66,70)+path('M118 70l32 30 40-40')+path('M138 93l60 34','accent')+points([[150,100]])+text(150,51,'XII')+text(204,105,'III')+text(150,160,'VI')+text(96,105,'IX');break;
   case 'scale':
    v=path('M103 172h94l-18-10h-58zM144 162l6-132 6 132M51 57l99-13 99 13M52 57l-30 66h60zM248 57l-30 66h60z')+path('M18 123q34 40 68 0zM214 123q34 40 68 0z','wash')+oval(150,44,8,8,'water')+points([[52,57],[248,57]]);break;
   case 'pie':
    v=oval(150,100,74)+path('M150 26V174M76 100H224')+path('M158 92V18a74 74 0 0 1 74 74Z','water')+oval(150,100,88,88,'guide');break;
   case 'bars':
    v=path('M30 163H270M44 172V22')+seq(4,i=>path('M'+(61+i*52)+' 162v-'+[43,69,56,104][i]+'h31V162Z',i===3?'water':'wash'))+path('M75 106L126 77 179 89 232 40','accent')+points([[75,106],[126,77],[179,89],[232,40]]);break;
   case 'abacus':
    v=path('M43 35h214v130H43zM51 43h198v114H51z','wash')+seq(4,i=>path('M51 '+(59+i*27)+'h198')+seq(8,j=>oval(j<[4,1,6,3][i]?61+j*17:239-(7-j)*17,59+i*27,7,10,j===0?'water':'ink')));break;
   case 'square':
    v=path('M81 31H219V169H81z','wash')+path('M81 157H93V169M81 31L219 169M81 22H219','guide')+path('M81 169H219M150 163v12M213 100h12','accent')+text(150,190,'a')+text(238,105,'a');break;
   case 'ratio':
    v=seq(5,i=>path('M'+(30+i*48)+' 69h48v62h-48Z',i<2?'water':'wash'))+path('M30 60V50H126V60M126 140V150H270V140','accent')+text(78,40,'2')+text(198,170,'3');break;
   case 'riseFall':
    v=path('M32 141L148 63 261 125M137 62l11 1-4 12M249 126l12-1-5-11','accent')+points([[32,141],[148,63]])+oval(264,134,20,20,'guide')+text(264,140,'?')+text(66,91,'+20%')+text(215,80,'−20%')+text(36,164,'100');break;
   case 'walk':case 'median':case 'sequence':case 'uniform':{
    const heights={walk:[6,8,10],median:[2,3,4,5,96],sequence:[2,6,18,54],uniform:[1,1,1]}[art];
    const step=215/heights.length,h=120/Math.max(...heights);
    v=path('M35 161H271M43 166V19')+heights.map((n,i)=>{
     const x=48+step*i,y=161-h*n;
     return path(`M${x+6} 161V${y}h${step-12}V161Z`,'water')+text(x+step/2,182,art==='uniform'?[1,3,5][i]:n);
    }).join('');break;
   }
   case 'rect':
    v=path('M57 41H243V159H57z','wash')+path('M57 147H69V159M57 41l186 118M57 33V16M243 33V16M57 24H243M252 41h17M252 159h17M261 41V159','guide')+path('M57 159H243','accent')+text(150,181,'a')+text(40,105,'b');break;
   case 'circle':
    v=oval(150,100,74)+path('M48 100H250M150 10V190','guide')+path('M76 100H224')+path('M150 100L205 50','accent')+points([[150,100],[76,100],[224,100],[205,50]])+text(169,66,'r')+text(137,120,'O');break;
   case 'tri':
    v=path('M56 151V37L244 151Z','wash')+path('M56 136H71V151M56 37L244 151','accent')+path('M42 151H265M56 22V170','guide')+text(40,39,'A')+text(45,170,'B')+text(251,169,'C')+points([[56,151],[56,37],[244,151]]);break;
   case 'cube':
    v=path('M81 72h102v102H81z','wash')+path('M183 72l40-43v102l-40 43Z','water')+path('M81 72l40-43H223L183 72M81 174L121 131H223M121 131V29')+path('M81 174L223 29','guide')+text(133,193,'a');break;
   case 'path':
    v=path('M12 159l71-91 73 51 68-77 62 117M35 129l15-2 6-16 19 1 8-16 15 5M190 81l18 4 10-12 17 12 12-8','guide')+path('M41 151Q144 202 148 141C153 97 63 119 83 76S231 126 251 42','accent')+points([[41,151],[251,42]])+text(28,143,'A')+text(265,37,'B');break;
   case 'thermo':
    v=path('M133 135V36a13 13 0 0 1 26 0v99a27 27 0 1 1-26 0Z')+path('M146 156V77','mercury')+oval(146,157,17,17,'ink')+seq(11,i=>path('M169 '+(31+10*i)+'h'+(i%5?10:23)))+text(205,40,'T');break;
   case 'earth':
    v=`<g transform="rotate(19 150 100)">${oval(150,100,73)}${oval(150,100,35,73)}${oval(150,100,73,17)}${oval(150,64,63,14,'guide')}${oval(150,136,63,14,'guide')}${path('M150 4V196M68 100a82 82 0 0 0 164 0','accent')}${path('M150 182V198')}</g>`+text(202,28,'N')+text(108,182,'S');break;
   case 'bolt':
    v=path('M36 119V54H119l6-10 9 20 10-20 10 20 10-20 10 20 7-10H264V151H36V119')+path('M125 146h50v10h-50z','wash')+path('M18 103H54M25 111H47','accent')+oval(264,102,17,17,'water')+text(264,108,'A')+text(150,32,'R')+text(150,177,'U')+points([[36,54],[264,151]]);break;
   case 'quadratic':{
    // x runs from 0 to 5. Mark the two roots without labeling their values.
    v=axis+path('M67 28Q167 278 267 28','accent')+points([[147,148],[187,148]])+text(111,54,'f(x)');break;
   }
   case 'line':
    v=path('M26 94H278l-8-5m8 5-8 5M67 179V18l-5 8m5-8 5 8')+path('M48 181.55L246 23.15','accent')+points([[155,94]])+text(274,116,'x')+text(46,25,'y')+text(124,77,'?');break;
   case 'cubic':
    v=axis+path('M28 149.728C95.167 140.8 162.333 178 229.5 23','accent')+path('M140.125 168L237.625 24M197 84V148','guide')+points([[197,84]])+text(197,169,'2');break;
   case 'linearArea':case 'parabolicArea':{
    const straight=art==='linearArea',curve=straight?'M67 148L184 31':'M67 148Q150 148 233 31',x=straight?184:233;
    v=axis+path(curve+'V148Z','water')+path(curve,'accent')+points([[x,31]])+text(55,165,'0')+text(x,168,straight?'2':'1')+text(straight?148:196,132,'S');break;
   }
   case 'exp':{
    const curve=Array.from({length:61},(_,i)=>(i?'L':'M')+(26+i*3.53).toFixed(1)+' '+(148-14*Math.exp((26+i*3.53-67)/80)).toFixed(2)).join('');
    v=axis+path(curve,'accent')+points([[67,134]])+text(49,138,'1')+text(144,80,'f(x)');break;
   }
   case 'prob':
    v=oval(105,98,57,59,'wash')+oval(105,98,50,52)+oval(194,108,57,59,'water')+oval(194,108,50,52)+`<text style="font-size:50px" x="100" y="115">I</text><text style="font-size:50px" x="194" y="126">II</text>`;break;
   case 'hex':
    v=oval(150,100,78,78,'guide')+path('M72 100l39-67.55h78l39 67.55-39 67.55h-78Z','wash')+path('M72 100H228M111 33l78 134M111 167l78-134','guide')+path('M121 33a11 11 0 0 1-15 10','accent');break;
   case 'wave':
    v=path('M15 100H285M150 14V186','guide')+path('M18 100C40 20 62 20 84 100S128 180 150 100 194 20 216 100 260 180 282 100','accent')+path('M51 30V10M183 30V10M51 19H183')+text(117,42,'λ');break;
   case 'sphere':
    v=oval(150,100,77,77,'wash')+oval(150,100,40,77,'guide')+oval(150,100,77,25,'guide')+path('M73 100a77 25 0 0 0 154 0M150 23V177')+path('M150 100L227 100','accent')+points([[150,100]])+text(191,93,'r');break;
   case 'cone':
    v=path('M70 144l80-122 80 122a80 27 0 0 1-160 0Z','wash')+oval(150,144,80,27,'guide')+path('M150 22v122H230M150 133h11v11','accent')+text(139,98,'h')+text(195,135,'r');break;
   case 'arrows':
    v=path('M26 112H277M95 184V18','guide')+path('M95 112L128 46l-11 6m11-6 2 12M95 112L227 178l-12 2m12-2-6-11','accent')+text(146,48,'u')+text(240,167,'v')+points([[95,112]]);break;
   case 'vector':
    v=axis+path('M157 148V28H67','guide')+path('M67 148L157 28l-12 5m12-5-1 13','accent')+text(157,169,'3')+text(50,35,'4')+text(127,97,'u');break;
   case 'segment':
    v=path('M22 166H275M119 185V14','guide')+path('M79 106L199 26','accent')+points([[79,106],[199,26]])+oval(139,66,5)+text(61,106,'A')+text(217,29,'B')+text(147,91,'?');break;
   case 'legs':case 'sine':{
    const sine=art==='sine',x=sine?54:70,y=sine?44.15:35,w=sine?192:160;
    v=path(`M${x} 155V${y}l${w} ${155-y}Z`,'wash')+path(`M${x} 141h14v14M${x} ${y}L${x+w} 155`,'accent')+
      (sine?path('M207 155A39 39 0 0 1 212.23 135.5')+text(170,143,'30°'):text(52,101,'3')+text(150,177,'4')+text(163,80,'?'));break;
   }
   case 'included':
    v=path('M42 152L159 84.5L258 152Z','wash')+path('M82 152A40 40 0 0 0 76.64 132','accent')+text(120,141,'30°')+text(88,107,'5')+text(150,175,'8');break;
   case 'ellipse':
    v=oval(150,100,120,72,'wash')+path('M30 100H270M150 28V172','guide')+path('M150 28V100H270','accent')+text(207,90,'a')+text(134,68,'b')+points([[150,100]]);break;
   case 'obtuse':case 'arc':{
    const arc=art==='arc',end=arc?'187.5 35.05':'85.05 62.5';
    v=oval(150,100,75,75,'guide')+path('M225 100H150L'+end)+path('M225 100A75 75 0 0 0 '+end,'accent')+points([[150,100]])+text(arc?192:131,82,arc?'60°':'150°')+text(188,119,'r');break;
   }
   case 'parallel':
    v=path('M20 100H73V52H115M73 100V148H115M185 52H227V148H185M227 100H280')+path('M115 41H185V63H115ZM115 137H185V159H115Z','water')+points([[73,100],[227,100]])+text(150,32,'R₁')+text(150,179,'R₂');break;
   case 'capacitor':
    v=path('M37 100H138M162 100H263')+path('M138 39V161M162 39V161','accent')+seq(5,i=>text(119,55+i*25,'+')+text(181,55+i*25,'−'))+text(150,25,'C');break;
   case 'spring':
    v=path('M98 15H202M150 15V32')+seq(7,i=>path('M127 '+(38+10*i)+'l46 -6 -46 16'))+path('M127 38L150 32M127 108l23 5v11')+path('M119 124h62v50h-62Z','water')+text(150,155,'m')+path('M210 119V172l-5-8m5 8 5-8','accent');break;
   case 'work':
    v=path('M23 156H275M48 149h78q14 0 14-11M58 114h46v28H58Z','wash')+path('M104 142L170 27l-11 6m11-6 1 12M104 142H254l-10-6m10 6-10 6','accent')+path('M151 142A47 47 0 0 0 127.5 101.3')+text(170,115,'60°')+text(189,39,'F')+text(223,130,'s');break;
   case 'orbit':
    v=`<g transform="rotate(-21 150 100)">${oval(150,100,122,58)}${oval(150,100,94,44,'guide')}${path('M14 100H286M150 27V173','guide')}${oval(80,100,16,16,'water')}${oval(214,51,9,9,'ink')}${path('M80 100L214 51','accent')}</g>`;break;
  }
  return `<svg class="mathFigure" aria-hidden="true" viewBox="0 0 300 200" fill="none" stroke-linejoin="round" stroke-linecap="round">${v}</svg>`;
 }
 return {menu,list,question,solution,award,review,endPractice,caption};
})();
