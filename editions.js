"use strict";
// One URL flag for both the catalog and the inner game. The score store stays shared.
const editions = (() => {
 const root = document.documentElement;
 const valid = value => value === '1' || value === '2';
 const initial = new URL(location.href).searchParams.get('v');
 let current = valid(initial) ? initial : read('edition','1') === '2' ? '2' : '1';
 root.dataset.edition = current;
 function syncAddress() {
  const url = new URL(location.href);
  url.searchParams.set('v',current);
  history.replaceState(history.state,'',url);
 }
 function select(value,notify=true) {
  if (!valid(value)) return;
  current=value;
  root.dataset.edition=value;
  save('edition',value);
  syncAddress();
  for(const b of document.querySelectorAll('[data-version]')) {
   b.setAttribute('aria-pressed',String(b.dataset.version===value));
  }
  if (notify && parent!==window) parent.postMessage({type:'sunspace.cards.version',value},location.origin);
  document.dispatchEvent(new Event('editionchanged'));
 }
 function control(){
  return `<div class="editions" role="group" aria-label="${tr("Версия оформления")}">
   ${['1','2'].map(v=>`<button data-version="${v}" aria-pressed="${current===v}" title="${tr("Версия")} ${v}">V${v}</button>`).join('')}
  </div>`;
 }
 document.addEventListener('click',e=>{
  const v=e.target.closest('[data-version]')?.dataset.version;
  if(v && v!==current) select(v);
 });
 return {control,select,syncAddress,get version(){return current},get second(){return current==='2'}};
})();
