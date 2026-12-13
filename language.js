"use strict";
// The portal passes ?lang=ka, or posts {type:"sunspace.cards.language",lang:"ka"}.
const CardsLang=(()=>{
 const names={ru:'Русский',en:'English',ka:'ქართული',az:'Azərbaycanca',hy:'Հայերեն',tr:'Türkçe',kk:'Қазақша',zh:'中文'};
 const tags={ru:'ru-RU',en:'en-US',ka:'ka-GE',az:'az-AZ',hy:'hy-AM',tr:'tr-TR',kk:'kk-KZ',zh:'zh-CN'};
 const aliases={ge:'ka',am:'hy',kz:'kk',cn:'zh',eng:'en',rus:'ru',geo:'ka',arm:'hy',tur:'tr',aze:'az',kaz:'kk',zho:'zh',uk:'',us:'en',gb:'en'};
 const norm=x=>{
  if(typeof x!=='string')return '';
  const id=x.trim().toLowerCase().split(/[-_]/)[0];
  return Object.hasOwn(names,id)?id:Object.hasOwn(aliases,id)?aliases[id]:Object.keys(names).find(k=>names[k].toLowerCase()===id)||'';
 };
 const url=new URL(location.href),key='sunspace.cards.language',parents=[location.origin,'https://sunspace.club','https://www.sunspace.club'];
 const params=['lang','language','locale','portalLang','portalLanguage','ui_lang'];
 const fromParams=p=>params.map(k=>norm(p.get(k))).find(Boolean);
 let stored;
 try{stored=norm(localStorage.getItem(key))}catch{}
 let inherited='';
 if(document.referrer){
  const ref=new URL(document.referrer);
  if(parents.includes(ref.origin))inherited=fromParams(ref.searchParams)||fromParams(new URLSearchParams(ref.hash.split('?')[1]))||'';
 }
 const requested=fromParams(url.searchParams)||inherited||stored||'ru';
 let code=requested,pack=null;
 function remember(value){try{localStorage.setItem(key,value)}catch{}}
 function localURL(u,lang=code){
  for(const k of params)u.searchParams.delete(k);
  u.searchParams.set('lang',lang);
  return u;
 }
 function picker(){
  return `<label class="langPick"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M2.5 12h19"/></svg><span aria-hidden="true">${code.toUpperCase()}</span><select aria-label="${tr('Язык')}" title="${tr('Язык')}">${Object.entries(names).map(([id,n])=>`<option value="${id}" lang="${id}" ${code===id?'selected':''}>${n}</option>`).join('')}</select></label>`;
 }
 const inside=()=>parent!==window&&location.pathname.endsWith('deck.html')&&document.referrer&&new URL(document.referrer).origin===location.origin;
 function apply(lang){
  remember(lang);
  if(inside()){
   parent.postMessage({type:'sunspace.cards.language',lang},location.origin);
   return;
  }
  const target=localURL(new URL(location.href),lang);
  target.searchParams.set('v',document.documentElement.dataset.edition||'2');
  location.replace(target.href);
 }
 function choose(value){
  const lang=norm(value);
  if(!lang||lang===code)return;
  const child=document.querySelector('#store>iframe');
  if(child){child.contentWindow.postMessage({type:'sunspace.cards.language',lang},location.origin);return}
  if(typeof active!=='undefined'&&active){
   show(`<h2>${tr('Смена языка')}</h2><p>${tr('Начатая партия будет прервана. Сменить язык?')}</p><button class="primary" id="switchLang">${tr('Сменить язык')}</button><button class="ghost" data-act="close">${tr('Отмена')}</button>`,'languageConfirm');
   document.getElementById('switchLang').onclick=()=>apply(lang);
  }else apply(lang);
 }
 document.addEventListener('change',e=>{
  if(!e.target.matches('.langPick select'))return;
  const choice=e.target.value;e.target.value=code;choose(choice);
 });
 window.addEventListener('message',e=>{
  if(!parents.includes(e.origin)||!['sunspace.cards.language','sunspace.language','sunspace.language.changed'].includes(e.data?.type))return;
  const lang=norm(e.data.lang||e.data.language||e.data.locale||e.data.value);
  if(!lang||lang===code)return;
  if(e.source===document.querySelector('#store>iframe')?.contentWindow&&e.origin===location.origin)apply(lang);
  else if(e.source===parent&&parent!==window)choose(lang);
 });
 function adapt(file,list){
  if(!pack)return list;
  if(file==='figures'||file==='levels'){
   for(const c of list)c.title=tr(c.title);
  }else{
   const rows=pack[file];
   if(!rows||rows.length!==list.length)throw Error('Locale length mismatch '+file);
   list.forEach((c,i)=>{
    if(file==='history')[c.title,c.fact]=rows[i];
    if(file==='numbers')[c.print,c.question,c.options,c.rule,c.hint,c.why]=rows[i];
    if(file==='tarot')[c.ru,c.light,c.shadow]=rows[i];
   });
  }
  return list;
 }
 async function start(){
  if(code!=='ru'){
   const res=await fetch('lang/'+code+'.json');
   if(!res.ok)throw Error('Locale unavailable');
   pack=await res.json();
  }
  document.documentElement.lang=code;
  remember(code);
  const sources=document.body.id==='deckPage'?['core','editions','qr','result','round-ui','numbers','game']:['core','editions','catalog'];
  for(const source of sources){
   const script=document.createElement('script');script.src=source+'.js';script.async=false;script.onerror=failed;document.head.append(script);
  }
 }
 function failed(){const btn=document.createElement('button');btn.className='primary localeRetry';btn.textContent='↻ '+names[code];btn.onclick=()=>location.reload();document.body.replaceChildren(btn)}
 return {start,failed,localURL,picker,adapt,code,tag:tags[code],get:key=>pack?.ui[key]??key};
})();
const tr=CardsLang.get;
CardsLang.start().catch(CardsLang.failed);
