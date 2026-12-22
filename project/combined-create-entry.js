/* 22 Dec: one creation flow. Every link that used to open an older Test setup, Add items, Review or Draft saved screen
   opens the current one instead: Create your test and Add your items (create-test-flow.js) and the test booklet.
   Runs in <head>, before the page draws. */
(() => {
 const page=location.pathname.split('/').pop(),q=new URLSearchParams(location.search);
 const read=(store,key)=>{try{return JSON.parse(store.getItem(key));}catch{return null;}};
 const m=read(localStorage,'cogniaAssessmentTestsV1'),t=m?.tests?.find(x=>x.id===m.active)||m?.tests?.[0];
 const go=(url)=>{document.documentElement.hidden=true;location.replace(url);};
 const create='CAP-T04-Setup.dc.html?create=scratch';
 // Add your items, for the test being worked on. ctx is where its back button goes: a booklet's Add test, or chosen items.
 if(/^CAP-T05-/.test(page)){
  if(!t)return go(create+'&own=1');
  let ctx='';
  if(read(sessionStorage,'capAddTestV1')?.testId===t.id)ctx='add';
  else if(q.get('from')==='items'||sessionStorage.getItem('capFromItemsFlowV1'))ctx='items';
  sessionStorage.removeItem('capFromItemsFlowV1');
  return go(create+'&own=1&resume=1&step=items'+(ctx?'&ctx='+ctx:''));
 }
 if(/^CAP-T04-/.test(page)){
  if(q.has('additionalTest')&&t){sessionStorage.setItem('capAddTestV1',JSON.stringify({back:'CAP-T06-Review.dc.html?stage=details'}));return go(create+'&add=1');}
  if(q.get('create')==='library')return go('CAP-T21-AssessmentLibrary.dc.html');
  if(q.get('own')==='1'||q.has('followup')||(q.get('add')==='1'&&read(sessionStorage,'capAddTestV1')))return;
  q.set('create','scratch');q.set('own','1');q.delete('add');q.delete('additionalTest');
  if(q.has('resume')&&!t)q.delete('resume');
  return go('CAP-T04-Setup.dc.html?'+q);
 }
 if(/^CAP-T06-/.test(page)&&q.get('stage')!=='details'){
  if(!t)return go(create+'&own=1');
  q.set('stage','details');return go(page+'?'+q);}
 if(/^CAP-T07-/.test(page)&&q.get('from')!=='results')return go('CAP-T21-AssessmentLibrary.dc.html?view=mine');
})();
