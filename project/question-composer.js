/* Question creation workspace. Demo drafts use local, reviewed sample content. */
window.cogniaQuestionComposer=function(page,{esc,node,model,active,icon}){
 const left=page.querySelector('.buildergrid>section'),library=left?.querySelector('.library'),right=page.querySelector('.buildergrid>div');if(!left||!right||!library)return;
 const inst=window.cogniaPreview,t=active(model())||{},prefKey='cogniaComposer:'+t.id;
 let prefs;try{prefs=JSON.parse(sessionStorage.getItem(prefKey))}catch{}
 prefs={method:sessionStorage.getItem('cogniaTeacherMethod')||'bank',prompt:'',types:['Multiple choice'],difficulty:'Mixed',standards:[t.standard].filter(Boolean),count:5,...prefs};
 const persist=()=>{sessionStorage.setItem(prefKey,JSON.stringify(prefs));sessionStorage.setItem('cogniaTeacherMethod',prefs.method)};
 const plus=()=> (inst.state?.plan||localStorage.getItem('cogniaProtoPlan')||'Classroom+')!=='Basic';
 const getQuestions=()=>{const bank=inst.bankItems();return (inst.state.chosen||[]).map(id=>inst.state.edits?.[id]||inst.state.written?.[id]||bank.find(q=>q.id===id)).filter(Boolean)};
 const types=['Multiple choice','Short answer','True / False','Match','Order','Fill in the blank','Extended response'];
 if(prefs.method==='ai')prefs.method='bank';
 const choiceUI=node(`<div class="tf-methods qc-methods" aria-label="Choose how to create questions">${[['bank','book','Use item banks','Search and add existing, trusted questions.'],['manual','pen','Create manually','Build your own questions one at a time.']].map(([id,ic,title,copy])=>`<button type="button" class="tf-method" data-qc-method="${id}" aria-pressed="${prefs.method===id}"><span class="item-method-icon">${icon(ic)}</span><span class="item-method-copy"><b>${title}</b><small>${copy}</small></span><span class="item-method-selection" aria-hidden="true"></span></button>`).join('')}</div>`);page.querySelector('.buildergrid').before(choiceUI);
 const ai=node(`<section class="qc-controls tf-ai" aria-label="AI question settings"><div class="qc-prompt-label"><label for="qc-prompt">Describe what you need</label><label class="qc-count">Questions <span class="select-wrap"><select class="select" aria-label="Number of questions">${[3,5,8,10].map(n=>`<option ${prefs.count===n?'selected':''}>${n}</option>`).join('')}</select></span></label></div><div class="qc-prompt"><textarea class="textarea" id="qc-prompt" rows="2" placeholder="Create 5 grade ${esc(t.grade)} questions about ${t.subject==='English'?'reading comprehension':'fractions'}, including multiple choice and one word problem.">${esc(prefs.prompt)}</textarea><button type="button" class="btn solid btn-lg" data-qc-generate aria-label="Generate questions" title="Generate questions"> <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></button></div><fieldset class="qc-fieldset"><legend>Question types</legend><div class="qc-chips tabs-list">${types.map(type=>`<button class="tab" type="button" data-qc-type="${esc(type)}" aria-pressed="${prefs.types.includes(type)}">${type}</button>`).join('')}</div></fieldset><fieldset class="qc-fieldset"><legend>Difficulty level</legend><div class="qc-chips qc-difficulty tabs-list">${['Mixed','Mostly easier','Mostly moderate','Mostly challenging'].map(d=>`<button class="tab" type="button" data-qc-difficulty="${d}" aria-pressed="${prefs.difficulty===d}">${d}</button>`).join('')}</div></fieldset><div class="qc-standards"><label for="qc-standard-search">Standards <span>(optional)</span></label><div class="qc-standard-input"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg> <input id="qc-standard-search" placeholder="Search standards…" autocomplete="off"><button type="button" class="qc-text-button" data-add-standard>Add</button></div><div class="qc-standard-results" hidden></div><div class="qc-standard-tags"></div></div><p class="qc-demo-note">Classroom+ prototype. Sample drafts demonstrate the selected types and difficulty. No live AI service is connected. Match and order use written responses in the student prototype.</p><p class="qc-message" role="status" aria-live="polite"></p></section>`);library.after(ai);
 const manual=node(`<section class="tf-ai qc-manual"><h2 class="tf-section-title">Make it your own</h2><p class="tf-muted">Write a question, add answer options and choose the correct answer.</p><button type="button" class="btn solid btn-lg" data-qc-write>Write a question <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></button></section>`);ai.after(manual);manual.querySelector('button').onclick=()=>inst.renderVals().openWrite();
 const board=node('<section class="qc-board" aria-label="Question previews"><header class="qc-board-header"><span class="uc-board-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" /></svg></span><h2></h2><button type="button" class="btn ghost qc-clear qc-destructive btn-ghost is-destructive btn-lg" data-qc-clear>Clear all</button><button type="button" class="btn ghost qc-regenerate btn-ghost btn-lg" data-qc-regenerate><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></svg> Regenerate</button></header><svg class="uc-board-wave" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 300C100 180 160 250 280 160S480 50 600 30V300Z"/><path d="M0 300C180 310 270 140 400 170S530 220 600 170V300Z"/></svg><div class="qc-preview-list"></div><p class="qc-board-note" role="status"></p></section>');right.querySelector('section').hidden=true;right.querySelector('.disclosure')?.remove();right.prepend(board);
 const notice=ai.querySelector('.qc-message');
 function standardTags(){ai.querySelector('.qc-standard-tags').innerHTML=prefs.standards.map(s=>`<button type="button" data-remove-standard="${esc(s)}" aria-label="Remove standard ${esc(s)}">${esc(s)} <span aria-hidden="true">×</span></button>`).join('')}
 standardTags();
 const standardOptions=t.grade==='5'?['5.NF.A.1','5.NF.A.2','5.NF.B.3','5.NF.B.4']:[t.standard];
 const standardSearch=ai.querySelector('#qc-standard-search'),standardResults=ai.querySelector('.qc-standard-results');
 function searchStandards(){const value=standardSearch.value.trim().toLowerCase();const matches=standardOptions.filter(s=>s&&!prefs.standards.includes(s)&&(!value||s.toLowerCase().includes(value)));standardResults.hidden=!value;standardResults.innerHTML=matches.length?matches.map(s=>`<button type="button" data-add-standard-value="${esc(s)}">${esc(s)}</button>`).join(''):'<p>No sample standards match this search.</p>'}
 function addStandard(s){if(!standardOptions.includes(s)){notice.textContent='Choose a matching sample standard from the search results.';return}if(!prefs.standards.includes(s))prefs.standards.push(s);standardSearch.value='';standardResults.hidden=true;persist();standardTags();notice.textContent=''}
 standardSearch.oninput=searchStandards;standardSearch.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addStandard(standardSearch.value.trim())}};
 ai.querySelector('[data-add-standard]').onclick=()=>addStandard(standardSearch.value.trim());
 standardResults.onclick=e=>{const b=e.target.closest('[data-add-standard-value]');if(b)addStandard(b.dataset.addStandardValue)};
 ai.querySelector('.qc-standard-tags').onclick=e=>{const b=e.target.closest('[data-remove-standard]');if(b){prefs.standards=prefs.standards.filter(s=>s!==b.dataset.removeStandard);persist();standardTags()}};
 ai.querySelector('#qc-prompt').oninput=e=>{prefs.prompt=e.target.value;persist();notice.textContent=''};
 ai.querySelector('select').onchange=e=>{prefs.count=Number(e.target.value);persist()};
 ai.querySelectorAll('[data-qc-type]').forEach(b=>b.onclick=()=>{const type=b.dataset.qcType;if(prefs.types.includes(type)){if(prefs.types.length===1){notice.textContent='Keep at least one question type selected.';return}prefs.types=prefs.types.filter(x=>x!==type)}else prefs.types.push(type);b.setAttribute('aria-pressed',prefs.types.includes(type));persist();notice.textContent=''});
 ai.querySelectorAll('[data-qc-difficulty]').forEach(b=>b.onclick=()=>{prefs.difficulty=b.dataset.qcDifficulty;ai.querySelectorAll('[data-qc-difficulty]').forEach(x=>x.setAttribute('aria-pressed',x===b));persist()});
 const fractionVisual='<svg viewBox="0 0 100 100" role="img" aria-label="A circle split into four equal parts with one quarter shaded"><path d="M50 50V7A43 43 0 0 1 93 50Z" fill="#bfc0c5"/><circle cx="50" cy="50" r="43" fill="none" stroke="#222" stroke-width="1.5"/><path d="M50 7v86M7 50h86" stroke="#222" stroke-width="1.5"/></svg>';
 function questionPreview(q){
  const type=q.displayType||({'Choice':'Multiple choice','Text entry':'Short answer','Extended text':'Extended response'}[q.type]||q.type);
  const dok=(q.dok||q.difficulty)&&(window.capItemQuality?.dokOf(q)||q.dok);
  /* 23 Nov: an added item reads like its row in the item list: DOK block, semibold question, type and standard below. */
  const tone=({'1':'success','2':'warning','3':'destructive'})[dok]||'secondary';
  const standard=q.standard||(inst.renderVals?.().bank||[]).find(item=>item.id===q.id)?.standard;
  /* 24 Nov: items written in Create manually carry a Manual badge; their edit button shows on hover. */
  /* 27 Nov: the added item shows its type only; the standard is in the item preview. */
  const meta=[type].filter(Boolean).map(value=>`<span>${esc(value)}</span>`).join('')+(isManual(q)?'<span class="badge badge-secondary">Manual</span>':'');
  /* 2 Dec: an added item reads exactly like its row in the item list: Subject | points above the semibold question. */
  let subject='Mathematics';try{subject=q.subject||active(model())?.subject||subject}catch{}
  const pts=Number(q.marks)||1;
  return `<div class="qc-item-text"><p class="ucr-eyebrow text-body-small text-muted-foreground"><span>${esc(subject)}</span><span class="ucr-sep" aria-hidden="true"></span><span>${pts} ${pts===1?'point':'points'}</span>${isManual(q)?'<span class="badge badge-secondary">Manual</span>':''}</p><p class="qc-stem text-body-base font-semibold" title="${esc(q.stem)}">${esc(q.stem)}</p></div>`;
 }
 function updateQuestions(chosen){inst.setState({chosen});inst.update()}
 let displayedIds=new Set(getQuestions().map(q=>q.id));
 function syncBank(){
  const rows=new Map((inst.renderVals().bank||[]).map(q=>[q.id,q]));
  const items=new Map(inst.bankItems().map(item=>[item.id,item]));
  for(const row of library.querySelectorAll('.question-card')){
   const q=rows.get(row.dataset.bankId);
   const actions=row.querySelector('.qbottom');if(!q||!actions)continue;
   const action=document.createElement(q.canAdd?'button':'span');
   action.dataset.itemState=q.isAdded?'added':q.canAdd?'available':'unavailable';
   action.className=q.canAdd?'btn btn-ghost btn-icon btn-sm':'badge '+(q.isAdded?'badge-success':'badge-secondary');
   action.textContent=q.isAdded||q.canAdd?'':q.isLocked?'Classroom+':q.isFull?'Full':'';
   if(q.isAdded){action.setAttribute('role','img');action.setAttribute('aria-label','Item added: '+q.stem);}
   if(q.isAdded)action.prepend(node('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'));
   action.title=q.isAdded?'Item added':q.isLocked?'Requires Classroom+':q.isFull?'Test is full':'Add item';
   if(q.canAdd){
    action.type='button';
    action.setAttribute('aria-label','Add item: '+q.stem);
    action.prepend(node('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>'));
    action.onclick=q.add;
   }
   actions.querySelectorAll('.btn.small, [data-item-state]').forEach(previous=>previous.remove());
   const peek=actions.querySelector('[data-item-preview]')||node('<button type="button" class="btn btn-ghost btn-icon btn-sm" data-item-preview aria-haspopup="dialog" title="Preview item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg></button>');
   peek.setAttribute('aria-label','Preview item: '+q.stem);
   peek.onclick=()=>window.capItemQuality.preview(
    {...items.get(q.id),...inst.state.edits?.[q.id],standard:q.standard,dok:q.dok},
    {grade:t.grade,...window.capBuilderBankContext?.(row),canAdd:q.canAdd,onAdd:q.add,onClose:()=>{
     library.querySelector(`[data-bank-id="${CSS.escape(q.id)}"] [data-item-preview]`)?.focus();
    }}
   );
   actions.append(peek,action);
  }
  /* Item count beside the search and filter buttons (Figma: "124 questions"). */
  const shown=library.querySelectorAll('.question-card:not([hidden])').length,countLabel=page.querySelector('.uc-bank-count');
  if(countLabel){const text=shown+(shown===1?' item':' items');if(countLabel.textContent!==text)countLabel.textContent=text}
  /* Clicking anywhere on an available row adds it; the Add button stays for keyboard users. */
  if(!library.dataset.rowAdd){library.dataset.rowAdd='true';library.addEventListener('click',e=>{const row=e.target.closest('.question-card');if(!row||e.target.closest('button,a,summary,input,select,label,details'))return;row.querySelector('[data-item-state="available"]')?.click()})}
  const m=model(),count=m.tests.reduce((n,t)=>n+(t.questions?.length||0),0),current=active(m)||{};
  /* The bar's second line is now the step name (Figma), so no grade or subject summary is written into it. */
  const summary=page.querySelector('.tf-bottom-summary');
  const reviewStatus=page.querySelector('.uc-review-status');
  if(summary)summary.textContent='Grade '+(current.grade||'5')+' '+(current.subject||'Mathematics')+(!reviewStatus&&count?', '+count+(count===1?' item':' items'):'');
  if(reviewStatus){
   const canReview=window.capCanReviewAssessment();
   const message=canReview?count+(count===1?' item':' items')+' added and ready to review':'Add at least one item to each test to review.';
   /* Only explain the disabled button; when ready the right panel already shows the count. */
   reviewStatus.hidden=canReview;
   if(reviewStatus.textContent!==message)reviewStatus.textContent=message;
   page.querySelectorAll('.tf-bottom .actionbar a.solid, [data-uc-review]').forEach(link=>{
    link.dataset.reviewHref||=link.getAttribute('href');
    link.setAttribute('aria-disabled',String(!canReview));
    if(canReview)link.setAttribute('href',link.dataset.reviewHref);
    else {
     link.setAttribute('role','link');
     link.removeAttribute('href');
    }
   });
  }
 }
 /* Items written in Create manually (not bank items or AI drafts) are the only ones that can be edited. */
 const isManual=q=>!!q&&(q.manual||(!!inst.state.written?.[q.id]&&!q.composerAI&&!inst.bankItems().some(b=>b.id===q.id)));
 board.addEventListener('click',e=>{const button=e.target.closest('[data-edit-item]');if(!button)return;e.preventDefault();const questions=getQuestions(),q=questions.find(q=>q.id===button.dataset.editItem);if(!isManual(q))return;if(window.capItemQuality?.edit){if(prefs.method!=='manual'){prefs.method='manual';persist();showMethod()}window.capItemQuality.edit(q);return}window.capOpenItemEditor({question:q,scope:active(model()),index:questions.indexOf(q),count:questions.length,onSave:updated=>{if(inst.state.written?.[updated.id])inst.setState({written:{...inst.state.written,[updated.id]:updated}});else inst.setState({edits:{...inst.state.edits,[updated.id]:updated}});inst.update()},onClose:()=>board.querySelector('[data-edit-item="'+CSS.escape(q.id)+'"]')?.focus()});});
 const emptyTest=()=>`<div class="qc-empty qc-test-empty empty-state">
   ${prefs.method==='manual'?'':`<p class="qc-empty-count text-body-base text-muted-foreground">${icon('file')}0 items</p>`}
   ${prefs.method==='manual'?`<span class="empty-media" aria-hidden="true">${icon('pen')}</span>`:'<span class="qc-empty-stack" aria-hidden="true"><span><svg class="qc-sheet-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg></span><span><svg class="qc-sheet-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg></span><span><svg class="qc-sheet-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg></span></span>'}
   <h3 class="empty-title text-heading font-semibold">Build your test</h3>
   <p>${prefs.method==='manual'?'Write a question, then choose Add to test.':'Add items from the bank to get started.'}</p>
  </div>`;
 function drawBoard(){syncBank();const qs=getQuestions(),generated=qs.filter(q=>q.composerAI),isAI=prefs.method==='ai';board.querySelector('h2').textContent=isAI?`${generated.length} questions generated`:`${qs.length} ${qs.length===1?'item':'items'}`;board.querySelector('[data-qc-clear]').hidden=isAI||!qs.length;board.querySelector('[data-qc-clear]').disabled=!qs.length;board.querySelector('[data-qc-regenerate]').hidden=!isAI;board.querySelector('[data-qc-regenerate]').disabled=!plus()||!generated.length;
  board.querySelector('.qc-preview-list').innerHTML=qs.length?qs.map((q,i)=>`<article class="qc-preview-card ${q.visual?'qc-has-visual':''}" data-question-id="${esc(q.id)}"><button type="button" class="btn btn-ghost btn-icon btn-sm qc-drag-handle" data-qc-drag="${esc(q.id)}" aria-label="Reorder item ${i+1} of ${qs.length}. Use the up and down arrow keys" title="Drag to reorder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg></button><div class="qc-question-content">${questionPreview(q)}</div><div class="uc-card-actions">${isManual(q)?`<button type="button" class="btn btn-ghost btn-icon" aria-label="Edit item ${i+1}" title="Edit item" data-edit-item="${esc(q.id)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/></svg></button>`:''}<button type="button" class="btn btn-ghost btn-icon" aria-label="Preview item ${i+1}" title="Preview item" data-qc-preview="${esc(q.id)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg></button><button type="button" class="btn btn-ghost btn-icon is-destructive" aria-label="Remove item ${i+1}" title="Remove item" data-qc-remove="${esc(q.id)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div></article>`).join(''):isAI?`<div class="qc-empty">${icon('spark')}<h3>Your draft questions will appear here</h3><p>Describe what you need, choose your settings and generate a set of sample questions.</p></div>`:emptyTest();
  for(const row of board.querySelectorAll('[data-question-id]'))if(!displayedIds.has(row.dataset.questionId))row.classList.add('qc-item-enter');
  displayedIds=new Set(qs.map(q=>q.id));
  board.querySelector('.qc-board-note').textContent=isAI&&qs.length>generated.length?`${qs.length-generated.length} additional bank or manually created ${qs.length-generated.length===1?'question is':'questions are'} included. Regenerate replaces only the AI draft set.`:'';
  board.querySelectorAll('[data-qc-remove]').forEach(b=>b.onclick=()=>updateQuestions(inst.state.chosen.filter(id=>id!==b.dataset.qcRemove)));
  board.querySelectorAll('[data-qc-preview]').forEach(b=>b.onclick=()=>{const q=getQuestions().find(q=>q.id===b.dataset.qcPreview);if(q)window.capItemQuality?.preview(q,{grade:t.grade,standard:t.standard,canAdd:false,onClose:()=>board.querySelector('[data-qc-preview="'+CSS.escape(q.id)+'"]')?.focus()})});
  /* 17 Nov: items reorder from a grip handle on the left. Dragging moves the card with the pointer and the other
     cards slide out of the way (FLIP animation); the new order is saved on release. Arrow keys on the handle also move it. */
  const list=board.querySelector('.qc-preview-list'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const commit=order=>{const chosen=inst.state.chosen||[],next=order.filter(id=>chosen.includes(id)).concat(chosen.filter(id=>!order.includes(id)));if(next.join('|')!==chosen.join('|'))updateQuestions(next)};
  board.querySelectorAll('[data-qc-drag]').forEach(handle=>{
   handle.onkeydown=e=>{if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();const order=[...list.querySelectorAll('[data-question-id]')].map(c=>c.dataset.questionId),id=handle.dataset.qcDrag,from=order.indexOf(id),to=from+(e.key==='ArrowUp'?-1:1);if(to<0||to>=order.length)return;order.splice(to,0,order.splice(from,1)[0]);commit(order);board.querySelector('[data-qc-drag="'+CSS.escape(id)+'"]')?.focus()};
   handle.onpointerdown=e=>{
    if(e.button!==0)return;e.preventDefault();handle.focus({preventScroll:true});
    const card=handle.closest('.qc-preview-card'),startY=e.clientY,startTop=card.offsetTop,h=card.offsetHeight;let shift=0;
    handle.setPointerCapture(e.pointerId);card.classList.add('qc-dragging');list.classList.add('qc-reordering');
    const flip=change=>{const others=[...list.children].filter(c=>c!==card&&c.matches('.qc-preview-card'));const before=new Map(others.map(c=>[c,c.offsetTop]));change();if(reduce)return;others.forEach(c=>{const d=before.get(c)-c.offsetTop;if(d)c.animate([{transform:`translateY(${d}px)`},{transform:'translateY(0)'}],{duration:200,easing:'cubic-bezier(.2,0,0,1)'})})};
    const place=()=>{const min=-card.offsetTop,max=list.scrollHeight-card.offsetTop-h;shift=Math.max(min,Math.min(max,(lastY-startY)-(card.offsetTop-startTop)));card.style.transform=`translateY(${shift}px)`};
    let lastY=startY;
    handle.onpointermove=ev=>{lastY=ev.clientY;place();const centre=card.offsetTop+shift+h/2,prev=card.previousElementSibling,next=card.nextElementSibling;
     if(prev&&centre<prev.offsetTop+prev.offsetHeight/2){flip(()=>list.insertBefore(card,prev));place()}
     else if(next&&centre>next.offsetTop+next.offsetHeight/2){flip(()=>list.insertBefore(next,card));place()}};
    const end=()=>{handle.onpointermove=handle.onpointerup=handle.onpointercancel=null;const done=()=>{card.style.transform='';card.classList.remove('qc-dragging');list.classList.remove('qc-reordering');commit([...list.querySelectorAll('[data-question-id]')].map(c=>c.dataset.questionId))};
     if(reduce||!shift)return done();const a=card.animate([{transform:`translateY(${shift}px)`},{transform:'translateY(0)'}],{duration:160,easing:'cubic-bezier(.2,0,0,1)'});card.style.transform='';a.onfinish=done};
    handle.onpointerup=end;handle.onpointercancel=end;
   };
  });
 }
 function showMethod(){choiceUI.querySelectorAll('button').forEach(b=>{const selected=b.dataset.qcMethod===prefs.method;b.setAttribute('aria-pressed',selected);if(b.getAttribute('role')==='tab'){b.setAttribute('aria-selected',selected);b.tabIndex=selected?0:-1}});library.hidden=prefs.method!=='bank';ai.hidden=prefs.method!=='ai';manual.hidden=prefs.method!=='manual';ai.querySelector('[data-qc-generate]').disabled=!plus();notice.textContent=plus()?'':'Select Classroom+ at the top to activate AI draft generation.';drawBoard();window.capFilterBuilderQuestions?.()}
 choiceUI.onclick=e=>{
  const button=e.target.closest('[data-qc-method], [data-builder-bank]');
  if(!button)return;
  const method=button.dataset.qcMethod||'bank';
  if(prefs.method===method)return;
  prefs.method=method;
  persist();
  showMethod();
 };
 function draftsFor(type,index,round){const math=t.subject!=='English',algebra=t.grade==='8';const difficulty=prefs.difficulty;let q;
  if(!math){const passage='Mina practised every day. When the first race was cancelled, she kept training. At last, she finished the next race with a smile.';q={stem:`Read: “${passage}” Which detail best shows persistence?`,options:['She kept training.','The race was cancelled.','Her name was Mina.','She smiled.'],correct:0};if(type==='True / False')q={stem:`Read: “${passage}” Mina stopped practising when the race was cancelled.`,options:['True','False'],correct:1};else if(type==='Order')q={stem:'Put the events in order: Mina finishes the next race; the first race is cancelled; Mina keeps training. Write the events in order.',options:[],correct:null,orderItems:['Finishes next race','First race cancelled','Keeps training'],explanation:'First race cancelled, then keeps training, then finishes next race.'};else if(type==='Match')q={stem:'Match each word to its meaning: persistence, cancelled, delighted. Meanings: very pleased; continuing despite difficulty; stopped from happening. Write each pair.',options:[],correct:null,matchPairs:[['Persistence','Very pleased'],['Cancelled','Continuing despite difficulty'],['Delighted','Stopped from happening']],explanation:'Persistence: continuing despite difficulty. Cancelled: stopped from happening. Delighted: very pleased.'};else if(type==='Short answer'||type==='Extended response'||type==='Fill in the blank')q={stem:type==='Fill in the blank'?'Complete: A character who keeps trying shows ______.':`Read: “${passage}” Explain how Mina shows persistence. Use a detail from the passage.`,options:[],correct:null,explanation:'Mina keeps training after the cancellation, showing persistence.'};}
  else if(algebra){const n=3+(index+round)%7;q={stem:`Solve: x + ${n} = ${n+8}.`,options:['8',String(n),String(n+8),'12'],correct:0};if(type==='True / False')q={stem:'3x + 2x simplifies to 5x.',options:['True','False'],correct:0};else if(type==='Order')q={stem:'Solve 2x + 4 = 12. Put these steps in order and write them: divide by 2; subtract 4; x = 4.',options:[],correct:null,orderItems:['Divide by 2','Subtract 4','x = 4'],explanation:'Subtract 4, divide by 2, x = 4.'};else if(type==='Match')q={stem:'Match each expression to its simplified form: 2x + x; 4y − y; 2(a + 1). Choices: 2a + 2; 3x; 3y. Write each pair.',options:[],correct:null,matchPairs:[['2x + x','2a + 2'],['4y − y','3x'],['2(a + 1)','3y']],explanation:'2x + x = 3x; 4y − y = 3y; 2(a + 1) = 2a + 2.'};else if(type==='Short answer'||type==='Fill in the blank'||type==='Extended response')q={stem:`Solve x + ${n} = ${n+8}. ${type==='Extended response'?'Explain each step.':'Write the value of x.'}`,options:[],correct:null,explanation:'x = 8. Subtract '+n+' from both sides.'};}
  else{const variant=(index+round)%5;q=variant===0?{stem:'What fraction of the shape is shaded? One of four equal parts is shaded.',options:['1/4','1/2','3/4','1/3'],correct:0,visual:'quarter'}:variant===1?{stem:'Which fraction is equivalent to 1/2?',options:['1/4','2/4','3/4','4/6'],correct:1}:variant===2?{stem:'Find the sum: 1/2 + 1/3.',options:['2/5','5/6','1/6','3/5'],correct:1}:variant===3?{stem:'Which fraction is greater than 1/2?',options:['2/5','3/8','1/2','4/6'],correct:3}:{stem:'Find the difference: 3/4 − 1/6.',options:['2/2','7/12','2/10','5/12'],correct:1};
   if(type==='True / False')q={stem:round%2?'1/3 is greater than 1/2.':'2/4 is equivalent to 1/2.',options:['True','False'],correct:round%2?1:0};
   if(type==='Short answer')q={stem:'A recipe uses 2/3 cup of flour. If you make half the recipe, how much flour do you need?',options:[],correct:null,explanation:'1/3 cup of flour.',responseHint:'Use fractions to show your answer.'};
   if(type==='Order')q={stem:'Order these fractions from smallest to largest: 3/4, 1/4, 2/4, 5/8. Write your ordered list.',options:[],correct:null,orderItems:['3/4','1/4','2/4','5/8'],explanation:'1/4, 2/4, 5/8, 3/4.'};
   if(type==='Match')q={stem:'Match each fraction to an equivalent fraction: 1/2, 1/3, 3/4. Choices: 6/8, 2/4, 2/6. Write each pair.',options:[],correct:null,matchPairs:[['1/2','6/8'],['1/3','2/4'],['3/4','2/6']],explanation:'1/2 = 2/4; 1/3 = 2/6; 3/4 = 6/8.'};
   if(type==='Fill in the blank')q={stem:'Complete the equivalent fraction: 1/2 = __/8.',options:[],correct:null,explanation:'4/8.'};
   if(type==='Extended response')q={stem:'A learner says 1/2 + 1/3 = 2/5. Explain the error and show the correct sum.',options:[],correct:null,marks:2,explanation:'Use a common denominator: 3/6 + 2/6 = 5/6. Adding the denominators is incorrect.'};
   if(difficulty==='Mostly easier'&&type==='Multiple choice')q={stem:`Which fraction is equivalent to ${index%2?'2/4':'1/2'}?`,options:index%2?['1/2','1/3','1/4','2/3']:['2/4','1/4','3/4','1/3'],correct:0};
   if(difficulty==='Mostly challenging'&&type==='Multiple choice')q={stem:index%2?'Find the difference: 2 1/2 − 1 3/4.':'Find the sum: 2/3 + 5/8.',options:index%2?['1/4','3/4','1 1/4','1 3/4']:['7/11','31/24','7/24','13/24'],correct:1};
  }
  return {...q,displayType:type,type:q.options.length?'Multiple choice':type==='Extended response'?'Extended text':'Text entry',marks:q.marks||1,source:'AI draft',composerAI:true,difficulty:({'Mostly easier':'Easy','Mostly moderate':'Medium','Mostly challenging':'Hard'}[difficulty]||['Easy','Medium','Hard'][index%3]),standards:[...prefs.standards],standard:prefs.standards[0]||t.standard};
 }
 function generate(regenerate=false){if(!plus())return;if(!prefs.prompt.trim()){notice.textContent='Describe the questions you need first.';ai.querySelector('textarea').focus();return}persist();const state=inst.state,old=getQuestions().filter(q=>q.composerAI).map(q=>q.id),written={...state.written},edits={...state.edits};old.forEach(id=>{delete written[id];delete edits[id]});const count=prefs.count,round=regenerate?Number(sessionStorage.getItem(prefKey+':round')||0)+1:0;sessionStorage.setItem(prefKey+':round',round);const formats=prefs.types.length>1&&prefs.types.includes('Multiple choice')?['Multiple choice','Multiple choice',...prefs.types.filter(x=>x!=='Multiple choice'),'Multiple choice']:prefs.types;const ids=[];for(let i=0;i<count;i++){const id='ai-'+Date.now()+'-'+i;written[id]={...draftsFor(formats[i%formats.length],i,round),id};ids.push(id)}inst.setState({written,edits,chosen:(state.chosen||[]).filter(id=>!old.includes(id)).concat(ids)});inst.update();}
 // Keep the custom board synchronized after the template runtime and its wrappers render.
 inst.refreshQuestionBoard=()=>{if(board.isConnected)drawBoard()};
 if(!inst.questionBoardUpdateInstalled){
  inst.questionBoardUpdateInstalled=true;
  const update=inst.update;let refreshQueued=false;
  inst.update=function(...args){const result=update.apply(this,args);if(!refreshQueued){refreshQueued=true;queueMicrotask(()=>{refreshQueued=false;inst.refreshQuestionBoard?.()})}return result};
 }
 board.querySelector('[data-qc-clear]').onclick=()=>updateQuestions([]);ai.querySelector('[data-qc-generate]').onclick=()=>generate(false);board.querySelector('[data-qc-regenerate]').onclick=()=>generate(true);showMethod();
};
