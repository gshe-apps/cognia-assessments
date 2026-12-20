/* Reference layouts for the local draft review, details and assignment journey. */
window.capReferenceEditor=(page,{model,active,save,esc,node,icon})=>{
 page.classList.add('rj-review');const m=model(),t=active(m);if(!t)return;const qs=t.questions||[];let picked=Math.min(Number(new URLSearchParams(location.search).get('question'))||0,Math.max(qs.length-1,0));
 const host=node('<section class="tf-review-editor rj-editor-layout"></section>');page.querySelector('.reviewgrid').before(host);
 const persist=()=>{t.state=t.state||{written:{},edits:{}};t.state.chosen=qs.map(q=>q.id);save(m)};
 const record=q=>{t.state=t.state||{written:{},edits:{}};t.state.edits={...t.state.edits,[q.id]:JSON.parse(JSON.stringify(q))};persist()};
 const kind=q=>q.displayType||({'Text entry':'Short answer','Extended text':'Extended response','Choice':'Multiple choice'}[q.type]||q.type);
 let current;
 function capture(validate=false){if(!current)return true;if(validate&&(!host.querySelector('[data-stem]').value.trim()||[...host.querySelectorAll('[data-option]')].some(e=>!e.value.trim())||Number(host.querySelector('[data-marks]').value)<1||Number(host.querySelector('[data-marks]').value)>100)){host.querySelector('.rj-save-status').textContent='Complete the question and all answer options, and use points from 1 to 100.';return false}const before=JSON.stringify(current);current.stem=host.querySelector('[data-stem]')?.value??current.stem;current.options=[...host.querySelectorAll('[data-option]')].map(e=>e.value);const explanation=host.querySelector('[data-explanation]')?.value||'';if(explanation||current.explanation!=null)current.explanation=explanation;current.marks=Number(host.querySelector('[data-marks]')?.value)||1;if(JSON.stringify(current)!==before)record(current);return true}
 function draw(){const q=qs[picked];current=q;host.innerHTML=`<aside class="tf-review-list"><div class="tf-review-list-header"><h2>Questions (${qs.length})</h2><a class="btn ghost btn-ghost btn-lg" href="${esc(t.page||'CAP-T05-Questions.dc.html')}"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg> Add question</a></div>${qs.map((v,i)=>`<button type="button" class="tf-question-pick" data-pick="${i}" aria-pressed="${picked===i}" draggable="true"><i aria-hidden="true"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="1" /><circle cx="9" cy="5" r="1" /><circle cx="9" cy="19" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="5" r="1" /><circle cx="15" cy="19" r="1" /></svg></i><span>${i+1}</span><div><small>${esc(kind(v))}</small><p>${esc(v.stem)}</p></div><i aria-hidden="true"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg></i></button>`).join('')}</aside><section class="tf-editor card">${q?`<div class="tf-editor-toolbar"><button type="button" data-prev aria-label="Previous question" ${picked===0?'disabled':''}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6" /></svg></button><button type="button" data-next aria-label="Next question" ${picked===qs.length-1?'disabled':''}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg></button><span>Question ${picked+1} of ${qs.length}</span><button type="button" data-duplicate><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>Duplicate</button><button type="button" data-delete ${qs.length===1?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg> &nbsp; Delete</button><label>Question type<select class="select" data-kind aria-label="Question type">${['Multiple choice','Short answer','Extended response','True / False','Order','Match','Fill in the blank'].map(v=>`<option ${kind(q)===v?'selected':''}>${v}</option>`).join('')}</select></label></div><div class="tf-editor-grid"><div><label class="tf-field">Question<textarea class="textarea" data-stem rows="4">${esc(q.stem)}</textarea></label><div class="rj-media-tools"><label class="rj-media-button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg><span>Add image</span><input type="file" accept="image/*" data-image hidden></label><button type="button" data-equation><b><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><path d="M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3" /><path d="M9 11.2h5.7" /></svg></b><span>Add equation</span></button><label class="rj-media-button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" /><path d="M16 9a5 5 0 0 1 0 6" /><path d="M19.364 18.364a9 9 0 0 0 0-12.728" /></svg><span>Add audio</span><input type="file" accept="audio/*" data-audio hidden></label></div><div class="rj-answer-heading">${q.options?.length?'Answer options':'Teacher-scored response'}</div><div class="rj-options">${(q.options||[]).map((v,i)=>`<div class="tf-option-row"><span>${String.fromCharCode(65+i)}</span><input data-option="${i}" aria-label="Answer option ${String.fromCharCode(65+i)}" value="${esc(v)}"><label class="rj-option-image" title="Add image to option"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg><input type="file" accept="image/*" data-option-image="${i}" hidden></label><button type="button" data-remove-option="${i}" aria-label="Remove option ${String.fromCharCode(65+i)}" ${q.options.length<=2?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg></button></div>`).join('')}</div>${q.options?.length?'<button type="button" class="rj-add-option" data-add-option><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg> Add option</button>':'<p class="rj-muted">Students enter a written response. Add the expected answer in the explanation.</p>'}<label class="rj-marks">Points<input type="number" min="1" max="100" data-marks value="${q.marks||1}"></label></div><div class="rj-answer-side"><div class="tf-visual">${q.image?`<img src="${esc(q.image)}" alt="Question illustration">`:q.visual==='quarter'?'<svg viewBox="0 0 100 100" aria-label="One quarter shaded"><path d="M50 50V7A43 43 0 0 1 93 50Z" fill="#bbb"/><circle cx="50" cy="50" r="43" fill="none" stroke="#222"/><path d="M50 7v86M7 50h86" stroke="#222"/></svg>':`<div>${icon('book')}<p>${esc(t.standard||'')}<br>Grade ${esc(t.grade)} ${esc(t.subject)}</p></div>`}</div>${q.audio?`<audio controls src="${esc(q.audio)}"></audio>`:''}${q.options?.length?`<div class="tf-label">Correct answer</div><div class="tf-answer-key tabs-list">${q.options.map((_,i)=>`<button class="tab" type="button" data-answer="${i}" aria-pressed="${q.correct===i}">${String.fromCharCode(65+i)}</button>`).join('')}</div>`:''}<label class="tf-field">Explanation (optional)<textarea class="textarea" data-explanation rows="4">${esc(q.explanation||'')}</textarea></label><button type="button" class="btn solid btn-lg" data-save-question>Save changes</button><p class="rj-save-status" role="status"></p></div></div>`:'<div class="rj-empty">No questions yet. Use Add question to build this test.</div>'}</section>`;
 host.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{capture();picked=Number(b.dataset.pick);draw()});
 if(!q)return;
 host.querySelector('[data-prev]').onclick=()=>{capture();picked--;draw()};host.querySelector('[data-next]').onclick=()=>{capture();picked++;draw()};
 host.querySelector('[data-save-question]').onclick=()=>{if(capture(true))host.querySelector('.rj-save-status').textContent='Changes saved'};
 host.querySelector('[data-delete]').onclick=()=>{qs.splice(picked,1);picked=Math.min(picked,qs.length-1);persist();draw()};
 host.querySelector('[data-duplicate]').onclick=()=>{capture();const copy=JSON.parse(JSON.stringify(q));copy.id='copy-'+Date.now();qs.splice(picked+1,0,copy);t.state.written={...t.state.written,[copy.id]:copy};picked++;persist();draw()};
 host.querySelector('[data-add-option]')?.addEventListener('click',()=>{capture();if(q.options.length<8){q.options.push('');record(q);draw()}});
 host.querySelectorAll('[data-remove-option]').forEach(b=>b.onclick=()=>{capture();const n=Number(b.dataset.removeOption);q.options.splice(n,1);if(q.correct===n)q.correct=0;else if(q.correct>n)q.correct--;record(q);draw()});
 host.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{q.correct=Number(b.dataset.answer);record(q);host.querySelectorAll('[data-answer]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 host.querySelector('[data-kind]').onchange=e=>{capture();const v=e.target.value;q.displayType=v;if(['Multiple choice','True / False'].includes(v)){q.type='Multiple choice';if(!q.options.length){q.options=v==='True / False'?['True','False']:['',''];q.correct=0}}else{q.type=v==='Extended response'?'Extended text':'Text entry';q.options=[];q.correct=null}record(q);draw()};
 host.querySelector('[data-equation]').onclick=()=>{const field=host.querySelector('[data-stem]');field.setRangeText(' [equation] ',field.selectionStart,field.selectionEnd,'select');field.focus();capture()};
 for(const [sel,key]of [['[data-image]','image'],['[data-audio]','audio']])host.querySelector(sel).onchange=e=>{const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{capture();q[key]=reader.result;try{record(q);draw()}catch{host.querySelector('.rj-save-status').textContent='This file is too large for local draft storage.'}};reader.readAsDataURL(f)};
 host.querySelectorAll('[data-option-image]').forEach(input=>input.onchange=e=>{const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{capture();q.optionImages=q.optionImages||{};q.optionImages[input.dataset.optionImage]=reader.result;try{record(q);input.closest('label').style.backgroundImage='url('+reader.result+')';input.closest('label').style.backgroundSize='cover'}catch{host.querySelector('.rj-save-status').textContent='This image is too large for local storage.'}};reader.readAsDataURL(f)});
 host.querySelectorAll('textarea,[data-option],[data-marks]').forEach(e=>e.addEventListener('change',capture));
 let drag;host.querySelectorAll('[data-pick]').forEach(b=>{b.ondragstart=e=>{capture();drag=Number(b.dataset.pick);e.dataTransfer.setData('text/plain',String(drag))};b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const dest=Number(b.dataset.pick);if(drag===undefined)return;qs.splice(dest,0,qs.splice(drag,1)[0]);picked=dest;persist();draw()}});
 }
 draw();page.addEventListener('click',e=>{if(e.target.closest('a'))capture()},true);
};
/* Step 2, Assessment details (10 Nov 2026, Figma 1488:12324): test pills, a test form on the left and the
   assessment settings on the right. Built from the plugin's input, select, textarea, tab, check and btn classes. */
window.capReferenceDetails=(page,{model,active,save,esc,node,libraryPreview=false,insights=null})=>{
 page.classList.add('rj-details','review-booklet');
 const hero=page.querySelector('.tf-hero'),detailsTop=page.querySelector('.tf-top');
 if(detailsTop){const progress=detailsTop.querySelector('.tf-steps');if(progress)hero.append(progress);detailsTop.remove();}
 hero.querySelector(':scope>div>p')?.remove();
 const heroTitle=hero.querySelector('h1');if(heroTitle){heroTitle.textContent=libraryPreview?active(model()).title:'Review test details';const back=node('<a class="btn btn-ghost btn-icon '+(libraryPreview?'':'book-mobile-only')+'" href="'+(libraryPreview?'CAP-T21-AssessmentLibrary.dc.html':'CAP-T05-Questions.dc.html')+'" aria-label="'+(libraryPreview?'Back to tests':'Back to items')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m12 19-7-7 7-7M19 12H5"/></svg></a>');heroTitle.before(back);if(!window.capBookletV2)heroTitle.after(node(libraryPreview?'<span class="text-body-small text-muted-foreground">Test library · Preview</span>':'<span class="badge badge-destructive booklet-work-in-progress">In progress</span>'));}
 const previewId=new URLSearchParams(location.search).get('previewTest'),previewOnly=!!previewId||libraryPreview;
 const m=previewOnly?structuredClone(model()):model();
 /* 18 Dec: a test made in Create test opens in the new booklet too, not only the library preview. */
 /* 18 Dec (designer): every test booklet uses the v2 design. */
const useV2=!!window.capBookletV2;
 if(previewId){m.tests=m.tests.filter(test=>test.id===previewId);m.active=previewId;page.classList.add('booklet-modal-preview');document.documentElement.classList.add('booklet-preview-document');}
 let t=previewOnly?m.tests[0]:active(m);if(!t)return;
 const original=page.querySelector('.reviewgrid aside section'),instructions=original.querySelector('#instructions'),time=original.querySelector('#timeLimit'),reviewed=original.querySelector('#reviewed');
 const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
 const minus=svg('<path d="M5 12h14"/>'),plus=svg('<path d="M5 12h14"/><path d="M12 5v14"/>');
 instructions.remove();

 /* Header actions sit left of Save as draft (teacher-flow-upgrade.js appends that button to the hero). */
 const tools=node('<div class="ad-hero-actions" role="group" aria-label="Assessment actions"><button type="button" class="btn ghost btn-ghost btn-lg rj-bank-reuse" data-bank title="Save this test as ready">Save as ready</button></div>');
 hero.append(tools);
 /* 20 Dec (designer): the v2 booklet has no blue bar at the bottom. Its top right is an icon Save and Assign,
    which go the same way as the bar's Save and Continue did. */
 if(useV2&&!libraryPreview){
  tools.insertAdjacentHTML('beforeend','<button type="button" class="btn btn-ghost bv2-save" data-bv2-save aria-label="Save">'+svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>')+'<span class="bv2-save-label" aria-hidden="true">Save</span></button><button type="button" class="btn" data-bv2-assign>Assign</button>');
  tools.querySelector('[data-bv2-save]').addEventListener('click',e=>{host.rjPersist?.();const b=e.currentTarget;b.lastChild.textContent='Saved';b.setAttribute('aria-label','Saved');setTimeout(()=>{b.lastChild.textContent='Save';b.setAttribute('aria-label','Save');},2000);});
  tools.querySelector('[data-bv2-assign]').addEventListener('click',()=>{host.rjPersist?.();const go=page.querySelector('.tf-bottom a[href*="CAP-T08"], .actionbar a[href*="CAP-T08"]');if(go)go.click();else location.assign('CAP-T08-AudienceDelivery.dc.html');});
 }
 /* 20 Nov: Add another test is an outline button at the far right of the header. (Save as draft moved to the
    floating bar on 23 Nov, see teacher-flow-upgrade.js.) */
 const addBtn=node('<button type="button" class="btn btn-outline btn-lg ad-add-test" aria-haspopup="dialog">Add another test</button>');
 const placeAdd=()=>{if(!libraryPreview&&!addBtn.isConnected)hero.append(addBtn)};
 placeAdd();new MutationObserver(placeAdd).observe(hero,{childList:true});

 const host=node('<section class="ad-layout"><div class="ad-main"></div><div class="ad-settings"></div></section>');
 page.querySelector('.reviewgrid').before(host);
 const main=host.firstElementChild,side=host.lastElementChild;
 let selected=t.id;

 /* 20 Nov (Figma 1929:15618): one centred white card per test. The card shows the assessment title above the test
    name, then its details; a square-pen icon top right reopens the setup modal. A tab rail on the card's right edge
    switches the card between Overview, Items and Settings, and opens Learner preview. A dashed full-width button
    under the cards adds another test. */
 const pencil=svg('<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>');
 const fileText=svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>');
 const settingText={attempts:{'One attempt only':'1','2 attempts':'2','3 attempts':'3'},limit:{'None':'No limit'},questionOrder:{'As created':'Fixed'},optionOrder:{'As created':'Fixed'}};
 const detailsFor=x=>{x.details=x.details||{description:x.description||m.details?.description||'',instructions:m.details?.instructions||instructions.value,resource:x.resource||'',notes:x.notes||'',duration:Number(x.duration)>0?x.duration+' minutes':'None'};return x.details};
 const minutesOf=d=>parseInt(d,10)||0;
 const row=(label,value,icon='')=>`<div class="ad-dl-row"><dt>${icon}${label}</dt><dd${value?'':' class="ad-empty"'}>${value?esc(value):'Not added'}</dd></div>`;
 const previewState={}, itemPage={},behaviorOpen={};
 const settingsMedia=matchMedia('(max-width: 767px)');
 settingsMedia.addEventListener('change',()=>{
  const disclosure=main.querySelector('.book-behavior');
  if(disclosure){disclosure.open=!settingsMedia.matches||!!behaviorOpen[t.id];disclosure.querySelector('summary').tabIndex=settingsMedia.matches?0:-1;}
 });
 const arrowBack=svg('<path d="m12 19-7-7 7-7M19 12H5"/>');
 const arrowNext=svg('<path d="M5 12h14m-7-7 7 7-7 7"/>');
 const tabs=[
  ['overview','Overview',fileText],
  ['settings','Settings',svg('<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1Z"/>')],
  ['items','Items',svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>')],
 ];
 const views={};
 const editLabel={overview:'Edit details',items:'Edit items',settings:'Edit settings'};
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');
 const kindOf=q=>q.displayType||({'Text entry':'Short answer','Extended text':'Extended response','Choice':'Multiple choice'}[q.type]||q.type||'Item');
 const editButton=(x,view)=>previewOnly&&!(libraryPreview&&view==='overview')?'':`<button type="button" class="btn btn-ghost btn-sm" data-edit-details="${esc(x.id)}">${pencil}${editLabel[view]}</button>`;
 const heading=(title)=>`<h3 class="text-heading font-semibold">${title}</h3>`;
 const pageHead=(title,edit='')=>`<div class="book-heading"><div>${heading(title)}</div>${edit}</div>`;
 const suggestedOpen={};
 const targetIcon=svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>');
 const statusIcon=ok=>svg(ok?'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5m0 4h.01"/>');
 function alignment(x){
  const E=window.capItemIntent,raw=x.intent;if(!E||!raw)return null;
  const input=typeof raw==='string'?{text:raw}:raw;
  if(!input.text?.trim()&&!input.goal)return null;
  const inferred=E.interpret(input.text||'',[...(window.capItemBankData?.()||[]),E.testAsItem(x)]);
  const i={...inferred,...input,grade:String(input.grade||inferred.grade||x.grade||''),subject:input.subject||inferred.subject||E.testAsItem(x).subject,purpose:input.purpose||inferred.purpose||'understand'};
  if(!i.goal)return {i};
  const ev=E.evaluateTest(i,x),qs=x.questions||[],matched=new Set(ev.rows.flatMap(r=>r.items||[])),pct=qs.length?Math.round(matched.size*100/qs.length):0;
  const gap=ev.rows.find(r=>r.status==='none')||ev.rows.find(r=>r.status==='limited');
  const off=qs.findIndex((q,k)=>!matched.has(k+1));
  let suggestion;
  if(gap?.area==='Explain comparisons'&&String(x.grade)==='6'&&!qs.some(q=>q.id==='intent-line-comparison')){
   suggestion={id:'intent-line-comparison',stem:'What does 1/4 < 3/4 tell you about the positions of these fractions on a number line? Explain.',type:'Text entry',displayType:'Short answer',standard:'6.NS.C.7a',standards:['6.NS.C.7a'],marks:1,dok:2,options:[],sampleAnswer:'1/4 is to the left of 3/4 on the number line, so 1/4 is smaller.',rationale:'Award 1 point for explaining that 1/4 lies to the left of 3/4 and therefore is smaller.',skills:['Explain comparisons']};
  }else if(gap){
   const bank=(window.capItemBankData?.()||[]).filter(q=>String(q.grade)===i.grade&&q.subject===i.subject&&!qs.some(old=>old.id===q.id||old.stem===q.stem));
   const candidate=bank.find(q=>E.focusOf(q).includes(gap.area)||E.tagQuestion(q,i.goal).includes(gap.area));
   if(candidate)suggestion={id:candidate.id,stem:candidate.stem,type:candidate.type==='Text'?'Text entry':candidate.type,standard:candidate.std,standards:[candidate.std],options:candidate.opts||[],correct:candidate.correct?.[0],correctAnswers:candidate.correct||[],marks:E.points(candidate),dok:E.dok(candidate),rationale:candidate.rationale||candidate.why,skills:E.focusOf(candidate)};
  }
  return {i,ev,matched,pct,gap,off,suggestion};
 }
 const matchSummary=(a,n)=>`<div class="book-intent-match"><div class="book-match-line"><div><strong class="text-heading font-semibold">${a.pct}%</strong> <span class="text-body-small">intent match</span></div><span class="text-body-small text-muted-foreground">${a.matched.size} of ${n} items match</span></div><div class="cap-test-segments" role="img" aria-label="${a.pct}% intent match">${Array.from({length:n},(_,k)=>`<span class="${k<a.matched.size?'is-match':''}"></span>`).join('')}</div></div>`;
 const overviewIntent=(a,qs)=>a?`<div class="separator"></div><section class="book-intent-section"><div class="book-intent-heading"><span class="icon-accent" data-tone="info">${targetIcon}</span><div><h3 class="text-body-base font-semibold">Your intent</h3><p class="text-body-small">${esc(a.i.text||window.capItemIntent.objective(a.i))}</p></div></div>${a.ev?`${matchSummary(a,qs.length)}<div class="book-intent-focus">${a.ev.rows.map(r=>`<div class="book-focus-row"><span class="book-focus-icon ${r.status==='covered'?'is-covered':'is-gap'}">${statusIcon(r.status==='covered')}</span><span class="item-content text-body-small font-semibold">${esc(r.area)}</span><span class="text-body-small text-muted-foreground">${r.status==='covered'?'Covered':r.n?'Limited evidence':'Missing'}</span></div>`).join('')}</div>${a.gap?`<div class="book-gap-alert text-body-small"><span class="book-focus-icon is-gap">${statusIcon(false)}</span><div><strong>${a.gap.n?'Limited coverage':'Missing focus'}</strong><p>${esc(a.gap?.area==='Explain comparisons'?'Add a second item that asks learners to explain a fraction comparison on a number line.':a.ev.gap)}</p></div></div>${a.suggestion?'<button type="button" class="btn" data-book-suggestion>Review suggested item '+arrowNext+'</button>':'<a class="btn btn-outline" href="CAP-T12-QuestionLibrary.dc.html">Browse items '+arrowNext+'</a>'}`:''}`:''}</section>`:'';
 const suggestedPanel=(a)=>{const q=a.suggestion;return `<div class="book-question-scroll book-suggestion"><div class="book-heading"><h3 class="text-heading font-semibold">Suggested item</h3></div><div class="book-intent-heading"><span class="icon-accent" data-tone="info">${targetIcon}</span><div><span class="text-body-small font-semibold">${esc(a.gap.area)}</span><p class="text-body-small text-muted-foreground">${esc(q.standard||'')} ${a.gap.n?' · Limited evidence':' · Missing focus'}</p></div></div><p class="text-body-small">${esc(a.gap?.area==='Explain comparisons'?'Add a second item that asks learners to explain a fraction comparison on a number line.':a.ev.gap)}</p><div class="book-suggestion-preview"><p class="text-body-small text-muted-foreground">${esc(kindOf(q))} · DOK ${q.dok||1} · ${plural(q.marks||1,'point')}</p><h3 class="text-body-base font-semibold">${esc(q.stem)}</h3>${q.id==='intent-line-comparison'?'<div class="book-number-line" role="img" aria-label="Number line from zero to one, marked in quarters"><span>0</span><span>¼</span><span>½</span><span>¾</span><span>1</span></div>':(q.options||[]).map(o=>`<p class="text-body-small">${esc(o)}</p>`).join('')}</div><details class="book-scoring"><summary class="text-body-small font-semibold">Scoring guide</summary><p class="text-body-small">${esc(q.rationale||q.sampleAnswer||'Review the correct response and award the stated points.')}</p></details><p class="text-body-small text-muted-foreground">${a.off>=0?'Replace the off-focus item to keep the same item count, or add this item.':'Add this item to strengthen coverage.'}${previewOnly?' The original test stays unchanged.':''}</p><div class="book-suggestion-actions"><button class="btn btn-outline" data-book-add-suggestion>${a.off>=0?'Add instead':'Add item'}</button>${a.off>=0?`<button class="btn" data-book-replace-suggestion>Replace item ${a.off+1}${previewOnly?' in a copy':''}</button>`:''}</div></div>`;};
 function panel(x,view){
   /* 18 Dec: the library preview uses the booklet from the designer's second mock-ups (booklet-v2.js). */
   if(useV2){const qs=x.questions||[];return window.capBookletV2.panel(view,{x,qs,d:detailsFor(x),a:alignment(x),s:{...(window.capAssessmentSetup?.settingDefaults||{}),...m.settings},esc,index:Math.min(itemPage[x.id]||0,Math.max(qs.length-1,0)),source:m.origin==='builder'?'Your':'Cognia'});}
  const d=detailsFor(x),qs=x.questions||[],a=alignment(x);
  if(view==='items'){
   const index=Math.min(itemPage[x.id]||0,Math.max(qs.length-1,0));
   const list=a?.ev&&qs.length?`<ol class="book-item-list book-intent-list">${qs.map((q,i)=>`<li><button type="button" class="btn btn-ghost item book-item-pick ${a.matched.has(i+1)?'':'is-off-focus'}" data-book-pick="${i}" aria-pressed="${!suggestedOpen[x.id]&&index===i}"><span class="book-item-number text-body-small">${i+1}</span><span class="item-content text-body-small">${esc(q.stem||q.title||'Item')}<span class="text-muted-foreground">${esc(kindOf(q))} · ${plural(q.marks||1,'point')}</span></span><span class="book-focus-icon ${a.matched.has(i+1)?'is-covered':'is-gap'}" title="${a.matched.has(i+1)?'Matches intent':'Off focus'}">${statusIcon(a.matched.has(i+1))}<span class="sr-only">${a.matched.has(i+1)?'Matches intent':'Off focus'}</span></span></button></li>`).join('')}</ol>`:qs.length?`<ol class="book-item-list">${qs.map((q,i)=>`<li><button type="button" class="btn btn-ghost item book-item-pick" draggable="false" title="Drag to reorder. Alt + Up or Down to move with the keyboard." data-book-pick="${i}" aria-pressed="${index===i}"><span class="book-item-grip" aria-hidden="true">${svg('<circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>')}</span><span class="item-content qc-item-text"><span class="ucr-eyebrow text-body-small text-muted-foreground"><span>${esc(q.subject||x.subject||'Mathematics')}</span><span class="ucr-sep" aria-hidden="true"></span><span>${plural(Number(q.marks||1),'point')}</span></span><span class="qc-stem text-body-base font-semibold book-item-name">${esc(q.stem||q.title||'Untitled item')}</span></span></button><button type="button" class="btn btn-ghost btn-icon book-mobile-only book-item-eye" data-book-preview="${i}" aria-label="Preview item ${i+1}" aria-haspopup="dialog">${svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>')}</button></li>`).join('')}</ol>`:'<p class="text-muted-foreground">No items yet. Use Edit items to add questions.</p>';
   return `<div class="book-spread"><section class="book-page book-page-left">${pageHead('Test items',editButton(x,view))}${a?.ev?matchSummary(a,qs.length):''}<p class="book-mobile-only text-body-small text-muted-foreground">${plural(qs.length,'item')}<span class="ucr-sep" aria-hidden="true"></span>${plural(qs.reduce((sum,q)=>sum+Number(q.marks||1),0),'point')}</p><div class="book-list-scroll" tabindex="0" aria-label="Items in this test">${list}</div><div class="book-items-footer text-body-small"><span class="text-muted-foreground">${plural(qs.length,'item')} · ${plural(qs.reduce((sum,q)=>sum+Number(q.marks||1),0),'point')}</span>${a?.suggestion?'<button class="btn btn-ghost btn-sm" data-book-suggestion>Suggested item '+arrowNext+'</button>':'<a class="btn btn-ghost btn-sm" href="CAP-T12-QuestionLibrary.dc.html">Browse items '+arrowNext+'</a>'}</div><div class="card book-mobile-only book-mobile-preview-dock"><button type="button" class="btn btn-outline book-mobile-learner" data-book-full-preview>${svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>')}Learner preview</button></div><span class="sr-only" role="status" data-book-reorder-status></span></section><section class="book-page book-page-right" data-book-item></section></div>`;
  }
  if(view==='settings'){
   const s={...(window.capAssessmentSetup?.settingDefaults||{}),...m.settings};
   const set=k=>k==='calculator'&&s.calculator==='Allowed'?'Allowed, '+(s.calculatorType||'Basic'):settingText[k]?.[s[k]]||s[k];
   const clock=svg('<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'),calculator=svg('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 10h1m3 0h1m3 0h.01M8 14h1m3 0h1m3 0h.01M8 18h1m3 0h1m3 0h.01"/>'),timer=svg('<path d="M5 2h14M5 22h14M7 2v4l10 12v4M17 2v4L7 18v4"/>'),shuffle=svg('<path d="m18 14 4 4-4 4m0-20 4 4-4 4M2 18h3c6 0 8-12 14-12h3M2 6h3c6 0 8 12 14 12h3"/>');
   const glyphs=[clock,calculator,timer,svg('<path d="M4 20h16M7 16v-5m5 5V5m5 11V8"/>')];
   const configs=[['attempts','Attempts',['One attempt only','2 attempts','3 attempts']],['calculator','Calculator',['Not allowed','Allowed']],['limit','Timer',['None','5 minutes','10 minutes','15 minutes','20 minutes']],['results','Display scores',['After submission','After all sessions close','Do not show']]];
   const access=configs.map(([key,label,options],i)=>`<div class="item item-muted cap-page-setting-tile"><span class="icon-accent cap-test-setup-icon" data-tone="info">${glyphs[i]}</span><div class="item-content"><span class="label">${label}</span><span class="item-description">${esc(key==='attempts'?set(key)+' attempt'+(set(key)==='1'?'':'s'):set(key))}</span></div>${svg('<path d="m6 9 6 6 6-6"/>')}<select class="select" aria-label="${label}" data-book-setting="${key}">${options.map(v=>`<option ${s[key]===v?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`).join('');
   const behavior=[['questionOrder','Randomize items','Shuffle','As created'],['optionOrder','Shuffle answer options','Shuffle','As created'],['notes','Notes allowed','Allowed','Not allowed']].map(([key,label,on,off])=>`<div class="item"><span class="icon-accent cap-test-setup-icon">${key==='notes'?pencil:key==='questionOrder'?shuffle:tabs[0][2]}</span><span class="item-content label">${label}</span><button type="button" class="switch" role="switch" aria-label="${label}" aria-checked="${s[key]===on}" data-book-toggle="${key}" data-on="${on}" data-off="${off}"></button></div>`).join('');
   const tools=[['Item order',set('questionOrder'),shuffle],['Answer choice order',set('optionOrder'),tabs.find(([key])=>key==='items')[2]],['Calculator',set('calculator'),calculator],['Notes',set('notes'),pencil],['Resource link',d.resource||'None',fileText]].map(([label,value,graphic])=>`<div class="item">${graphic}<span class="item-content text-body-small font-semibold">${label}</span><span class="badge ${value==='Fixed'?'badge-theme-light':'badge-secondary'}">${esc(value||'None')}</span></div>`).join('');
   const experience=`Learners will take ${s.limit==='None'?'a test without a time limit':'a '+s.limit.replace(' minutes','-minute')+' test'} with ${set('attempts')} attempt${set('attempts')==='1'?'':'s'}. Items will be ${s.questionOrder==='Shuffle'?'randomized':'in a fixed order'} and answer choices will be ${s.optionOrder==='Shuffle'?'shuffled':'in a fixed order'}, ${s.calculator==='Allowed'?'with':'without'} a calculator. ${s.results==='Do not show'?'Scores will not be shown.':'Scores will be shown '+s.results.toLowerCase()+'.'}`;
   return `<div class="book-spread book-settings"><section class="book-page">${pageHead('Settings')}<h4 class="text-body-small font-semibold">Test access</h4><div class="cap-page-settings-grid">${access}</div><div class="separator book-settings-divider" role="separator" aria-orientation="horizontal"></div><details class="book-behavior" ${!matchMedia('(max-width: 767px)').matches||behaviorOpen[x.id]?'open':''}><summary class="btn btn-ghost book-behavior-trigger"><span class="text-body-small font-semibold">Test behavior</span>${svg('<path d="m6 9 6 6 6-6"/>')}</summary><div class="item-group">${behavior}</div></details></section><section class="book-page"><div class="book-heading"><h3 class="text-body-base font-semibold">Order and tools</h3>${editButton(x,view)}</div><div class="item-group item-group-divided">${tools}</div><section class="card book-experience-card"><div class="card-content book-experience"><div><h4 class="text-body-base font-semibold">Current experience</h4><p class="text-body-small">${esc(experience)}</p></div></div></section></section></div>`;
  }
  const points=qs.reduce((sum,q)=>sum+Number(q.marks||1),0);
  const stds=[...new Set([...(d.standards||[]),x.standard,...qs.flatMap(q=>q.standards||[q.standard])].filter(Boolean))].join(', ');
  const levels=[...new Set(qs.map(q=>Number(q.dok||window.capItemIntent?.qDok(q)||1)))].sort((a,b)=>a-b);
  const dok=levels.length?(levels.length>1?levels[0]+'–'+levels.at(-1):levels[0]):'Not set';
  return `<div class="book-overview-layout"><div class="book-intent-heading"><span class="icon-accent" data-tone="info">${fileText}</span><div><h2 class="text-heading font-semibold">Test overview</h2>${!libraryPreview?`<p class="text-body-base font-semibold">${esc(x.title)}</p>`:''}<p class="text-body-small text-muted-foreground">${[x.grade?'Grade '+x.grade:'',x.subject,stds].filter(Boolean).map(esc).join(' · ')}</p></div>${previewOnly?'':editButton(x,view)}</div>
   ${!a&&d.description?`<p class="text-body-small">${esc(d.description)}</p>`:''}
   <div class="book-overview-metrics"><div><strong class="text-heading font-semibold">${qs.length}</strong><span class="text-body-small text-muted-foreground">Items</span></div><div><strong class="text-heading font-semibold">${points}</strong><span class="text-body-small text-muted-foreground">Total points</span></div><div><strong class="text-heading font-semibold">${esc(dok)}</strong><span class="text-body-small text-muted-foreground">DOK</span></div></div>${overviewIntent(a,qs)}</div>`;
 }
 function card(x){
  const id=esc(x.id),view=views[x.id]||'overview';
  return `<div class="ad-test-item book-stage" data-test="${id}" data-view="${view}">
   <article class="card ad-test-card book-shell" aria-label="${esc(x.title)}" data-view="${view}">
    <div class="ad-card-panel" role="tabpanel" id="ad-panel-${id}" aria-labelledby="ad-tab-${id}-${view}" data-view="${view}"></div>
   </article>
   <div class="ad-test-tabs" role="tablist" aria-orientation="vertical" aria-label="${esc(x.title)} sections">${tabs.map(([key,label,graphic])=>`<span class="tooltip-wrap"><button type="button" role="tab" class="btn btn-icon btn-ghost ad-test-tab" id="ad-tab-${id}-${key}" data-view-tab="${key}" aria-controls="ad-panel-${id}" aria-label="${label}" aria-selected="${view===key}" tabindex="${view===key?0:-1}">${graphic}</button><span class="tooltip" role="tooltip">${label}</span></span>`).join('')}</div></div>`;
 }
 function fill(item,x,view){
  const shell=item.querySelector('.book-shell'),panelEl=item.querySelector('.ad-card-panel');
  item.dataset.view=shell.dataset.view=panelEl.dataset.view=view;
  item.querySelector('[role="tablist"]').setAttribute('aria-orientation',matchMedia('(max-width: 767px)').matches?'horizontal':'vertical');
  panelEl.setAttribute('aria-labelledby',`ad-tab-${x.id}-${view}`);
  panelEl.innerHTML=panel(x,view);
  item.querySelectorAll('[data-view-tab]').forEach(button=>{
   const selected=button.dataset.viewTab===view;
   button.setAttribute('aria-selected',String(selected));
   button.tabIndex=selected?0:-1;
  });
  const behavior=item.querySelector('.book-behavior');
  if(behavior){
   behavior.querySelector('summary').tabIndex=settingsMedia.matches?0:-1;
   behavior.ontoggle=()=>{if(!behavior.isConnected)return;if(settingsMedia.matches)behaviorOpen[x.id]=behavior.open;else if(!behavior.open)behavior.open=true;};
  }
  if(previewOnly)item.querySelectorAll('[data-book-setting],[data-book-toggle]').forEach(control=>control.disabled=true);
  if(view==='items')drawItem(item,x);
 }
 function drawItem(item,x){
   if(useV2){const p=item.querySelector('.ad-card-panel'),had=document.activeElement?.closest?.('[data-book-pick]');p.innerHTML=panel(x,'items');if(had)(item.querySelector('.bv2-q.is-on')||item.querySelector('[data-book-pick]'))?.focus({preventScroll:true});return;}
  const qs=x.questions||[],index=Math.min(itemPage[x.id]||0,Math.max(qs.length-1,0));
  const target=item.querySelector('[data-book-item]');
  const a=alignment(x);if(a?.suggestion&&suggestedOpen[x.id]!==false){suggestedOpen[x.id]=true;target.innerHTML=suggestedPanel(a);item.querySelectorAll('[data-book-pick]').forEach(b=>b.setAttribute('aria-pressed','false'));return;}
  item.querySelectorAll('[data-book-pick]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.bookPick)===index)));
  target.innerHTML=qs.length?`<div class="book-question-scroll"><div class="book-heading"><h3 class="text-body-small font-semibold book-context">Item preview</h3><button type="button" class="btn btn-ghost btn-sm" data-book-full-preview>${svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>')}Learner preview</button></div>${window.capReviewItem(qs[index])}</div>`:'<p class="text-muted-foreground">The item preview will appear here.</p>';
  target.querySelector('.book-question-scroll')?.setAttribute('tabindex','0');
 }
 function openItemPreview(item,x,index,trigger){
  const q=x.questions?.[index];if(!q)return;
  itemPage[x.id]=index;drawItem(item,x);
  const dialog=document.createElement('dialog');
  dialog.className='dialog book-item-modal';
  dialog.setAttribute('aria-label','Item preview');
  dialog.innerHTML=`<div class="dialog-header"><h2 class="dialog-title">Item preview</h2><button type="button" class="btn btn-ghost btn-icon" data-preview-close aria-label="Close item preview">${svg('<path d="m6 6 12 12M18 6 6 18"/>')}</button></div><div class="dialog-body">${window.capReviewItem(q)}</div>`;
  const close=()=>dialog.close();
  dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});},{once:true});
  dialog.addEventListener('click',e=>{
   if(e.target===dialog||e.target.closest('[data-preview-close]'))close();

  });
  page.append(dialog);dialog.showModal();
 }
 /* One continuous leaf avoids seams between independently painted strips.
    Both faces, the stationary pages and the rail share one animation clock. */
 function turnPage(item,x,from,to){
  const shell=item.querySelector('.book-shell'),rail=item.querySelector('.ad-test-tabs');
  const order=tabs.map(([key])=>key),forward=order.indexOf(to)>order.indexOf(from);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){fill(item,x,to);return;}
  if(matchMedia('(max-width: 767px)').matches){
   fill(item,x,to);
   shell.animate([{opacity:0},{opacity:1}],{duration:180});
   return;
  }
  const snapshot=()=>{
   const rect=shell.getBoundingClientRect(),stage=item.getBoundingClientRect();
   const cover=!(useV2)&&shell.dataset.view==='overview',w=rect.width/(cover?1:2);
   const copy=shell.cloneNode(true);
   copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
   copy.querySelectorAll('audio,video').forEach(el=>el.removeAttribute('autoplay'));
   const scroll=[...shell.querySelectorAll('*')].map(el=>el.scrollTop);
   return {copy,scroll,cover,w,spine:rect.right-stage.left-w,right:rect.right-stage.left};
  };
  const old=snapshot();
  fill(item,x,to);
  const next=snapshot(),cover=old.cover||next.cover;
  const root=document.createElement('div');
  root.className='ad-curl';root.inert=true;root.setAttribute('aria-hidden','true');
  Object.assign(root.style,{left:next.spine+'px',top:shell.offsetTop+'px',width:next.w+'px',height:shell.offsetHeight+'px'});
  item.append(root);
  const animations=[],duration=cover?780:620;
  const animate=(el,frames)=>animations.push(el.animate(frames,{duration,easing:'ease-in-out',fill:'both'}));
  const page=(data,right,moving)=>{
   if(data.cover&&!right)return;
   const half=document.createElement('div'),copy=data.copy.cloneNode(true);
   half.className='book-leaf';
   half.dataset.side=right?'right':'left';
   if(data.cover)half.classList.add('book-leaf-cover');
   Object.assign(half.style,{left:right?'0':'-100%',transformOrigin:right?'left center':'right center',zIndex:moving?2:1});
   Object.assign(copy.style,{position:'absolute',left:right&&!data.cover?'-100%':'0',width:data.cover?'100%':'200%',maxWidth:'none',height:'100%',boxShadow:'none'});
   half.append(copy);root.append(half);
   copy.querySelectorAll('*').forEach((el,i)=>{if(data.scroll[i])el.scrollTop=data.scroll[i];});
   if(moving){
    const angle=right?-180:180;
    const flat={transform:'rotateY(0deg)'},turned={transform:'rotateY('+angle+'deg)'};
    animate(half,data===old?[flat,turned]:[turned,flat]);
    // Bend the free edge and roll light across it without slicing the artwork.
    const side=right?'Right':'Left',shade=document.createElement('span');
    shade.className='book-bend';half.append(shade);
    const bow={['borderTop'+side+'Radius']:cover?'68% 9%':'56% 6%',
               ['borderBottom'+side+'Radius']:cover?'56% 6%':'46% 4%'};
    animate(half,[{}, {...bow,offset:.32}, {...bow,offset:.68}, {}]);
    animate(shade,[{opacity:0},{opacity:1,offset:.38},{opacity:1,offset:.62},{opacity:0}]);
   }
   if(to==='preview'&&data===next){
    copy.querySelector('.ad-card-panel').style.opacity=0;
   }else if(!data.cover&&!(moving&&data===old)){
    animate(copy.querySelector('.ad-card-panel'),data===old?
     [{opacity:1},{opacity:1,offset:.45},{opacity:0,offset:.78},{opacity:0}]:
     [{opacity:0},{opacity:0,offset:.78},{opacity:1}]);
   }
  };
  page(old,!forward,false);page(next,forward,false);
  page(old,forward,true);page(next,!forward,true);
  if(to==='preview'){
   // Reveal the learner content on a single surface, never across two clips.
   const spread=next.copy;
   Object.assign(spread.style,{position:'absolute',left:'-100%',width:'200%',maxWidth:'none',height:'100%',zIndex:3,boxShadow:'none'});
   root.append(spread);
   animate(spread,[{opacity:0},{opacity:0,offset:.88},{opacity:1}]);
  }
  animate(root,[{transform:'translateX('+(old.spine-next.spine)+'px) scaleX('+(old.w/next.w)+')'},{transform:'none'}]);
  animate(rail,[{transform:'translateX('+(old.right-next.right)+'px)'},{transform:'none'}]);
  shell.inert=true;
  shell.style.visibility='hidden';
  shell.style.opacity='0';
  const finish=()=>{
   window.removeEventListener('resize',finish);
   animations.forEach(a=>a.cancel());
   shell.inert=false;
   shell.style.opacity='';shell.style.visibility='';root.remove();
   const pending=item.pendingView;
   item.pendingView=null;
   if(pending&&item.isConnected)pending();
  };
  window.addEventListener('resize',finish,{once:true});
  animations.at(-1).onfinish=finish;
 }
 function syncDelivery(){
  if(previewOnly)return;
  time.value=m.settings?.limit||'5 minutes';
  const delivery=JSON.parse(localStorage.getItem('cogniaDeliverySessions')||'null');if(delivery){delivery.time=time.value;delivery.attempts=m.settings?.attempts==='2 attempts'?'2':m.settings?.attempts==='3 attempts'?'3':'1';localStorage.setItem('cogniaDeliverySessions',JSON.stringify(delivery))}
 }
 function openSetup(trigger,{initial,heading,submitLabel,showSettings,showAssessmentTitle,expandSettings,onDelete,onSubmit}){
  const api=window.capAssessmentSetup;if(!api)return;persist();let done=false;
  const setup=api.create({host:page.closest('.theme-assessments')||document.body,initial,heading,submitLabel,showSettings,showAssessmentTitle,
   onDelete:onDelete&&(()=>{done=true;onDelete()}),
   onSubmit(details){done=true;onSubmit(details,api)},
   onClose(){setup.remove();if(!done)(trigger.isConnected?trigger:addBtn)?.focus()}});
  setup.open(initial,{expandSettings});
 }
 const persist=(syncTitle=true)=>{
  if(previewOnly)return;
  if(syncTitle)m.title=model().title||m.title;
  m.settings=m.settings||{};
  m.tests.forEach(x=>{const d=detailsFor(x);d.instructions=instructions.value});
  m.details={...m.details,instructions:instructions.value};
  syncDelivery();save(m);
  page.querySelector('[data-tf-summary-title]')?.replaceChildren(document.createTextNode(m.title));
 };
 host.rjPersist=persist;

 function draw(){
  t=m.tests.find(x=>x.id===selected)||m.tests[0];
  side.remove();host.querySelector('.ad-settings-title')?.remove();
  /* 20 Nov: tests sit in a deck. The chosen test is the front card with its tabs; up to two others peek out
     behind it (no tabs) and can be clicked. Under the card, chevrons either side of the test name and
     "1 of 3" step through the tests. */
  const at=Math.max(0,m.tests.indexOf(t)),count=m.tests.length,behind=[1,2].filter(k=>k<count).map(k=>m.tests[(at+k)%count]);
  const chevron=d=>svg(`<path d="${d}"/>`);
  /* 20 Dec (designer, option A): the tests are numbered chips in the page title row, next to Save. The chosen test
     is a black square; hovering a number names the test. More than ten fold into a "+n more" menu. */
  if(useV2){
   const canAdd=!libraryPreview&&!/[?&]journey=overview/.test(location.search),MAX=10;
   let shown=m.tests.slice(0,MAX);if(!shown.includes(t))shown=[...m.tests.slice(0,MAX-1),t];
   const rest=m.tests.filter(x=>!shown.includes(x));
   const ptsOf=x=>(x.questions||[]).reduce((n,q)=>n+Number(q.marks||1),0);
   const chip=x=>{const n=m.tests.indexOf(x)+1,q=(x.questions||[]).length;return `<span class="tooltip-wrap"><button type="button" class="bv2-tchip text-body-base font-semibold" data-bv2-tab="${esc(x.id)}" aria-pressed="${x===t}" aria-label="Test ${n}: ${esc(x.title||'Test')}">${n}</button><span class="tooltip bv2-tchip-tip" role="tooltip"><span>${n}</span><span class="bv2-sep">${esc(x.title||'Test')}</span><span class="bv2-sep">${plural(q,'item')}</span><span class="bv2-sep">${ptsOf(x)} pts</span></span></span>`;};
   hero.querySelector('.bv2-tchips')?.remove();
   if(m.tests.length>1||canAdd){
    const group=node(`<div class="bv2-tchips${m.tests.length>1?'':' is-single'}" role="group" aria-label="Tests in this assessment">${m.tests.length>1?shown.map(chip).join(''):''}${rest.length?`<div class="bv2-tmore"><button type="button" class="btn btn-ghost btn-sm" aria-haspopup="menu" aria-expanded="false" data-bv2-more>+${rest.length} more</button><div class="menu bv2-tmenu" role="menu" hidden>${rest.map(x=>`<button type="button" class="menu-item" role="menuitem" data-bv2-tab="${esc(x.id)}">${m.tests.indexOf(x)+1}. ${esc(x.title||'Test')}</button>`).join('')}</div></div>`:''}${canAdd?`<button type="button" class="btn btn-secondary btn-sm" data-bv2-addtest aria-haspopup="dialog">${svg('<path d="M5 12h14"/><path d="M12 5v14"/>')}Add test</button>`:''}</div>`);
    const anchor=hero.querySelector('.tests-detail-actions, .ad-hero-actions');anchor?anchor.before(group):hero.append(group);
    group.querySelectorAll('[data-bv2-tab]').forEach(b=>b.onclick=()=>{const id=b.dataset.bv2Tab;if(id===t.id)return;m.title=model().title||m.title;selected=id;m.active=id;save(m);draw();hero.querySelector(`.bv2-tchip[data-bv2-tab="${CSS.escape(id)}"]`)?.focus();});
    const more=group.querySelector('[data-bv2-more]');if(more)more.onclick=()=>{const menu=more.nextElementSibling,open=menu.hidden;menu.hidden=!open;more.setAttribute('aria-expanded',String(open));if(open)menu.querySelector('button')?.focus();};
    const add=group.querySelector('[data-bv2-addtest]');if(add)add.onclick=()=>addBtn.click();
   }
   main.innerHTML=`<div class="ad-test-stack ad-deck">${card(t)}</div>`;
  }else
  main.innerHTML=`<div class="ad-test-stack ad-deck">${card(t).replace('<article',behind.map((x,n)=>`<div role="button" tabindex="0" class="ad-deck-behind" style="--ad-depth:${n+1}" data-deck-show="${esc(x.id)}" aria-label="Show ${esc(x.title)}"><div class="book-behind-content" inert aria-hidden="true">${panel(x,'overview').replace(editButton(x,'overview'),'')}</div></div>`).reverse().join('')+'<article')}`
   +(count>1?`<nav class="ad-test-pager" aria-label="Tests in this assessment"><button type="button" class="btn btn-ghost btn-icon" data-deck-go="-1" aria-label="Previous test">${chevron('m15 18-6-6 6-6')}</button><span class="ad-test-pager-count" aria-live="polite" aria-label="Test ${at+1} of ${count}: ${esc(t.title)}">${at+1} of ${count}</span><button type="button" class="btn btn-ghost btn-icon" data-deck-go="1" aria-label="Next test">${chevron('m9 18 6-6-6-6')}</button></nav>`:'')+`</div>`;
  /* Shuffle (20 Nov): the chosen card slides out from the fan to the left, lifts over the deck and settles in
     front, while the old front card tips right and sinks into the fan. Fan positions match the CSS. */
  const fanAt=d=>`translateX(${-32*d}px) rotate(${-5*d}deg)`;
  const showTest=(id,dir)=>{if(id===t.id)return;
   const oldId=t.id,depth={},oldCard=main.querySelector('.ad-test-card[data-view="overview"]')?.cloneNode(true);main.querySelectorAll('[data-deck-show]').forEach(b=>depth[b.dataset.deckShow]=Number(b.style.getPropertyValue('--ad-depth')));
   main.querySelector('.ad-curl')?._stop?.();
   m.title=model().title||m.title;selected=id;m.active=id;save(m);draw();
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const front=main.querySelector('.ad-test-card'),tabsEl=main.querySelector('.ad-test-tabs'),sunk=main.querySelector(`[data-deck-show="${CSS.escape(oldId)}"]`);
   if(!oldCard||!front?.animate||views[id]&&views[id]!=='overview')return;
   const from=depth[id]||2,ease='cubic-bezier(.3,.7,.3,1)',timing={duration:650,easing:'linear'};
   front.animate([
    {transform:fanAt(from),zIndex:0,opacity:depth[id]?1:0,easing:ease},
    {offset:.45,transform:`translateX(${-32*from-240}px) translateY(-16px) rotate(${-5*from-6}deg)`,zIndex:0,opacity:1,easing:ease},
    {offset:.46,zIndex:20,easing:ease},
    {transform:'none',zIndex:20}],timing);
   /* The old front keeps its content while it sinks, then hands over to the plain card in the fan. */
   const rest=sunk?getComputedStyle(sunk).transform:fanAt(2);
   if(oldCard){
    oldCard.classList.add('ad-deck-ghost');oldCard.inert=true;oldCard.setAttribute('aria-hidden','true');oldCard.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
    Object.assign(oldCard.style,{position:'absolute',left:front.offsetLeft+'px',top:front.offsetTop+'px',width:front.offsetWidth+'px',height:front.offsetHeight+'px',margin:0,transformOrigin:'bottom center',pointerEvents:'none'});
    front.before(oldCard);
    oldCard.animate([
     {transform:'none',zIndex:20,opacity:1,easing:ease},
     {offset:.45,transform:'translateX(48px) translateY(10px) rotate(4deg)',zIndex:20,opacity:1,easing:ease},
     {offset:.46,zIndex:0,easing:ease},
     {offset:.8,opacity:1,easing:ease},
     {transform:rest,zIndex:0,opacity:0}],timing).onfinish=()=>oldCard.remove();
    sunk?.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:650});
   }
   tabsEl?.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:650});
  };
  main.querySelectorAll('[data-deck-show]').forEach(b=>{
   b.onclick=()=>showTest(b.dataset.deckShow,1);
   b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showTest(b.dataset.deckShow,1);main.querySelector('[data-view-tab="overview"]')?.focus({preventScroll:true});}};
  });
  main.querySelectorAll('[data-deck-go]').forEach(b=>b.onclick=()=>{const d=Number(b.dataset.deckGo);showTest(m.tests[(at+d+count)%count].id,d);main.querySelector(`[data-deck-go="${d}"]`)?.focus()});
  const item=main.querySelector('.book-stage');
  const selectView=to=>{
   if(item.querySelector(".ad-curl")){item.pendingView=()=>selectView(to);return;}
   const from=views[t.id]||'overview';
   if(from===to)return;
   views[t.id]=to;
   turnPage(item,t,from,to);
   item.querySelector('[data-view-tab="'+to+'"]').focus({preventScroll:true});
  };
  let dragged=null,dropIndex=null,dragImage=null,dragLayout=null;
  const clearDrop=()=>{item.querySelectorAll('[data-book-pick]').forEach(el=>{el.style.transform='';el.parentElement.style.removeProperty('--book-row-shift');el.classList.remove('book-drag-shift');});dragLayout=null;item.querySelector('.book-insertion-line')?.remove();item.querySelector('.book-drag-source')?.classList.remove('book-drag-source');dragImage?.remove();dragImage=null;dropIndex=null;};
  const markDrop=(list,y)=>{
   if(!dragLayout)return;
   const rows=[...list.querySelectorAll('[data-book-pick]')],bounds=list.getBoundingClientRect();
   const local=y-bounds.top+list.scrollTop;
   let index=dragLayout.rows.findIndex(row=>local<row.top+row.height/2);
   if(index<0)index=rows.length;
   dropIndex=index;
   const to=index>dragged?index-1:index,order=rows.map((_,i)=>i);
   order.splice(dragged,1);order.splice(to,0,dragged);
   let cursor=dragLayout.rows[0].top,gapTop=cursor;
   order.forEach(i=>{
    if(i===dragged)gapTop=cursor;
    else {rows[i].classList.add('book-drag-shift');rows[i].style.transform='translateY('+(cursor-dragLayout.rows[i].top)+'px)';rows[i].parentElement.style.setProperty('--book-row-shift',rows[i].style.transform);}
    cursor+=dragLayout.rows[i].height+dragLayout.gap;
   });
   let line=list.querySelector('.book-insertion-line');
   if(!line){line=document.createElement('div');line.className='separator book-insertion-line';line.setAttribute('aria-hidden','true');list.append(line);}
   line.style.transform='translateY('+(gapTop-dragLayout.gap/2)+'px)';
  };
  const reorder=(from,to,previousPositions)=>{
   const qs=t.questions||[];
   if(from===to||from<0||to<0||from>=qs.length||to>=qs.length)return;
   const positions=previousPositions||new Map(qs.map((q,i)=>[q,item.querySelector('[data-book-pick="'+i+'"]').getBoundingClientRect()]));
   const selected=qs[itemPage[t.id]||0],scroll=item.querySelector('.book-list-scroll')?.scrollTop||0;
   const [moved]=qs.splice(from,1);qs.splice(to,0,moved);
   itemPage[t.id]=Math.max(0,qs.indexOf(selected));
   delete previewState[t.id];
   persist();fill(item,t,'items');
   item.querySelector('.book-list-scroll').scrollTop=scroll;
   item.querySelector('[data-book-pick="'+to+'"]').focus({preventScroll:true});
   item.querySelector('[data-book-pick="'+to+'"]').scrollIntoView({block:'nearest',container:'nearest'});
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)qs.forEach((q,i)=>{
    const row=item.querySelector('[data-book-pick="'+i+'"]'),before=positions.get(q),after=row.getBoundingClientRect();
    row.animate([{transform:'translateY('+(before.top-after.top)+'px)'},{transform:'translateY(0)'}],{duration:280,easing:'ease-in-out'});
   });
   const status=item.querySelector('[data-book-reorder-status]');
   status.textContent='Item moved to position '+(to+1)+' of '+qs.length+'.';
  };
  let pointer=null,suppressClick=false;
  const cancelDrag=()=>{pointer=null;dragged=null;clearDrop();};
  item.ondragstart=event=>event.preventDefault();
  item.onpointerdown=event=>{
   if(previewOnly)return;
   const pick=event.target.closest('[data-book-pick]');
   if(!pick||event.button!==0||item.querySelector('.ad-curl'))return;
   pointer={id:event.pointerId,x:event.clientX,y:event.clientY,pick,rect:pick.getBoundingClientRect()};
  };
  item.onpointermove=event=>{
   if(!pointer||pointer.id!==event.pointerId)return;
   const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
   if(dragged===null&&Math.hypot(dx,dy)<6)return;
   event.preventDefault();
   if(dragged===null){
    item.setPointerCapture(event.pointerId);
    const {pick,rect}=pointer;dragged=Number(pick.dataset.bookPick);
    const list=item.querySelector('.book-list-scroll'),bounds=list.getBoundingClientRect();
    const layout=[...list.querySelectorAll('[data-book-pick]')].map(row=>{const r=row.getBoundingClientRect();return {top:r.top-bounds.top+list.scrollTop,height:r.height};});
    dragLayout={rows:layout,gap:layout.length>1?layout[1].top-layout[0].top-layout[0].height:8};
    dragImage=pick.cloneNode(true);dragImage.removeAttribute('data-book-pick');dragImage.removeAttribute('title');dragImage.classList.add('book-drag-ghost','card');dragImage.inert=true;dragImage.setAttribute('aria-hidden','true');
    Object.assign(dragImage.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',padding:getComputedStyle(pick).padding,gap:getComputedStyle(pick).gap,flexDirection:'row'});
    item.append(dragImage);pick.classList.add('book-drag-source');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)dragImage.animate([{scale:'1',rotate:'0deg'},{scale:'1.025',rotate:'-2deg'}],{duration:180,easing:'ease-out',fill:'forwards'});
   }
   dragImage.style.transform='translate('+dx+'px,'+(dy-8)+'px)';
   const list=item.querySelector('.book-list-scroll'),rect=list.getBoundingClientRect();
   if(event.clientY<rect.top+32)list.scrollTop-=12;
   else if(event.clientY>rect.bottom-32)list.scrollTop+=12;
   markDrop(list,event.clientY);
  };
  item.onpointerup=event=>{
   if(!pointer||pointer.id!==event.pointerId)return;
   if(dragged===null){pointer=null;return;}
   event.preventDefault();suppressClick=true;
   const list=item.querySelector('.book-list-scroll'),bounds=list.getBoundingClientRect(),inside=event.clientX>=bounds.left&&event.clientX<=bounds.right&&event.clientY>=bounds.top&&event.clientY<=bounds.bottom;
   markDrop(list,event.clientY);
   const from=dragged,to=dropIndex>from?dropIndex-1:dropIndex;
   const positions=new Map(t.questions.map((q,i)=>[q,i===from?dragImage.getBoundingClientRect():item.querySelector('[data-book-pick="'+i+'"]').getBoundingClientRect()]));
   cancelDrag();item.releasePointerCapture(event.pointerId);
   if(inside)reorder(from,to,positions);
   setTimeout(()=>{suppressClick=false;},0);
  };
  item.onpointercancel=cancelDrag;
  item.onlostpointercapture=cancelDrag;
  item.onkeydown=event=>{
   if(event.key==='Escape'&&pointer){cancelDrag();event.preventDefault();return;}
   const pick=event.target.closest('[data-book-pick]');
   if(!previewOnly&&pick&&event.altKey&&['ArrowUp','ArrowDown'].includes(event.key)){
    event.preventDefault();const from=Number(pick.dataset.bookPick);
    reorder(from,from+(event.key==='ArrowUp'?-1:1));
   }
  };
  item.onclick=event=>{
   if(suppressClick){event.preventDefault();return;}
   const suggestionButton=event.target.closest('[data-book-suggestion]');if(suggestionButton){suggestedOpen[t.id]=true;if(views[t.id]==='items')drawItem(item,t);else selectView('items');return;}
   const applySuggestion=event.target.closest('[data-book-add-suggestion],[data-book-replace-suggestion]');if(applySuggestion){const a=alignment(t);if(!a?.suggestion)return;const replace=applySuggestion.hasAttribute('data-book-replace-suggestion')&&a.off>=0;const q=structuredClone(a.suggestion),questions=structuredClone(t.questions||[]);if(replace)questions.splice(a.off,1,q);else questions.push(q);if(previewOnly){const id='test-'+Date.now(),copy={...structuredClone(t),id,title:t.title+' (copy)',questions,readOnly:false,libraryForm:undefined,banked:false,origin:'builder',page:t.page||'CAP-T05-Questions.dc.html',state:{chosen:questions.map(q=>q.id),written:Object.fromEntries(questions.map(q=>[q.id,q])),edits:{}}};window.capPreserveAssessment?.();localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify({title:copy.title,active:id,tests:[copy],settings:m.settings,origin:'builder'}));localStorage.removeItem('cogniaDeliverySessions');if(window.capAssessmentSetup)sessionStorage.setItem('capCreateConfirmed:'+id,window.capAssessmentSetup.signature({...copy,title:copy.title}));location.href='CAP-T06-Review.dc.html?stage=details';return;}t.questions=questions;t.state={...t.state,chosen:questions.map(q=>q.id),written:{...t.state?.written,[q.id]:q}};suggestedOpen[t.id]=false;itemPage[t.id]=replace?a.off:questions.length-1;persist();fill(item,t,'items');return;}
   const tab=event.target.closest('[data-view-tab],[data-book-go]');
   if(tab){selectView(tab.dataset.viewTab||tab.dataset.bookGo);return;}
   const eye=event.target.closest('[data-book-preview]');
   if(eye){openItemPreview(item,t,Number(eye.dataset.bookPreview),eye);return;}
   const pick=event.target.closest('[data-book-pick]');
   if(pick){
    suggestedOpen[t.id]=false;itemPage[t.id]=Number(pick.dataset.bookPick);
    drawItem(item,t);
    if(!pick.isConnected)item.querySelector('.book-question-scroll')?.focus({preventScroll:true});
    item.querySelector('.book-item-pick[aria-pressed="true"]')?.scrollIntoView({block:'nearest',container:'nearest'});
    return;
   }
   const preview=event.target.closest('[data-book-full-preview]');
   if(preview){window.capLearnerPreview(t,{state:previewState[t.id]??={},onClose:()=>preview.focus({preventScroll:true})});return;}
   const toggle=event.target.closest('[data-book-toggle]');
   if(toggle&&!previewOnly){m.settings={...m.settings,[toggle.dataset.bookToggle]:toggle.getAttribute('aria-checked')==='true'?toggle.dataset.off:toggle.dataset.on};persist();fill(item,t,'settings');item.querySelector('[data-book-toggle="'+toggle.dataset.bookToggle+'"]').focus();return;}
   const edit=event.target.closest('[data-edit-details]');
   if(edit)editDetails(edit);
  };
  item.onchange=event=>{if(previewOnly)return;const control=event.target.closest('[data-book-setting]');if(!control)return;m.settings={...m.settings,[control.dataset.bookSetting]:control.value};persist();fill(item,t,'settings');item.querySelector('[data-book-setting="'+control.dataset.bookSetting+'"]').focus();};
  item.querySelector('.ad-test-tabs').onkeydown=event=>{
   const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'];
   if(!keys.includes(event.key))return;
   const buttons=[...item.querySelectorAll('[data-view-tab]')],index=buttons.indexOf(event.target);
   if(index<0)return;
   event.preventDefault();
   const delta=['ArrowUp','ArrowLeft'].includes(event.key)?-1:1;
   const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+delta+buttons.length)%buttons.length;
   selectView(buttons[next].dataset.viewTab);
  };
  reviewed.checked=true;
  reviewed.closest('label').hidden=true;
  syncDelivery();
  fill(item,t,views[t.id]||'overview');
  const editDetails=b=>{
   const x=m.tests.find(v=>v.id===b.dataset.editDetails),d=detailsFor(x),first=m.tests.indexOf(x)===0,view=views[x.id]||'overview';
   m.title=model().title||m.title;selected=x.id;m.active=x.id;
   if(view==='items'){persist();location.href=x.page||'CAP-T05-Questions.dc.html';return}
   /* Delete test (20 Nov): only offered when the assessment has another test, so it never ends up empty. */
   const onDelete=m.tests.length>1?()=>{m.tests=m.tests.filter(v=>v!==x);delete views[x.id];delete previewState[x.id];delete itemPage[x.id];
     if(m.active===x.id)m.active=m.tests[0].id;selected=m.active;persist();draw();main.querySelector('.ad-card-edit:not([hidden]),.ad-test-tab[aria-selected="true"]')?.focus()}:null;
   openSetup(b,{heading:view==='settings'?'Edit settings':'Edit test details',submitLabel:'Save changes',showAssessmentTitle:!libraryPreview,expandSettings:view==='settings',onDelete,
    initial:{...x,title:m.title,testName:x.title,grade:String(x.grade||'5'),subject:x.subject||'Mathematics',standard:(d.standards||[])[0]||x.standard||'',pathway:x.pathway,
     duration:minutesOf(d.duration)||'',description:d.description||'',resource:d.resource||'',notes:d.notes||'',assessmentSettings:m.settings},
    onSubmit(details,api){
     if(details.title)m.title=details.title;x.title=details.testName||x.title;x.grade=details.grade;x.subject=details.subject;x.standard=details.standard;x.pathway=details.pathway;x.duration=details.duration;x.grades=details.grades;x.subjects=details.subjects;x.banks=details.banks;
     d.description=details.description;d.resource=details.resource;d.notes=details.notes;d.duration=Number(details.duration)>0?details.duration+' minutes':'None';
     d.standards=details.standard?[details.standard]:[];d.showResources=Boolean(details.resource||details.notes);
     m.settings={...(m.settings||{}),...details.assessmentSettings};
     sessionStorage.setItem('capCreateConfirmed:'+x.id,api.signature({...details,title:first?m.title:x.title}));
     persist(false);draw();main.querySelector(`[data-edit-details="${x.id}"]`)?.focus();
    }});
  };
  /* Add another test: the same setup modal names the new test (default "New test"); Continue adds it to this
     assessment and opens step 1/4 so its items can be added. It is the same modal as Create from scratch. */
  addBtn.onclick=e=>openSetup(e.currentTarget,{
   initial:{title:m.title,testName:'New test',grade:String(t.grade||'5'),subject:t.subject||'Mathematics',standard:t.standard||'',assessmentSettings:m.settings},
   onSubmit({assessmentSettings,...details},api){
    if(assessmentSettings)m.settings={...(m.settings||{}),...assessmentSettings};
    const id='test-'+Date.now(),itemsPage=api.itemPage(details);
    const test={id,...details,title:details.testName||'New test',page:itemsPage,state:{chosen:[],written:{},edits:{}},questions:[]};
    m.tests.push(test);m.active=id;save(m);
    sessionStorage.setItem('capCreateConfirmed:'+id,api.signature({...details,title:test.title}));
    location.href=itemsPage;
   }});
 }

 /* Save as ready: the button itself becomes a green "Test ready" with a check. No status line under it. */
 const bankButton=tools.querySelector('[data-bank]'),checkIcon=svg('<path d="M20 6 9 17l-5-5"/>');
 const paintBanked=()=>{bankButton.disabled=false;bankButton.dataset.banked='1';bankButton.classList.add('ad-banked');bankButton.title='Click to remove Ready status';bankButton.innerHTML=checkIcon+'Test ready';document.getElementById('ef-bank-status')?.remove()};
 const paintUnbanked=()=>{bankButton.disabled=false;delete bankButton.dataset.banked;bankButton.classList.remove('ad-banked');bankButton.title='Save this test as ready';bankButton.textContent='Save as ready';document.getElementById('ef-bank-status')?.remove()};
 const bankedId=()=>'assessment-'+m.tests.map(x=>x.id).join('-')+'-banked';
 try{if(JSON.parse(localStorage.getItem('cogniaAssessmentArchiveV1')||'[]').some(e=>e.id===bankedId()))paintBanked()}catch{}
 bankButton.addEventListener('click',e=>{if(bankButton.dataset.banked){e.stopPropagation();try{const archive=JSON.parse(localStorage.getItem('cogniaAssessmentArchiveV1')||'[]');localStorage.setItem('cogniaAssessmentArchiveV1',JSON.stringify(archive.filter(x=>x.id!==bankedId())));const work=JSON.parse(localStorage.getItem('cogniaAssessmentWork')||'{}');delete work.banked;localStorage.setItem('cogniaAssessmentWork',JSON.stringify(work))}catch{}paintUnbanked();return}host.rjPersist?.();setTimeout(()=>{if(!e.defaultPrevented)paintBanked()})});
 draw();if(previewId){hero.remove();page.querySelector('.actionbar')?.remove();}if(useV2)page.classList.add('bv2-booklet');if(libraryPreview){tools.remove();page.querySelector('.reviewgrid')?.remove();page.querySelector('.actionbar')?.remove();}page.addEventListener('click',e=>{if(e.target.closest('a'))host.rjPersist?.()},true);
};
window.capReferenceAssign=page=>{
 page.classList.add('rj-assign');const hero=page.querySelector('.tf-hero');hero.querySelector('h1').textContent='Choose who gets it';hero.querySelector('p').textContent='Pick a class, select students, and set up one or more sessions.';const journey=document.createElement('section');journey.className='ra-journey';journey.setAttribute('aria-label','Assignment journey');journey.innerHTML='<h2>Journey</h2><nav class="ra-progress" aria-label="Assessment progress"><a href="CAP-T05-Questions.dc.html" class="done"><span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg></span>Create</a><i aria-hidden="true"></i><a href="CAP-T08-AudienceDelivery.dc.html" class="active" aria-current="step"><span>2</span>Assign</a><i aria-hidden="true"></i><a href="CAP-T09-ConfirmAssignment.dc.html"><span>3</span>Review</a></nav>';const assignProgress=journey.querySelector('.ra-progress');assignProgress.classList.add('tf-steps');assignProgress.setAttribute('aria-label','Assessment progress');hero.querySelector('.tf-steps')?.remove();hero.append(assignProgress);page.querySelector('.tf-top')?.remove();const back=page.querySelector('.tf-bottom .actionbar>a:first-child');if(back){back.textContent='Back';back.setAttribute('aria-label','Back to test details')}const form=page.querySelector('#deliveryForm'),left=form.querySelector('.reviewgrid>.formcard'),right=form.querySelector('.reviewgrid>.formcard:nth-child(2)'),cls=left.querySelector('#classId'),roster=left.querySelector('.roster-list');
 const tabs=document.createElement('div');tabs.className='rj-audience-tabs';tabs.innerHTML='<button type="button" aria-pressed="true" data-audience="classes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" /></svg> Classes</button><button type="button" aria-pressed="false" data-audience="students"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></svg> Students</button>';left.querySelector('h2').after(tabs);
 cls.closest('.field').classList.add('rj-native-class');const tools=document.createElement('div');tools.className='rj-audience-search';tools.innerHTML='<div class="search search-md" role="search"><svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg><input class="input search-input" type="search" aria-label="Search classes or students" placeholder="Search classes or students" autocomplete="off"><span class="tooltip-wrap search-clear"><button class="btn btn-ghost btn-icon btn-sm" type="button" aria-label="Clear search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button><span class="tooltip" role="tooltip">Clear search</span></span></div><select class="select" aria-label="Filter classes by year"><option>Year 5</option></select>';tabs.after(tools);
 const classes=document.createElement('div');classes.className='rj-class-list';tools.after(classes);
 const classField=cls.closest('.field');classField.classList.remove('rj-native-class');classField.classList.add('rj-select-class');classField.querySelector('label').textContent='Select class';left.prepend(classField);
 const classControl=document.createElement('div');classControl.className='rj-class-select-control';cls.before(classControl);classControl.append(cls);classControl.insertAdjacentHTML('afterbegin','<svg class="rj-class-select-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" /></svg>');
 tools.querySelector('select').remove();tools.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg>');tabs.remove();roster.querySelectorAll('small').forEach(pill=>pill.remove());const selectorRow=document.createElement('div');selectorRow.className='rj-recipient-toolbar';left.prepend(selectorRow);selectorRow.append(classField,tools);const recipient=left.querySelector('#recipientPanel');recipient?.querySelector('[name=accommodations]')?.closest('label')?.remove();let mode='classes',collapsed=false,showAll=true;
 function draw(){classes.innerHTML=[...cls.options].map(o=>`<section class="rj-class ${cls.value===o.value?'selected':''}"><div class="rj-class-heading"><input type="checkbox" data-select-class="${o.value}" aria-label="Select ${o.text}" ${cls.value===o.value&&[...roster.querySelectorAll('input:checked')].some(e=>!e.closest('label').hidden)?'checked':''}><button type="button" data-open-class="${o.value}" aria-expanded="${cls.value===o.value&&!collapsed}"><b>${o.text}</b><span>${o.value==='5b'?4:6} students</span><small>${cls.value===o.value?[...roster.querySelectorAll('input:checked')].filter(e=>!e.closest('label').hidden).length:0} selected</small><i>${cls.value===o.value?'<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6" /></svg>':'<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>'}</i></button></div><div class="rj-class-roster" data-roster-for="${o.value}"></div></section>`).join('');if(mode==='classes'){classes.hidden=false;classes.querySelector('[data-roster-for="'+cls.value+'"]').append(roster);roster.hidden=collapsed}else{classes.hidden=true;roster.hidden=false;tools.after(roster)};
 classes.querySelectorAll('[data-open-class]').forEach(b=>b.onclick=()=>{if(cls.value===b.dataset.openClass){collapsed=!collapsed}else{collapsed=false;cls.value=b.dataset.openClass;cls.dispatchEvent(new Event('change',{bubbles:true}))}draw()});classes.querySelectorAll('[data-select-class]').forEach(c=>c.onchange=()=>{if(cls.value!==c.dataset.selectClass){cls.value=c.dataset.selectClass;cls.dispatchEvent(new Event('change',{bubbles:true}))}roster.querySelectorAll('input').forEach(e=>{if(!e.closest('label').hidden)e.checked=c.checked});roster.dispatchEvent(new Event('change',{bubbles:true}));draw()});classes.querySelectorAll('.rj-show-students').forEach(b=>b.remove());if(mode==='classes'&&!collapsed){const toggle=document.createElement('button');toggle.type='button';toggle.className='rj-show-students';const total=cls.value==='5b'?4:6;toggle.textContent=showAll?'Show fewer students':'Show all '+total+' students';toggle.setAttribute('aria-expanded',String(showAll));toggle.innerHTML+=' <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';toggle.onclick=()=>{showAll=!showAll;draw()};classes.querySelector('[data-roster-for="'+cls.value+'"]').append(toggle)}filter();}
 function filter(){const value=tools.querySelector('input').value.toLowerCase();roster.querySelectorAll('label').forEach((l,i)=>{l.hidden=i>=(cls.value==='5b'?4:6);l.dataset.searchHidden=String(!l.textContent.toLowerCase().includes(value));l.dataset.previewHidden=String(mode==='classes'&&!showAll&&!value&&i>=(cls.value==='5b'?2:4))});classes.querySelectorAll('.rj-class').forEach(el=>el.hidden=!el.classList.contains('selected'));}
 tabs.onclick=e=>{const b=e.target.closest('[data-audience]');if(!b)return;mode=b.dataset.audience;tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};tools.querySelector('input').oninput=filter;roster.addEventListener('change',()=>{const s=classes.querySelector('.selected small');if(s)s.textContent=[...roster.querySelectorAll('input:checked')].filter(e=>!e.closest('label').hidden).length+' selected';classes.querySelector('.selected [data-select-class]').checked=[...roster.querySelectorAll('input:checked')].filter(e=>!e.closest('label').hidden).length>0;document.querySelectorAll('.rj-session-count').forEach(e=>e.textContent=[...roster.querySelectorAll('input:checked')].filter(e=>!e.closest('label').hidden).length+' students')});draw();
 const add=right.querySelector('#add-session'),head=document.createElement('div');head.className='rj-session-heading';const title=right.querySelector('h2');title.before(head);head.append(title,add);title.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /></svg>Set up sessions';add.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg> Add another session';right.querySelector('.session-heading').innerHTML='<p>Create one or more sessions for the selected students.</p>';right.querySelectorAll('p').forEach(p=>{if(p.textContent.startsWith('School time zone:'))p.classList.add('rj-school-timezone')});right.querySelector('.fields2')?.classList.add('rj-delivery-advanced');right.querySelector('.infobox')?.classList.add('rj-delivery-advanced');const more=document.createElement('details');more.className='rj-delivery-more';more.innerHTML='<summary>Attempts and time limit</summary>';const advanced=right.querySelector('.rj-delivery-advanced');if(advanced){advanced.before(more);more.append(advanced);advanced.classList.remove('rj-delivery-advanced')}
};
window.capReferenceSession=(box,session,index,save)=>{
 box.classList.add('rj-session');const name=box.querySelector('#session-name-'+index).closest('.field'),opens=box.querySelector('#session-opens-'+index),due=box.querySelector('#session-due-'+index),head=box.querySelector('.session-card-head');head.querySelector('b').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /></svg>Session '+(index+1);const count=document.createElement('span');count.className='rj-session-count badge badge-secondary';count.textContent=[...document.querySelectorAll('[name=recipient]:checked')].filter(e=>!e.closest('label').hidden).length+' students';head.querySelector('b').after(count);const remove=head.querySelector('.session-remove');const menu=document.createElement('details');menu.className='rj-session-menu';menu.innerHTML='<summary aria-label="Session '+(index+1)+' options"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg></summary><div><button type="button" data-session-options>Session settings</button></div>';head.append(menu);if(remove)menu.querySelector('div').append(remove);name.querySelector('label').textContent='Session name';
 const left=document.createElement('div');left.className='rj-session-main';const right=document.createElement('div');right.className='rj-session-access';box.append(left,right);left.append(name);opens.closest('.field').hidden=true;due.closest('.field').hidden=true;
 const controls=document.createElement('div');controls.className='rj-session-dates';controls.innerHTML=`<label>Date<input type="date" data-date aria-label="Session ${index+1} date" value="${session.opens.slice(0,10)}"></label><label>Start time<input type="time" data-start aria-label="Session ${index+1} start time" value="${session.opens.slice(11,16)}"></label><label>End time <small>(optional)</small><input type="time" data-end aria-label="Session ${index+1} end time" value="${session.due.slice(11,16)}"></label><p data-duration></p>`;left.append(controls);
 right.innerHTML=`<fieldset><legend>Access settings <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg></legend><label><input type="radio" name="access-${index}" value="window" ${!session.noLimit?'checked':''}><span>Available during a specific time<small>Students can start and submit within this time.</small></span></label><label><input type="radio" name="access-${index}" value="anytime" ${session.noLimit?'checked':''}><span>No time limit<small>Students can take the test at any time.</small></span></label></fieldset><label class="tf-field"><span>Session instructions <small>(optional)</small></span><textarea class="textarea" maxlength="500" rows="3" aria-label="Session ${index+1} instructions"></textarea></label>`;
 if(index>0){const audience=document.createElement('fieldset');audience.className='rj-session-audience';audience.innerHTML='<legend>Students</legend><label><input type="radio" name="session-audience-'+index+'" value="same" '+(!session.customRecipients?'checked':'')+'><span>Same students as Session 1<small>Use the selected students.</small></span></label><label><input type="radio" name="session-audience-'+index+'" value="custom" '+(session.customRecipients?'checked':'')+'><span>Choose different students<small>Select individual students for this session.</small></span></label><div class="rj-session-recipient-list"></div>';right.prepend(audience);const list=audience.querySelector('div'),recipients=[...document.querySelectorAll('[name=recipient]')].filter(e=>!e.closest('label').hidden);list.innerHTML=recipients.map(e=>'<label><input type="checkbox" value="'+e.value+'" '+((session.recipients||[]).includes(e.value)?'checked':'')+'><span>'+e.closest('label').querySelector('span').textContent+'</span></label>').join('');list.hidden=!session.customRecipients;audience.querySelectorAll('input[type=radio]').forEach(e=>e.onchange=()=>{session.customRecipients=e.value==='custom';list.hidden=!session.customRecipients;save()});list.onchange=()=>{session.recipients=[...list.querySelectorAll('input:checked')].map(e=>e.value);count.textContent=session.recipients.length+' students';save()};if(session.customRecipients)count.textContent=(session.recipients||[]).length+' students';}
 right.querySelector('textarea').value=session.instructions||'';right.querySelector('textarea').oninput=e=>{session.instructions=e.target.value;save()};
 const counter=document.createElement('small');counter.className='rj-instruction-count';const note=right.querySelector('textarea');counter.textContent=note.value.length+'/500';note.after(counter);note.addEventListener('input',()=>counter.textContent=note.value.length+'/500');if(index>0){const advanced=document.createElement('details');advanced.className='rj-session-extra';advanced.innerHTML='<summary>Access settings and instructions</summary>';const accessPanel=right.querySelector('fieldset:not(.rj-session-audience)'),instruction=note.closest('.tf-field');right.append(advanced);advanced.append(accessPanel,instruction)}
 function sync(){const date=controls.querySelector('[data-date]').value,start=controls.querySelector('[data-start]').value,end=controls.querySelector('[data-end]').value;session.opens=date+'T'+start;session.due=date+'T'+(end||'23:59');opens.value=session.opens;due.value=session.due;save();duration()}
 function duration(){const mins=(new Date(session.due)-new Date(session.opens))/60000;const text=mins>0?(mins>=60?Math.floor(mins/60)+' hour'+(mins>=120?'s':'')+(mins%60?' '+mins%60+' minutes':''):mins+' minutes'):'—';controls.querySelector('[data-duration]').innerHTML='<span>Duration</span><strong>'+text+'</strong>';}

 function access(){opens.disabled=due.disabled=!!session.noLimit;controls.querySelectorAll('input').forEach(e=>e.disabled=!!session.noLimit);controls.hidden=!!session.noLimit}
 const sessionOptions=document.createElement('details');sessionOptions.className='rj-session-options';sessionOptions.innerHTML='<summary>Access settings and instructions</summary>';box.append(sessionOptions);sessionOptions.append(right);menu.querySelector('[data-session-options]').onclick=()=>{menu.open=false;sessionOptions.open=true;sessionOptions.querySelector('summary').focus()};
 controls.querySelectorAll('input').forEach(e=>e.oninput=sync);right.querySelectorAll('[name="access-'+index+'"]').forEach(e=>e.onchange=()=>{session.noLimit=e.value==='anytime';save();access()});duration();access();
};



window.capReferenceFinish=page=>{if(location.search.includes('stage=details')){const bar=page.querySelector('.actionbar'),next=bar?.querySelector('.solid');if(next&&!page.querySelector('[data-bank]')){const bank=document.createElement('button');bank.type='button';bank.className='btn ghost btn-ghost btn-lg';bank.dataset.bank='';bank.textContent='Bank assessment';next.before(bank);}}const approvals=page.querySelector('#client-item-review');if(location.search.includes('stage=details')){approvals?.remove();page.querySelector('.rj-approval-disclosure')?.remove();return;}if(approvals){const disclosure=document.createElement('details');disclosure.className='rj-approval-disclosure';const ready=approvals.textContent.includes('All items are ready');disclosure.innerHTML='<summary>Item review <span>'+ (ready?'All items ready':'Review required')+'</span></summary>';disclosure.open=!ready;approvals.before(disclosure);disclosure.append(approvals)}};
/* Learner preview (12 Nov): step 2's "Learner preview" plays the test the way a learner sees it in the
   student flow: progress segments, one question card at a time, A to D options with a tick, round
   previous and next arrows, and a finish card. Answers live only in this dialog and are never saved. */
/* Shared item content for the review spread and learner preview. */
const capItemContent=(()=>{
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const image=(src,alt)=>src?`<img class="book-item-media" src="${escape(src)}" alt="${escape(alt)}">`:'';
 const letter=index=>String.fromCharCode(65+index);
 function head(q){
  const passage=q.passage?`<div class="lp-passage">${q.passTitle?`<span class="lp-passage-title">${escape(q.passTitle)}</span>`:''}<p>${escape(q.passage)}</p></div>`:'';
  const visual=q.visual==='quarter'?'<svg class="book-item-figure" viewBox="0 0 100 100" role="img" aria-label="A circle with one quarter shaded"><path d="M50 50V7A43 43 0 0 1 93 50Z" fill="currentColor" opacity=".2"/><circle cx="50" cy="50" r="43" fill="none" stroke="currentColor"/><path d="M50 7v86M7 50h86" stroke="currentColor"/></svg>':'';
  return passage+`<h2 class="lp-stem">${escape(q.stem)}</h2>`+image(q.image,q.imageAlt||'Question illustration')+visual
   +(q.audio?`<audio controls preload="none" src="${escape(q.audio)}"></audio>`:'');
 }
 const option=(q,index)=>escape(q.options[index])+image(q.optionImages?.[index],`Option ${letter(index)} illustration`);
 return {head,option,letter};
})();
window.capReviewItem=q=>`<div class="book-review-content">${capItemContent.head(q)}${q.options?.length
 ?`<ol class="book-answer-list" aria-label="Answer options">${q.options.map((_,i)=>`<li class="item item-muted"><span class="item-media item-media-icon">${capItemContent.letter(i)}</span><span>${capItemContent.option(q,i)}</span>${(q.correctAnswers||[q.correct]).includes(i)?'<span class="badge badge-success"><span class="book-desktop-only">Correct answer</span><svg class="book-mobile-only" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-label="Correct answer"><path d="m5 12 4 4 10-10"/></svg></span>':''}</li>`).join('')}</ol>`
 :`<div class="item item-muted book-response-area">Learner response area</div>`}</div>`;

window.capLearnerPreview=(t,{host,state,onClose,booklet=false}={})=>{
 const inline=!!host;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
 const icon={x:svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),prev:svg('<path d="m15 18-6-6 6-6"/>'),next:svg('<path d="m9 18 6-6-6-6"/>'),tick:svg('<path d="M20 6 9 17l-5-5"/>'),flag:svg('<path d="M20 6 9 17l-5-5"/>'),expand:svg('<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>'),back:svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),fwd:svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),again:svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />')};
 const qs=(t.questions||[]).filter(q=>q&&q.stem),n=qs.length;
 /* state is shared between the in-card preview and its expanded full view, so expanding keeps the question and answers. */
 const st=state||{at:0,answers:null};if(!Array.isArray(st.answers)||st.answers.length!==n){st.answers=qs.map(()=>null);st.at=0}
 const answers=st.answers;
 const isChoice=q=>(q.options||[]).length>0;
 const isLong=q=>/extended/i.test(q.displayType||q.type||'');
 let at=Math.min(st.at||0,n),dir=1;
 const dialog=document.createElement(inline?'div':'dialog');
 dialog.className=inline?(booklet?'lp-inline lp-booklet':'lp-inline'):'lp-dialog theme-assessments';
 dialog.setAttribute('aria-label','Learner preview: '+(t.title||'Test'));
 const answered=()=>answers.filter(a=>a!==null&&a!=='').length;
 const card=(q,i)=>{
  const opts=q.options||[],big=opts.length&&opts.every(o=>String(o).length<=8);
  const body=isChoice(q)
   ?'<div class="lp-opts" role="radiogroup" aria-label="Answer options">'+opts.map((o,k)=>'<button type="button" class="lp-opt'+(answers[i]===k?' on':'')+'" role="radio" aria-checked="'+(answers[i]===k)+'" data-opt="'+k+'"><span class="lp-letter">'+String.fromCharCode(65+k)+'</span><span class="'+(big?'lp-big':'lp-opt-text')+'">'+capItemContent.option(q,k)+'</span><span class="lp-tick">'+icon.tick+'</span></button>').join('')+'</div>'
   :isLong(q)
    ?'<div class="lp-panel field"><label class="label" for="lp-answer">Your answer</label><textarea class="textarea" id="lp-answer" rows="6" placeholder="Type your answer">'+esc(answers[i]||'')+'</textarea></div>'
    :'<div class="lp-panel field"><label class="label" for="lp-answer">Your answer</label><input class="input" id="lp-answer" type="text" autocomplete="off" placeholder="Type your answer" value="'+esc(answers[i]||'')+'"></div>';
  return '<article class="lp-card lp-in-'+(dir>0?'next':'prev')+'" aria-roledescription="question" aria-label="Question '+(i+1)+' of '+n+'"><div class="lp-body"><p class="lp-num">Question '+(i+1)+'/'+n+'</p><div class="lp-head">'+capItemContent.head(q)+'</div><div class="lp-ans">'+body+'</div></div></article>';
 };
 const endCard=()=>{const a=answered(),all=a===n;return '<article class="lp-card lp-end lp-in-next" aria-label="End of test"><div class="lp-body lp-end-body"><span class="lp-finish">'+icon.flag+'</span><div class="lp-end-copy"><h2 class="lp-stem">'+a+' of '+n+' answered</h2><p>'+(all?'Learners would submit their answers here.':'Learners are asked to go back to the questions they missed before they submit.')+' Nothing is saved in this preview.</p></div><div class="lp-end-actions"><button type="button" class="btn btn-lg" data-restart>'+icon.again+'Start again</button>'+(inline?'':'<button type="button" class="btn btn-ghost btn-lg" data-close>Close preview</button>')+'</div></div></article>'};
 const draw=()=>{
  const end=at===n,q=qs[at];
  const ready=!end&&answers[at]!==null&&answers[at]!=='';
  dialog.innerHTML='<div class="lp-top"><div class="lp-segs" aria-hidden="true">'+qs.map((_,i)=>'<span class="lp-seg'+(i===at?' now':answers[i]!==null&&answers[i]!==''?' done':'')+'"></span>').join('')+'</div><span class="lp-count" role="status">'+answered()+'/'+n+'</span>'+(booklet?'':inline?'<button type="button" class="btn btn-ghost btn-icon btn-sm" data-expand aria-label="Expand learner preview" title="Expand">'+icon.expand+'</button>':'<button type="button" class="btn btn-ghost btn-icon btn-sm" data-close aria-label="Close learner preview">'+icon.x+'</button>')+'</div>'
   +'<div class="lp-stage"><span class="lp-behind lp-behind-2" aria-hidden="true"></span><span class="lp-behind lp-behind-1" aria-hidden="true"></span>'+(n?(end?endCard():card(q,at)):'<article class="lp-card"><div class="lp-body lp-end-body"><h2 class="lp-stem">No questions yet</h2><p>Add items in step 1 to preview them here.</p></div></article>')
   +(booklet
    ?'</div><div class="book-preview-pagination">'+(n?'<button type="button" class="btn btn-ghost btn-sm" data-go="-1" '+(at===0?'disabled':'')+'>'+icon.back+'Previous</button>':'')+'<span class="lp-count" role="status"></span>'
     +(n&&!end?'<button type="button" class="btn btn-ghost btn-sm book-preview-next" data-go="1">'+(at===n-1?'Finish':'Next')+icon.fwd+'</button>':'')+'</div>'
    :inline
    ?'<button type="button" class="btn btn-ghost lp-step prev'+(at===0||!n?' hide':'')+'" data-go="-1">'+icon.back+'Back</button>'
     +'<button type="button" class="btn btn-ghost lp-step next'+(end||!n?' hide':'')+'" data-go="1">'+(at===n-1?'Finish':'Next')+icon.fwd+'</button></div>'
    :'<button type="button" class="lp-arrow prev'+(at===0?' hide':'')+'" data-go="-1" aria-label="Previous question">'+icon.prev+'</button>'
     +'<button type="button" class="lp-arrow next'+(end||!n?' hide':'')+(ready?' ready':'')+'" data-go="1" aria-label="'+(at===n-1?'Finish':'Next question')+'">'+icon.next+'</button></div>');
  st.at=at;if(inline&&!booklet)fit();
  if(booklet){dialog.querySelector('.lp-top')?.remove();dialog.querySelector('.book-preview-pagination .lp-count').textContent=n?(end?'Preview complete':'Item '+(at+1)+' of '+n):'No items';}
  const field=dialog.querySelector('#lp-answer');
  if(field)field.addEventListener('input',()=>{answers[at]=field.value;const r=field.value.trim()!=='';dialog.querySelector('.lp-arrow.next')?.classList.toggle('ready',r);if(!booklet)dialog.querySelector('.lp-count').textContent=answered()+'/'+n});
 };
 /* In the card the question is scaled down until it fits, so nothing scrolls. Expand shows it full size. */
 function fit(){const body=dialog.querySelector('.lp-card .lp-body');if(!body||!dialog.isConnected)return;const parts=[...body.children];parts.forEach(e=>e.style.zoom='');
  for(let i=0;i<3;i++){const need=body.scrollHeight,room=body.clientHeight;if(need<=room+1)break;const z=Math.max(.5,(parseFloat(parts[0].style.zoom)||1)*room/need);parts.forEach(e=>e.style.zoom=z.toFixed(3))}}
 const go=d=>{
  const next=Math.max(0,Math.min(n,at+d));if(next===at)return;
  dir=d;at=next;draw();
  if(booklet){
   const heading=dialog.querySelector('.lp-stem');
   heading?.setAttribute('tabindex','-1');
   heading?.focus();
  }else dialog.querySelector('[data-go="'+d+'"]:not(.hide), .lp-arrow:not(.hide), .lp-step:not(.hide)')?.focus({preventScroll:true});
 };
 const close=()=>{dialog.close();dialog.remove();onClose?.()};
 dialog.addEventListener('click',e=>{
  const opt=e.target.closest('[data-opt]');
  if(opt){answers[at]=+opt.dataset.opt;dialog.querySelectorAll('.lp-opt').forEach(b=>{const on=b===opt;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});dialog.querySelector('.lp-arrow.next')?.classList.add('ready');if(!booklet)dialog.querySelector('.lp-count').textContent=answered()+'/'+n;return}
  const step=e.target.closest('[data-go]');if(step){go(+step.dataset.go);return}
  if(e.target.closest('[data-restart]')){answers.fill(null);dir=-1;at=0;draw();return}
  if(e.target.closest('[data-expand]')){window.capLearnerPreview(t,{state:st,onClose:()=>{if(host.isConnected&&dialog.isConnected)window.capLearnerPreview(t,{host,state:st})}});return}
  if(e.target.closest('[data-close]'))close();
 });
 dialog.addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)});
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 if(inline){host.replaceChildren(dialog);draw();return}draw();document.body.append(dialog);dialog.showModal();
};
