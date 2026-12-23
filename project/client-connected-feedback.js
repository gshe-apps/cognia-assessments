document.addEventListener('DOMContentLoaded',()=>{
 const page=location.pathname.split('/').pop(),teacher=page.startsWith('CAP-T'),instance=window.cogniaPreview;
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}};
 const put=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const model=()=>read('cogniaAssessmentTestsV1',null),forms=[...(window.cogniaAssessmentForms||[]),...(window.cogniaAssessmentTemplates||[]).map(t=>({...t,dok:t.dok||{'decimals-place-value':1,'multi-digit-multiplication':1,'percents-in-context':2,'area-and-volume':2,'integers-number-line':2,'money-and-budgeting':1,'elapsed-time':1,'main-idea-details':2,'vocabulary-in-context':1,'grammar-and-usage':1,'reading-poetry':3,'supporting-an-opinion':3}[t.id]||2}))];
 const ledger=()=>read('cogniaItemLifecycleV1',{}),archive=()=>read('cogniaAssessmentArchiveV1',[]);

 // 30 Nov: the body of a test's own page, shared by Tests (?test=) and an assessment's page (one per included test tab):
 // three highlights, the facts row, then the item card with the stack of cards behind it.
 let testBodyCount=0;
 function testBody(form,context={}){
  const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
  // 1 Dec: on the Tests and assessment pages a Fractions test previews a 12-item set, so the card stack reads "1 of 12".
  // Each of the assessment's three tests starts at a different item. The real test data is unchanged.
  const fractionPool=()=>{
   const base=((window.cogniaAssessmentForms||[]).find(f=>f.id==='fractions')?.items||[]).filter(item=>item.options?.length);
   const mc=(id,stem,options,correct)=>({id,tier:'basic',type:'Multiple choice',stem,options,correct,marks:1});
   return [...base,
    mc('g5qc2','Which fraction is equivalent to 3/4?',['6/8','4/5','3/8','9/16'],0),
    mc('g5qc3','Add: 2/5 + 1/10.',['3/15','3/10','5/10','2/10'],2),
    mc('g5ap1','A recipe needs 3/4 of a cup of flour. Priya has already added 1/3 of a cup. How much more flour does she need?',['2/1 cups, because you subtract the numerators and the denominators','13/12 cups, because you add the two amounts together','5/12 of a cup, after rewriting both fractions with a denominator of 12','2/12 of a cup, after subtracting the numerators and multiplying the denominators'],2),
    mc('g5ap2','In a garden, tomatoes take up 1/6 of the space and beans take up 2/3. What fraction of the garden is left for flowers?',['1/6 of the garden, after finding that 1/6 + 4/6 = 5/6 is already planted','3/9 of the garden, because you add the numerators and the denominators','5/6 of the garden, because that is how much is planted','1/3 of the garden, after subtracting 2/3 from 1'],0),
    mc('g5ap3','Tom ran 1 1/2 km on Saturday and 2 3/4 km on Sunday. How far did he run altogether?',['3 4/6 km, because you add the whole numbers, the numerators and the denominators','4 1/4 km, after renaming 1/2 as 2/4 and regrouping 5/4 as 1 1/4','3 1/4 km, after adding the fractions but not carrying the whole','4 2/6 km, after adding the numerators over the larger denominator'],1),
    mc('g5px1','Which is greater: 3/5 or 2/3?',['3/5, because 3 is greater than 2','They are equal','3/5, because 5 is greater than 3','2/3, because 2/3 = 10/15 and 3/5 = 9/15'],3),
    mc('g5px2','Subtract: 7/8 − 1/4.',['6/4','5/8','6/8','3/8'],1),
    mc('g5px3','Jo ate 1/3 of a pizza and Ben ate 1/6 of it. How much of the pizza did they eat together?',['2/9 of the pizza, because you add the numerators and the denominators','2/6 of the pizza, after adding the numerators only','1/2 of the pizza, after rewriting 1/3 as 2/6','1/18 of the pizza, after multiplying the denominators'],2)
   ].slice(0,12);
  };
  const ownItems=form.questions||form.items||[];
  const fractionTest=(form.libraryForm||form.id)==='fractions'||context.id==='fractions';
  const pool=fractionTest?fractionPool():[];
  const offset={'Fractions: Quick check':4,'Fractions: Application':8}[form.title]||0;
  const items=pool.length>ownItems.length?[...pool.slice(offset),...pool.slice(0,offset)]:ownItems,n=items.length,uid='tb'+(++testBodyCount);
  const grade=form.grade||context.grade,subject=form.subject||context.subject,standard=form.standard||context.standard,dok=form.dok||context.dok;
  const minutes=Number(form.estimatedMinutes)>0?Number(form.estimatedMinutes):n*2;
  const plural=(c,w)=>c+' '+w+(c===1?'':'s');
  const highlights={fractions:{skills:'Addition, subtraction and equivalence.',results:'78% average score across 1,240 classes.'},algebra:{skills:'Expressions, equations and variables.',results:'74% average score across 860 classes.'},reading:{skills:'Comprehension, evidence and inference.',results:'81% average score across 1,020 classes.'},shapes:{skills:'Shapes, angles, lines and symmetry.',results:'84% average score across 690 classes.'}};
  const key=form.libraryForm||form.id||context.id,h=highlights[key]||highlights[context.id]||{skills:standard?'Aligned to '+standard+'.':'Grade '+grade+' '+subject+'.',results:'Results show once classes take it.'};
  const icons={cap:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',grid:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',layers:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',zap:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',trend:'<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',check:'<path d="M20 6 9 17l-5-5"/>',left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>'};
  const highlight=(icon,title,text)=>`<div class="tests-detail-highlight"><span class="tests-detail-highlight-icon">${svg(icons[icon])}</span><div><p class="text-body-base font-semibold">${title}</p><p class="text-body-small text-muted-foreground">${escape(text)}</p></div></div>`;
  const fact=(icon,value,label)=>`<div class="item item-muted tests-detail-fact">${svg(icons[icon])}<div><dt class="sr-only">${label}</dt><dd class="text-body-base font-semibold">${escape(value)}</dd></div></div>`;
  const root=document.createElement('div');root.className='tests-detail-body';
  // 1 Dec: an assessment's page (context.layout 'about'): "About this test" with its copy and two stats on the left,
  // the facts as icon rows in a light grey panel on the right. The Tests page keeps the highlights and fact tiles.
  const about={fractions:'A short, focused test that checks learners’ understanding of fractions, including addition, subtraction and equivalence. It helps you quickly identify learning gaps and plan targeted support in the classroom.',algebra:'A short, focused test that checks learners’ understanding of expressions, equations and variables. It helps you quickly identify learning gaps and plan targeted support in the classroom.',reading:'A short, focused test that checks learners’ reading comprehension, use of evidence and inference. It helps you quickly identify learning gaps and plan targeted support in the classroom.',shapes:'A short, focused test that checks learners’ understanding of shapes, angles, lines and symmetry. It helps you quickly identify learning gaps and plan targeted support in the classroom.'};
  const aboutText=about[key]||about[context.id]||form.description||('A short, focused Grade '+grade+' '+subject+' test'+(standard?' aligned to '+standard:'')+'. It helps you quickly identify learning gaps and plan targeted support in the classroom.');
  const perf=(h.results||'').match(/(\d+%)[^\d]*([\d,]+) classes/);
  const stat=(path,value,label)=>`<div class="tests-about-stat"><span class="tests-about-stat-icon">${svg(path)}</span><div><p class="text-heading font-semibold">${value}</p><p class="text-body-base text-muted-foreground">${label}</p></div></div>`;
  const row=(icon,label,value)=>`<div class="tests-about-row">${svg(icons[icon])}<dt class="text-body-base text-muted-foreground">${label}</dt><dd class="card text-body-base font-semibold tests-about-value">${escape(value)}</dd></div>`;
  const summary=context.layout==='about'
   ?`<div class="tests-about"><div class="tests-about-copy"><h2 class="text-body-base font-semibold">About this test</h2><p class="text-body-base">${escape(aboutText)}</p>${perf?`<div class="tests-about-stats">${stat(icons.trend,perf[1],'Average success rate')}<div class="separator separator-vertical" aria-hidden="true"></div>${stat('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',perf[2],'Classes have used this test')}</div>`:''}</div><div class="card tests-about-panel"><dl class="card-content tests-about-facts">${row('cap','Grade','Grade '+grade)}${row('grid','Subject',subject||'')}${row('layers','Items',plural(n,'item'))}${row('shield','Standard',standard||'Not set')}${row('clock','Duration','≈ '+minutes+' minutes')}</dl></div></div>`
   :`<div class="tests-detail-highlights">${highlight('target','Builds core skills',h.skills)}${highlight('zap','A ready-to-use test','Spot gaps and build confidence.')}${highlight('trend','Proven results',h.results)}</div>
   <dl class="tests-detail-facts">${fact('cap','Grade '+grade,'Grade')}${fact('grid',subject||'','Subject')}${fact('layers',plural(n,'item'),'Items')}${fact('shield',standard||'Not set','Standard')}${fact('clock','≈ '+minutes+' minutes','Duration')}</dl>`;
  root.innerHTML=`${summary}
   <div class="assessment-detail-question-content tests-detail-items"><section class="card assessment-detail-item-card" aria-label="Item preview"><div class="card-content assessment-detail-item-content"><header class="assessment-detail-item-heading"><h3 class="${context.layout==='about'?'text-body-base':'text-heading'} font-semibold assessment-detail-stem" data-detail-stem></h3><div class="text-body-small assessment-detail-question-meta" data-detail-metadata></div></header><div data-detail-question></div>
    <div class="assessment-detail-question-footer"><div class="assessment-detail-question-navigation"><button class="btn btn-ghost" type="button" aria-label="Previous item" data-detail-prev>${svg(icons.left)}Previous item</button><span class="text-body-small" aria-live="polite" data-detail-position></span><button class="btn btn-ghost" type="button" aria-label="Next item" data-detail-next>Next item${svg(icons.right)}</button></div></div>
   </div></section></div>`;
  const $=sel=>root.querySelector(sel),stackRoot=$('.tests-detail-items'),card=$('.assessment-detail-item-card');
  // 1 Dec: at most two cards wait behind (one per remaining item, up to two). They are the next items in order, wrapping
  // round; hovering a card's edge nudges it right, and clicking it brings that item to the front.
  const stack=Math.min(2,Math.max(0,n-1));stackRoot.dataset.reserve=stack;
  const layers=Array.from({length:stack},(_,k)=>{const layer=document.createElement('button');layer.type='button';layer.className='tests-detail-layer';layer.dataset.layer=k+1;layer.tabIndex=-1;return layer;});
  stackRoot.prepend(...layers.slice().reverse());
  let index=0,shown=0,bringForward=false;
  const show=()=>{
   const item=items[index],itemDok=item?.dok||dok,forward=bringForward||index>shown;
   $('[data-detail-position]').textContent=n?(index+1)+' of '+n:'No items';
   {const stem=item?.stem||item?.question||'';$('[data-detail-stem]').innerHTML=context.layout==='about'&&stem?'<span class="assessment-detail-q" aria-hidden="true">Q:</span> '+escape(stem):escape(stem);}
   $('[data-detail-metadata]').innerHTML=item?'<span class="badge badge-secondary">'+plural(Number(item.marks??item.points??1),'point')+'</span>'+(itemDok?'<span class="badge badge-'+({1:'success',2:'warning',3:'destructive',4:'destructive'}[itemDok]||'secondary')+'" title="Depth of knowledge">DOK '+escape(itemDok)+'</span>':''):'';
   const correctSet=Array.isArray(item?.correct)?item.correct:[item?.correct];
   $('[data-detail-question]').innerHTML=item?'<div class="item-group assessment-detail-options">'+(item.options?.length?item.options.map((option,i)=>{const correct=correctSet.includes(i);return '<div class="item" style="background-color:var('+(correct?'--success-light':'--background')+')"><span class="item-media item-media-icon text-body-base font-semibold tests-option-letter" aria-hidden="true">'+String.fromCharCode(65+i)+'</span><span class="text-body-base"><span class="sr-only">Option '+String.fromCharCode(65+i)+': </span>'+escape(typeof option==='string'?option:option.text??option.label??option.value??'')+'</span>'+(correct?'<span class="text-body-small font-semibold text-success-value assessment-detail-correct">'+svg(icons.check)+'Correct answer</span>':'')+'</div>';}).join(''):'<div class="item"><p class="text-body-small">'+escape(item.sampleAnswer||answer(item))+'</p></div>')+'</div>':'<div class="empty-state"><p class="empty-title">No items in this test yet</p></div>';
   $('.assessment-detail-question-footer').hidden=n<=1;
   $('[data-detail-prev]').disabled=index===0;$('[data-detail-next]').disabled=index>=n-1;
   layers.forEach((layer,k)=>{const target=(index+k+1)%n;layer.setAttribute('aria-label','Show item '+(target+1));layer.onclick=()=>{bringForward=true;index=target;show();};
    if(forward){layer.classList.remove('is-shifting');void layer.offsetWidth;layer.classList.add('is-shifting');}});
   if(forward){card.classList.remove('is-forward');void card.offsetWidth;card.classList.add('is-forward');}
   bringForward=false;shown=index;
  };
  $('[data-detail-prev]').onclick=()=>{if(index>0){index--;show();}};
  $('[data-detail-next]').onclick=()=>{if(index<n-1){index++;show();}};
  show();
  return root;
 }
 window.capRenderTestBody=testBody;
 const isQuestions=/CAP-T05-/.test(page),isReview=page==='CAP-T06-Review.dc.html';
 const questionFilter={bank:'cognia',term:'',type:'Type: All',grade:'',subject:'',standard:'',dok:''};
 function filterQuestions(){
  const selectedType={'Choice':'Multiple choice','Text entry':'Short answer','Extended text':'Extended response'}[questionFilter.type]||questionFilter.type;
  const standard=document.querySelector('[data-builder-standard]')?.value??questionFilter.standard;
  const shownIds=new Set();
  for(const row of document.querySelectorAll('#libraryList .question-card')){
   const type=row.querySelector('.uc-bank-tags .tiny, .row .tiny')?.textContent||'';
   const stem=row.querySelector('h4')?.textContent.toLowerCase()||'';
   const {grade,subject}=window.capBuilderBankContext?.(row)||{};
   const id=row.dataset.bankId;
   const matches=!shownIds.has(id)&&(window.capBuilderBankMatch?window.capBuilderBankMatch(row):row.dataset.itemBank===questionFilter.bank)&&stem.includes(questionFilter.term)
    &&(selectedType==='All types'||type===selectedType)
    &&(!questionFilter.grade||questionFilter.grade===grade)
    &&(!questionFilter.subject||questionFilter.subject===subject)
    &&(!standard||row.dataset.bankStandard===standard)
    &&(!questionFilter.dok||'DOK '+row.dataset.bankDok===questionFilter.dok);
   row.hidden=!matches;
   if(matches)shownIds.add(id);
  }
  const count=shownIds.size;
  const label=document.querySelector('.uc-bank-count');
  if(label)label.textContent=count+(count===1?' item':' items');
  const empty=document.querySelector('[data-bank-empty]');
  if(empty)empty.hidden=count>0;
 }
 if(isQuestions)window.capFilterBuilderQuestions=filterQuestions;
 document.addEventListener('input',e=>{if(isQuestions&&e.target.id==='search'){questionFilter.term=e.target.value.toLowerCase();filterQuestions();}});
 if(isQuestions)document.addEventListener('change',event=>{
  const control=event.target;
  const fields={bankGrade:'grade',bankSubject:'subject',bankStandard:'standard',bankDok:'dok',typeFilter:'type'};
  if(control.matches('[data-builder-standard]'))filterQuestions();
  else if(fields[control.id]){
   questionFilter[fields[control.id]]=control.value;
   filterQuestions();
  }
 });
 if(isQuestions)document.addEventListener('click',e=>{
  const option=e.target.closest('[data-builder-bank]');
  if(!option)return;
  questionFilter.bank=option.dataset.builderBank;
  const menu=option.closest('[role="menu"]');
  menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
  option.setAttribute('aria-current','true');
  filterQuestions();
 });
 /* 19 Nov: one-off clean-up, once per browser. Tests saved while trying out the prototype (many titled
    "New classroom assessment") are cleared and the sample drafts are seeded again, so the Tests table and
    Overview drafts start from the same sample data for every reviewer. */
 try{if(teacher&&!localStorage.getItem('cogniaAssessmentCleanupV2')){const all=JSON.parse(localStorage.getItem('cogniaAssessmentArchiveV1')||'[]'),seen=new Set();localStorage.setItem('cogniaAssessmentArchiveV1',JSON.stringify(all.filter(e=>e&&e.sample&&!seen.has(e.id)&&seen.add(e.id))));localStorage.removeItem('cogniaClientDraftSeedV1');localStorage.setItem('cogniaAssessmentCleanupV2',new Date().toISOString())}}catch{}
 /* 20 Nov: one-off, once per browser. The newest draft still titled "New classroom assessment" (a test saved while
    trying out the prototype) becomes "Geometry quiz", so the first Overview draft and Tests, Drafts read as real work. */
 try{if(teacher&&!localStorage.getItem('cogniaDraftRenameGeometryV1')){const all=JSON.parse(localStorage.getItem('cogniaAssessmentArchiveV1')||'[]');const draft=all.filter(e=>e&&e.status==='draft'&&/^new classroom assessment$/i.test(String(e.title||'').trim())).sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')))[0];if(draft){draft.title='Geometry quiz';if(draft.model)draft.model.title='Geometry quiz';localStorage.setItem('cogniaAssessmentArchiveV1',JSON.stringify(all))}localStorage.setItem('cogniaDraftRenameGeometryV1',new Date().toISOString())}}catch{}
 /* 20 Nov: the default assessment title is now "Fall 2026". One-off, once per browser: anything saved while trying
    out the prototype that still says "New classroom assessment" is renamed (an assessment to "Fall 2026", a
    test inside one to "New test"), so the old default no longer shows anywhere. */
 try{if(!localStorage.getItem('cogniaFall2026TitleV1')){const old=/^new classroom assessment$/i;
  const fix=v=>{if(Array.isArray(v))return v.map(fix);if(!v||typeof v!=='object')return v;const o={};for(const [k,x] of Object.entries(v))o[k]=k==='tests'&&Array.isArray(x)?x.map(t=>t&&old.test(String(t.title||'').trim())?{...fix(t),title:'New test'}:fix(t)):typeof x==='string'&&old.test(x.trim())?'Fall 2026':fix(x);return o};
  for(const store of [localStorage,sessionStorage])for(const key of Object.keys(store)){const raw=store.getItem(key);if(!raw||!/new classroom assessment/i.test(raw))continue;try{store.setItem(key,JSON.stringify(fix(JSON.parse(raw))))}catch{store.setItem(key,raw.replace(/New classroom assessment/gi,'Fall 2026'))}}
  localStorage.setItem('cogniaFall2026TitleV1',new Date().toISOString())}}catch{}
 if(teacher&&!localStorage.getItem('cogniaClientDraftSeedV1')){const entries=archive();for(const f of forms){if(entries.some(e=>e.title===f.title&&e.status==='draft'))continue;const id='sample-'+f.id,questions=(f.items||f.questions).filter(q=>q.tier!=='plus'),test={id,title:f.title,grade:f.grade,subject:f.subject,standard:f.standard,page:f.page,state:{chosen:questions.map(q=>q.id),written:{},edits:{}},questions};entries.push({id:'assessment-'+id,title:f.title,status:'draft',sample:true,updatedAt:new Date(Date.now()-864e5).toISOString(),model:{title:f.title,active:id,origin:'builder',tests:[test]}});}put('cogniaAssessmentArchiveV1',entries);localStorage.setItem('cogniaClientDraftSeedV1','1');}
 window.capUpdateOverviewDraftStack?.();
 // Preserve text immediately: exported blur handlers otherwise lose input when another control redraws the canvas.
 document.addEventListener('input',event=>{if(!isQuestions||!instance)return;const el=event.target;if(!el.closest('.drawer'))return;const f={stem:'',opts:['','','',''],correct:null,marks:'1',...instance.state.form};if(el.id==='wq-stem')f.stem=el.value;else if(/^Option [ABCD]$/.test(el.getAttribute('aria-label')||'')){f.opts=[...f.opts];f.opts['ABCD'.indexOf(el.getAttribute('aria-label').slice(-1))]=el.value;}else return;instance.state.form=f;instance.state.fError='';},true);
 const icon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg>';
 function required(t,q){return !t.libraryForm&&(!!t.state?.edits?.[q.id]||(!!t.state?.written?.[q.id]&&q.origin!=='cognia'));}
 const fingerprint=q=>JSON.stringify([q.stem,q.options,q.correct,q.type,q.marks]);
 function sync(){const m=model();if(!m)return;const records=ledger();let changed=false;
  for(const t of m.tests)for(const q of t.questions||[]){if(!required(t,q))continue;const key=t.id+'/'+q.id,signature=fingerprint(q),old=records[key];
   if(!old||old.signature!==signature){records[key]={version:(old?.version||0)+1,status:'draft',signature,question:JSON.parse(JSON.stringify(q)),test:t.title,standard:t.standard,history:[...(old?.history||[]),...(old?[{version:old.version,status:old.status,question:old.question,approvedAt:old.approvedAt,at:new Date().toISOString()}]:[])]};changed=true;}
  }if(changed)put('cogniaItemLifecycleV1',records);
 }
 function pending(m=model()){const records=ledger();return (m?.tests||[]).flatMap(t=>(t.questions||[]).filter(q=>required(t,q)&&records[t.id+'/'+q.id]?.status!=='approved').map(q=>({t,q,key:t.id+'/'+q.id})));}
 function modal(title,html){document.querySelector('.client-dialog')?.remove();const d=document.createElement('dialog');d.className='client-dialog dialog';d.setAttribute('aria-label',title);d.innerHTML=`<div class="client-dialog-head dialog-header"><h2 class="dialog-title">${escape(title)}</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" data-client-close aria-label="Close dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div>${html}`;document.body.append(d);const focus=document.activeElement;d.querySelector('[data-client-close]').onclick=()=>d.close();d.addEventListener('close',()=>{if(focus?.isConnected)focus.focus();d.remove();});d.showModal();return d;}
 function answer(q){if(q.interactionType==='Order')return q.options.join(', ');return q.options?.length?q.options[q.correct]:'Teacher-scored response; review the expected answer or rubric before use.';}
 function approvalDialog(key){sync();const m=model(),[testId,...parts]=key.split('/'),id=parts.join('/'),t=m.tests.find(t=>t.id===testId),q=t?.questions.find(q=>q.id===id),record=ledger()[key];if(!q||!record)return;
  const d=modal('Review item',`<p class="client-kicker">${escape(t.title)}</p><div class="cap-meta"><span class="badge badge-secondary">Version ${record.version}</span><span class="badge badge-${record.status==='approved'?'success':'secondary'}">${record.status==='approved'?'Approved':'Review required'}</span></div><h3>${escape(q.stem)}</h3><p>Learning standard: ${escape(t.standard||'Not specified')}</p>${q.options?.length?'<ol type="A">'+q.options.map(o=>`<li>${escape(o)}</li>`).join('')+'</ol>':''}<details open><summary>Answer key</summary><p>${escape(answer(q))}</p></details><p>Check accuracy, standard alignment, wording and any supporting content. Approval applies to this version only.</p>${record.history.length?`<details><summary>Version history (${record.history.length})</summary>${record.history.map(h=>`<p>Version ${h.version}: ${escape(h.status)}${h.approvedAt?', approved '+escape(new Date(h.approvedAt).toLocaleString()):''}<br>${escape(h.question?.stem)}</p>`).join('')}</details>`:''}${record.status==='approved'?`<p>Approved by Sara Lee on ${escape(new Date(record.approvedAt).toLocaleString())}</p>`:'<label class="client-confirm"><input type="checkbox" data-item-check> I have reviewed this item and its answer key.</label><button class="btn solid btn-lg" data-approve-item disabled>Approve this version</button>'}<p class="client-small">Prototype record saved in this browser. Production audit and retention requirements are pending.</p>`);
  const check=d.querySelector('[data-item-check]'),button=d.querySelector('[data-approve-item]');if(check)check.onchange=()=>button.disabled=!check.checked;if(button)button.onclick=()=>{const records=ledger();records[key]={...records[key],status:'approved',approvedAt:new Date().toISOString(),approvedBy:'Sara Lee'};put('cogniaItemLifecycleV1',records);d.close();apply();};
 }
 const modelId=m=>'assessment-'+m.tests.map(t=>t.id).join('-');
 function saveSnapshot(status){const m=model();if(!m)return;const entries=archive(),id=modelId(m)+(status==='banked'?'-banked':'');let index=entries.findIndex(e=>e.id===id);if(index>=0&&entries[index].status==='assigned'){entries[index].id=id+'-scheduled-'+Date.parse(entries[index].updatedAt);index=-1;}const entry={id,title:m.title,status,...(index>=0&&entries[index].step?{step:entries[index].step}:{}),updatedAt:new Date().toISOString(),model:JSON.parse(JSON.stringify(m)),delivery:read('cogniaDeliverySessions',null)};if(index<0)entries.unshift(entry);else entries[index]=entry;put('cogniaAssessmentArchiveV1',entries);}
 function preserveCurrent(){const m=model();if(!m)return;const saved=archive().find(e=>e.id===modelId(m));if(saved?.status==='assigned')return;saveSnapshot(saved?.status||'draft');}

 function restore(id,details,target,navigate=url=>location.assign(url)){const entry=archive().find(e=>e.id===id);if(!entry)return;preserveCurrent();const restored=JSON.parse(JSON.stringify(entry.model));if(entry.status==='banked'){const suffix='-reuse-'+Date.now();restored.active+=suffix;restored.tests.forEach(t=>t.id+=suffix);restored.origin='builder';}
  if(restored.overviewDraft && entry.status==='draft'){
   const {stamp,roster}=restored.overviewDraft;
   sessionStorage.setItem('capAssignRosterV1',JSON.stringify({...roster,at:stamp,model:restored.active}));
   if(entry.delivery)put('cogniaDeliverySessions',entry.delivery);
   else localStorage.removeItem('cogniaDeliverySessions');
   target='CAP-T08-AudienceDelivery.dc.html?roster=1';
  }
  /* Details confirmed in the setup dialog on the Assessments table: apply them so the builder opens ready, without asking again. */
  if(details&&window.capAssessmentSetup){const {itemPage,libraryPath,signature}=window.capAssessmentSetup,t=restored.tests.find(t=>t.id===restored.active)||restored.tests[0];Object.assign(t,details,{page:itemPage(details)});if(restored.tests.length===1)restored.title=t.title;put('cogniaAssessmentTestsV1',restored);sessionStorage.setItem('capCreateConfirmed:'+t.id,signature(t));location.href=details.pathway===libraryPath?'CAP-T21-AssessmentLibrary.dc.html':t.page;return;}
  put('cogniaAssessmentTestsV1',restored);navigate(target||(entry.model.tests[0].libraryForm?'CAP-T08-AudienceDelivery.dc.html':entry.model.tests.find(t=>t.id===entry.model.active)?.page||'CAP-T06-Review.dc.html'));}
 /* Opening a saved assessment, 10 Nov: drafts reopen on the step where Save as draft was clicked (1 Create or 2 Review),
    banked ones on step 2 (as a fresh copy) and assigned ones on step 4 Finalize. */
 function openSaved(id,navigate=url=>location.assign(url)){const entry=archive().find(e=>e.id===id);if(!entry)return;
  if(entry.status==='assigned'){preserveCurrent();put('cogniaAssessmentTestsV1',JSON.parse(JSON.stringify(entry.model)));if(entry.delivery)put('cogniaDeliverySessions',entry.delivery);navigate('CAP-T09-ConfirmAssignment.dc.html?view=assigned');return;}
  const stepTwo=entry.status==='banked'||entry.step===2;
  /* Step 1 drafts were already set up, so the item builder opens without the setup dialog. */
  if(!stepTwo&&window.capAssessmentSetup){
   const t=entry.model.tests.find(t=>t.id===entry.model.active)||entry.model.tests[0];
   if(t){
    const settings=t===entry.model.tests[0]?{...t,title:entry.model.title||t.title}:t;
    sessionStorage.setItem('capCreateConfirmed:'+t.id,window.capAssessmentSetup.signature(settings));
   }
  }
  restore(id,null,stepTwo?'CAP-T06-Review.dc.html?stage=details':null,navigate);}
 window.capRestoreWork=restore;window.capReadyToAssign=()=>archive().filter(e=>e.status==='draft'&&e.model.tests.some(t=>t.questions?.length)&&!pending(e.model).length);window.capOpenSaved=openSaved;window.capStartLibraryForm=(id,options)=>startForm(id,null,options);
 window.capPreserveAssessment=preserveCurrent;
 /* 22 Dec (person): every booklet's Save is an icon. It saves, then this dialog says where to find it. */
 window.capSavedDialog=(kind='test',trigger)=>{
  const items=kind==='item',d=document.createElement('dialog');d.className='dialog dialog-success dialog-sm';d.setAttribute('aria-labelledby','cap-saved-title');d.setAttribute('aria-describedby','cap-saved-copy');
  d.innerHTML='<span class="dialog-success-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span><h2 class="dialog-title" id="cap-saved-title">Saved to '+(items?'My items':'My tests')+'</h2><p class="dialog-description" id="cap-saved-copy">You can find it in '+(items?'Item Library, under My items.':'Assessment Builder, under My tests.')+'</p><div class="dialog-footer"><button type="button" class="btn btn-lg" autofocus>OK</button></div>';
  (trigger?.closest('.theme-assessments')||document.body).append(d);
  d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>{d.remove();if(trigger?.isConnected)trigger.focus();});d.showModal();return d;
 };
 function saveLibraryTest(form){const entries=archive(),id='saved-library-'+form.id;if(entries.some(e=>e.id===id))return;const test={...structuredClone(form),questions:structuredClone(form.questions||[])};entries.push({id,title:form.title,status:'banked',updatedAt:new Date().toISOString(),model:{title:form.title,origin:'saved-library',active:test.id,tests:[test]}});put('cogniaAssessmentArchiveV1',entries);}
 window.capSaveToMyTests=trigger=>{const m=model();if(!m?.tests?.length)return;
  if(m.overviewDraft){
   // Save edited questions and delivery together, not a bookmark to the library original.
   m.origin='builder';
   put('cogniaAssessmentTestsV1',m);
   saveSnapshot('draft');
  }else if(m.origin==='library')m.tests.forEach(t=>saveLibraryTest(forms.find(f=>f.id===t.libraryForm)||t));
  else{const saved=archive().find(e=>e.id===modelId(m));saveSnapshot(!saved||saved.status==='assigned'?'draft':saved.status);}
  window.capSavedDialog('test',trigger);};
 /* 22 Dec (person): Add test on a booklet. The new test is named on Create your test (add=1), gets its items, and joins
    the same assessment. Nothing changes until that page continues. base is the assessment to start from when the
    booklet is a preview; without it the assessment being edited is used. */
 const ADD='capAddTestV1';
 window.capStartAddTest=({back,base=null,delivery=null})=>{sessionStorage.setItem(ADD,JSON.stringify({back,base,delivery}));location.assign('CAP-T04-Setup.dc.html?create=scratch&add=1');};
 window.capAddTestContext=()=>{try{return JSON.parse(sessionStorage.getItem(ADD));}catch{return null;}};
 window.capCommitAddTest=(test,settings)=>{
  const ctx=window.capAddTestContext()||{};if(ctx.base)preserveCurrent();
  const m=ctx.base||model();if(!m?.tests?.length)return false;
  const old=modelId(m),entries=archive(),draft=entries.find(e=>e.id===old&&e.status==='draft');
  m.tests.push(test);m.active=test.id;m.settings={...(m.settings||{}),...settings};delete m.directLibraryAssignment;if(m.origin==='library')m.origin='builder';
  put('cogniaAssessmentTestsV1',m);
  if(ctx.base){if(ctx.delivery)put('cogniaDeliverySessions',ctx.delivery);else localStorage.removeItem('cogniaDeliverySessions');}
  if(draft){put('cogniaAssessmentArchiveV1',entries.filter(e=>e!==draft));saveSnapshot('draft');}
  sessionStorage.setItem(ADD,JSON.stringify({back:'CAP-T06-Review.dc.html?stage=details',testId:test.id}));return true;};
 /* Leaving Create your test goes back to the booklet; a new test that never got items is taken out again. */
 window.capLeaveAddTest=()=>{const ctx=window.capAddTestContext(),m=model(),t=m?.tests.find(t=>t.id===ctx?.testId);
  if(t&&!(t.questions||[]).length&&m.tests.length>1){m.tests=m.tests.filter(x=>x!==t);m.active=m.tests[0].id;put('cogniaAssessmentTestsV1',m);}
  location.assign(ctx?.back||'CAP-T06-Review.dc.html?stage=details');};

 if(page==='CAP-T03-Assessments.dc.html'){
  const query=new URLSearchParams(location.search);
  const name=query.get('associated'),fromItem=query.get('fromItem');
  if(name&&fromItem){
   const items=window.capItemBankData().filter(item=>item.assoc.some(([title])=>title===name));
   const source=items.find(item=>item.id===fromItem);
   if(source){
    // Register the linked sample once in the same archive used by Tests and its editor.
    const testId='item-bank-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    const id='assessment-'+testId,entries=archive();
    if(!entries.some(entry=>entry.id===id)){
     const subject=source.subject==='ELA'?'English':'Mathematics';
     const questions=items.map(item=>({
      id:'bank-'+item.id,stem:item.stem,type:item.type,standard:item.std,marks:1,origin:'cognia',
      options:item.opts||[],correct:item.correct?.[0]??null,sampleAnswer:item.sample||'',
      ...(item.correct?.length>1?{correctAnswers:item.correct}:{}),
     }));
     const test={id:testId,title:name,grade:source.grade,subject,standard:source.std,
      page:subject==='English'?'CAP-T05-Reading.dc.html':'CAP-T05-Questions.dc.html',
      state:{chosen:questions.map(q=>q.id),written:Object.fromEntries(questions.map(q=>[q.id,q])),edits:{}},questions};
     entries.push({id,title:name,status:'draft',step:2,sample:true,updatedAt:new Date().toISOString(),
      model:{title:name,origin:'builder',active:testId,tests:[test]}});
     put('cogniaAssessmentArchiveV1',entries);
    }
    openSaved(id,path=>{
     const destination=new URL(path,location.href);
     destination.searchParams.set('fromItem',fromItem);
     location.replace(destination.href);
    });
    return;
   }
  }
 }
 window.capStartForm=(id)=>startForm(id);
 function startForm(id,draftId,options={}){
  const form=forms.find(f=>f.id===id)
   ||(options.directAssignment&&(window.cogniaAssessmentTemplates||[]).find(f=>f.id===id));
  if(!form)return false;
  const draft=draftId&&archive().find(entry=>entry.id===draftId&&entry.status==='draft'&&entry.model?.tests?.length);
  if(draftId&&!draft)return false;
  const current=model(),sameDraft=Boolean(draft&&current&&modelId(current)===draft.id);
  const delivery=draft?(sameDraft?read('cogniaDeliverySessions',null):draft.delivery):null;
  if(!sameDraft)preserveCurrent();
  const questions=JSON.parse(JSON.stringify(form.questions));
  const test={id:'library-'+Date.now(),title:form.title,grade:form.grade,subject:form.subject,standard:form.standard,
   page:form.page,libraryForm:form.id,state:{chosen:questions.map(q=>q.id),written:{},edits:{}},questions};
  const assessment=draft?JSON.parse(JSON.stringify(sameDraft?current:draft.model)):
   {title:options.title||form.title,active:test.id,tests:[],origin:'library'};
  if(options.directAssignment)assessment.directLibraryAssignment=true;
  if(options.overviewDraft)assessment.overviewDraft=options.overviewDraft;
  if(!draft&&options.assessmentSettings){
   assessment.settings=options.assessmentSettings;
   for(const key of ['description','resource','notes'])test[key]=options[key]||'';
  }
  if(options.tests?.length){
   const included=options.tests.map((source,index)=>{
    const questions=JSON.parse(JSON.stringify(source.questions||source.items||[]));
    return {...test,id:test.id+'-'+index,title:source.title,grade:source.grade||test.grade,subject:source.subject||test.subject,standard:source.standard||test.standard,
     state:{chosen:questions.map(question=>question.id),written:{},edits:{}},questions};
   });
   assessment.tests.push(...included);
   assessment.active=included[0].id;
  }else assessment.tests.push(test);
  put('cogniaAssessmentTestsV1',assessment);
  if(delivery)put('cogniaDeliverySessions',delivery);else localStorage.removeItem('cogniaDeliverySessions');
  if(draft){
   const updated={...draft,id:modelId(assessment),title:assessment.title,step:2,updatedAt:new Date().toISOString(),model:assessment,delivery};
   put('cogniaAssessmentArchiveV1',archive().map(entry=>entry.id===draft.id?updated:entry));
  }
  const usage=read('cogniaLibraryUsageV1',{});usage[id]=Date.now();put('cogniaLibraryUsageV1',usage);
  try{
   if(window.capAssessmentSetup)sessionStorage.setItem('capCreateConfirmed:'+test.id,window.capAssessmentSetup.signature(test));
   sessionStorage.setItem('capLibraryReturn',/CAP-T0[5-9]-|CAP-T10-/.test(page)?'CAP-T21-AssessmentLibrary.dc.html':page);
  }catch{}
  if(options.stay)return true;
  location.href=options.directAssignment?'CAP-T08-AudienceDelivery.dc.html':'CAP-T06-Review.dc.html?stage=details';
  return true;
 }
 function mountLibraryDraftMenu(formId,dropdown){
  const trigger=dropdown.querySelector('#al-use-test-trigger'),menu=dropdown.querySelector('#al-use-test-menu');
  const branch=menu.querySelector('.al-draft-branch'),add=branch.querySelector('button'),submenu=branch.querySelector('.menu');
  const savedDate=new Intl.DateTimeFormat(undefined,{dateStyle:'medium'});
  const savedClock=new Intl.DateTimeFormat(undefined,{timeStyle:'medium'});
  const savedTime=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'medium'});
  let openedByHover=false;
  function closeDrafts(){
   submenu.hidden=true;
   submenu.replaceChildren();
   add.setAttribute('aria-expanded','false');
  }
  function openDrafts(focus=false){
   if(submenu.hidden){
    const today=savedDate.format(Date.now()),datesByName=new Map();
    const drafts=archive().filter(entry=>entry.status==='draft'&&entry.model?.tests?.length)
     .map(draft=>{
      const name=draft.title||draft.model.title,timestamp=Date.parse(draft.updatedAt);
      const date=Number.isFinite(timestamp)?savedDate.format(timestamp):'';
      const key=JSON.stringify([name,date]);
      datesByName.set(key,(datesByName.get(key)||0)+1);
      return {draft,name,timestamp,date,key};
     }).sort((a,b)=>(b.timestamp||0)-(a.timestamp||0));
    submenu.innerHTML=drafts.length?drafts.map(({draft,name,timestamp,date,key})=>{
     const dateLabel=date===today?'Today':date;
     const saved=date
      ?`<time class="al-draft-saved text-muted-foreground" datetime="${escape(draft.updatedAt)}" title="Last saved ${escape(savedTime.format(timestamp))}">${escape(dateLabel)}${datesByName.get(key)>1?' at '+escape(savedClock.format(timestamp)):''}</time>`
      :'<span class="al-draft-saved text-muted-foreground">Save time unavailable</span>';
     return `
     <button type="button" class="menu-item" role="menuitem" tabindex="-1" data-library-draft="${escape(draft.id)}">
      <span class="al-draft-copy"><span class="al-draft-name text-body-small font-semibold">${escape(name)}</span>${saved}</span>
      <span class="badge badge-warning al-draft-count">${draft.model.tests.length} ${draft.model.tests.length===1?'Test':'Tests'}</span>
     </button>`;
    }).join(''):`
      <p class="al-draft-status text-body-small text-muted-foreground" role="presentation">No saved drafts</p>
      <button type="button" class="menu-item" role="menuitem" tabindex="-1" data-start-form="${escape(formId)}">Start from scratch</button>`;
    submenu.hidden=false;
    add.setAttribute('aria-expanded','true');
   }
   if(focus)submenu.querySelector('[role="menuitem"]')?.focus();
  }
  function closeMenu(){
   menu.hidden=true;
   trigger.setAttribute('aria-expanded','false');
   openedByHover=false;
   closeDrafts();
  }
  trigger.addEventListener('pointerenter',event=>{
   if(event.pointerType!=='mouse'||!menu.hidden)return;
   menu.hidden=false;
   trigger.setAttribute('aria-expanded','true');
   openedByHover=true;
  });
  trigger.addEventListener('click',event=>{
   if(!openedByHover||menu.hidden)return;
   event.stopPropagation();
   openedByHover=false;
   menu.querySelector('[role="menuitem"]').focus();
  });
  dropdown.addEventListener('pointerleave',event=>{
   if(event.pointerType==='mouse'&&openedByHover&&!menu.contains(document.activeElement))closeMenu();
  });
  branch.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')openDrafts();});
  branch.addEventListener('pointerleave',event=>{
   if(event.pointerType==='mouse'&&!submenu.contains(document.activeElement))closeDrafts();
  });
  branch.addEventListener('focusout',event=>{
   if(event.relatedTarget&&!branch.contains(event.relatedTarget))closeDrafts();
  });
  add.addEventListener('click',event=>{
   event.stopPropagation();
   openDrafts(true);
  });
  submenu.addEventListener('click',event=>{
   const pick=event.target.closest('[data-library-draft]');
   if(pick&&!startForm(formId,pick.dataset.libraryDraft)){
    event.stopPropagation();
    closeDrafts();openDrafts(true);
   }
  });
  menu.addEventListener('keydown',event=>{
   if(event.target===add&&['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();event.stopPropagation();openDrafts(true);return;
   }
   if(!submenu.contains(event.target)){
    if(['ArrowUp','ArrowDown','Home','End'].includes(event.key))closeDrafts();
    return;
   }
   if(event.key==='Tab'){closeMenu();trigger.focus();return;}
   if(['Escape','ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();event.stopPropagation();closeDrafts();add.focus();return;
   }
   const items=[...submenu.querySelectorAll('[role="menuitem"]')];
   const index=items.indexOf(document.activeElement);
   const destinations={ArrowDown:(index+1)%items.length,ArrowUp:(index-1+items.length)%items.length,Home:0,End:items.length-1};
   if(!Object.hasOwn(destinations,event.key))return;
   event.preventDefault();event.stopPropagation();items[destinations[event.key]]?.focus();
  });
  new MutationObserver(()=>{if(menu.hidden){openedByHover=false;closeDrafts();}})
   .observe(menu,{attributes:true,attributeFilter:['hidden']});
 }
 function libraryPreview(id){const f=forms.find(f=>f.id===id);if(!f)return;const d=modal(f.title,`<p>Complete Cognia form for Grade ${f.grade} ${escape(f.subject)}, standard ${escape(f.standard)}</p><p>This form is assigned as provided. Editing and customisation are not part of this proposed flow.</p>${f.questions.map((q,i)=>`<section class="client-preview-question"><h3>${i+1}. ${escape(q.stem)}</h3>${q.options?.length?'<ol type="A">'+q.options.map(o=>`<li>${escape(o)}</li>`).join('')+'</ol>':''}<details><summary>Answer key</summary><p>${escape(answer(q))}</p></details></section>`).join('')}<div class="client-dialog-actions dialog-footer"><button class="btn solid btn-lg" data-assign-form="${f.id}">Use complete assessment <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></button></div>`);d.querySelector('[data-assign-form]').onclick=()=>startForm(id);}
 const libState={selected:new URLSearchParams(location.search).get('test')||(location.hash.match(/^#form-([\w-]+)$/)||[])[1]||null,term:'',grade:'',subject:'',format:'',sort:'recent',filters:false,source:['mine','banked'].includes(new URLSearchParams(location.search).get('view'))?'banked':'library'};
 /* 19 Nov: a Cognia test opened from Tests (#form-<id>) shows only its preview, with a back chevron to the Cognia tests tab. */
 const libSingle=!!libState.selected;
 function renderLibrary(){
  const root=document.getElementById('assessment-library');if(!root)return;
  root.className='al-library tests-preview-library tests-discovery-page';
  /* A test opened from Tests keeps Tests as the current nav item. */
  if(libSingle){const markTests=()=>document.querySelectorAll('.hubnav a').forEach(link=>{const tests=link.getAttribute('href')==='CAP-T21-AssessmentLibrary.dc.html';link.classList.toggle('on',tests);if(tests)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});markTests();if(!window.capSingleNavWatch){window.capSingleNavWatch=new MutationObserver(()=>{const cur=document.querySelector('.hubnav a[aria-current="page"]');if(cur&&cur.getAttribute('href')!=='CAP-T21-AssessmentLibrary.dc.html')markTests();});window.capSingleNavWatch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current','class']});}}
  const area=libState.area||'';
  const archived=archive();
  // Keep the library original available, but hide the seeded practice draft behind its personal copy.
  const personalSources=new Set(archived.filter(e=>e.status==='draft' && e.model?.overviewDraft)
   .flatMap(e=>e.model.tests.map(t=>'assessment-sample-'+t.libraryForm)));
  const personalEntries=archived.filter(entry=>!(entry.sample && personalSources.has(entry.id)) && entry.model?.tests?.length && entry.status!=='assigned' && entry.model.origin!=='library' && !(entry.status==='draft' && archive().some(saved=>saved.status==='banked'&&saved.id===entry.id+'-banked')));
  const currentTests=model();
  if(currentTests&&currentTests.origin!=='library'&&!archive().some(e=>e.status==='assigned'&&e.id===modelId(currentTests))&&currentTests?.tests?.some(test=>!personalEntries.some(entry=>entry.model.tests.some(saved=>saved.id===test.id))))personalEntries.unshift({id:'current',title:currentTests.title,model:{...currentTests,tests:currentTests.tests.filter(test=>!personalEntries.some(entry=>entry.model.tests.some(saved=>saved.id===test.id)))}});
  const bankedTests=personalEntries.flatMap(entry=>(entry.model?.tests||[]).map((test,index)=>({...test,id:'banked-'+entry.id+'-'+index,banked:true,readOnly:entry.model.origin==='saved-library',lifecycle:entry.status==='banked'||entry.status==='ready'?'Ready':'Draft',sourceTest:test,assessmentTitle:entry.title,questions:test.questions||test.items||[]})));
  const allTests=[...forms,...bankedTests];
  const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
  const searchIcon=svg('<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />');
  const closeIcon=svg('<path d="M18 6 6 18" /><path d="m6 6 12 12" />');
  const chevronDown=svg('<path d="m6 9 6 6 6-6"/>');
  const chevronLeft=svg('<path d="m15 18-6-6 6-6"/>');
  const newTestIcon=svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M9 15h6" /><path d="M12 18v-6" />');
  const chevron=svg('<path d="m9 18 6-6-6-6"/>');
  const check=svg('<path d="M20 6 9 17l-5-5" />');
  const testFileIcon=svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>');
  const listIcon=svg('<path d="M3 5h.01" /><path d="M3 12h.01" /><path d="M3 19h.01" /><path d="M8 5h13" /><path d="M8 12h13" /><path d="M8 19h13" />');
  const subjectIcons={
   Mathematics:svg('<rect width="16" height="20" x="4" y="2" rx="2" /><line x1="8" x2="16" y1="6" y2="6" /><line x1="16" x2="16" y1="14" y2="18" /><path d="M16 10h.01" /><path d="M12 10h.01" /><path d="M8 10h.01" /><path d="M12 14h.01" /><path d="M8 14h.01" /><path d="M12 18h.01" /><path d="M8 18h.01" />'),
   English:svg('<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />'),
  };
  const formatNames={'Text entry':'Short answer','Extended text':'Extended response'};
  const formatOf=item=>formatNames[item.type]||item.displayType||item.type||'Item';
  const formatsOf=form=>{
   const types=[...new Set(form.questions.map(formatOf))];
   return [...new Set([form.format,...types,...(types.length>1?['Mixed formats']:[])].filter(Boolean))];
  };
  const areaTests=libState.source==='library'?allTests.filter(f=>!f.banked&&(!area||f.subject===area)):bankedTests.filter(f=>(!area||f.subject===area));const grades=[...new Set(areaTests.map(form=>String(form.grade)))].sort((a,b)=>Number(a)-Number(b));
  const subjects=[...new Set(allTests.map(form=>form.subject))].sort();
  const formats=[...new Set(areaTests.flatMap(formatsOf))].sort();
  const itemCount=count=>count+(count===1?' item':' items');
  const pointCount=count=>count+(count===1?' point':' points');
  const scope=form=>'Grade '+escape(form.grade)+' '+escape(form.subject);
  const select=(key,label,defaultLabel,choices)=>`
   <div class="field"><label class="sr-only" for="form-${key}">${label}</label>
    <span class="select-wrap"><select class="select select-md" data-native id="form-${key}" data-library-filter="${key}">
     ${defaultLabel?`<option value="">${defaultLabel}</option>`:''}
     ${choices.map(([value,text])=>`<option value="${escape(value)}">${escape(text)}</option>`).join('')}
    </select></span>
   </div>`;
  const pairs=values=>values.map(value=>[value,value]);
  // 30 Nov: Tests as cards. Title with an icon and a line of description, Create test on the right; the tabs with search
  // and filter on the right (grade, subject, difficulty and format live in the filter); a card opens the test preview.
  const testDescriptions={fractions:'Builds fraction fluency through addition, subtraction and equivalence.',algebra:'Introduce and practise simple algebraic expressions and equations.',reading:'Develops comprehension through short texts and inference questions.',shapes:'Explore 2D shapes, angles, lines and symmetry.'};
  const descriptionOf=form=>form.cardDescription||testDescriptions[form.libraryForm||form.id]||form.description||(form.assessmentTitle?'From '+form.assessmentTitle+'.':'');
  const dokTone={1:'success',2:'warning',3:'destructive',4:'destructive'};
  // 30 Nov: each test card leads with its topic icon (Lucide), falling back to its subject.
  const topicIcons=window.cogniaTopicIcons||{};
  const topicIconOf=form=>{const source=forms.find(f=>f.id===(form.libraryForm||form.id));const key=form.topicIcon||source?.topicIcon;if(topicIcons[key])return topicIcons[key];const m=subjectIcons[form.subject]||(/english/i.test(form.subject)?subjectIcons.English:subjectIcons.Mathematics);return m.replace(/^<svg[^>]*>|<\/svg>$/g,'');};
  // 2 Dec: library cards match the Assessment library cards (assessment-setup-dialog.js libraryCardMarkup): same badge tone per topic.
  const standardBadgeOf=form=>({success:'badge-success',info:'badge-info',warning:'badge-warning',accent:'badge-theme-light'})[{fractions:'success',algebra:'accent','ratio-proportion':'accent',reading:'info',measurement:'info',shapes:'warning','data-graphics':'success','word-problems':'warning'}[form.libraryForm||form.id]||'info'];
  const doks=[...new Set(areaTests.map(form=>form.dok).filter(Boolean))].sort();
  /* 7 Dec 2026: the intent-led layer (tests-intent.js) adds the intent, Recommended tests and the test evaluation. */
  const TI=window.capTestsIntent&&window.capItemIntent?window.capTestsIntent:null;
  if(TI){
   if(libState.source==='recommended')libState.source='library';
   TI.setContext({personal:libState.source==='banked',forms,testUrl:(id,withIntent)=>testUrl(id,withIntent),rerender:()=>renderLibrary(),redraw:()=>draw(),useRecommended:()=>{libState.source='library';},leaveRecommended:()=>{libState.source='library';},setTerm:(term,quiet)=>{libState.term=term;if(!quiet)draw();},applyFilters:(i,scopeGrade)=>{libState.grade=scopeGrade||'';libState.subject=i&&i.subject?subjects.find(x=>window.capItemIntent.testAsItem({subject:x}).subject===i.subject)||'':'';if(libState.subject)libState.area=libState.subject;}});
  }
  // 15 Dec 2026: under the find bar, the subject toggle on the left and Grade, Standards, DOK and Type on the right (as on Items).
  const checkIcon=svg('<path d="M20 6 9 17l-5-5"/>');
  const filtersHtml=`<div class="cap-find-filters"><div class="tabs-list" role="group" aria-label="Subject">${[['English','ELA'],['Mathematics','Math'],['Science','Science'],['Social Studies','Social Studies']].map(([v,l])=>'<button class="tab" type="button" data-test-area="'+v+'" aria-pressed="'+String(area===v)+'">'+(area===v?checkIcon:'')+l+'</button>').join('')}</div><div class="cap-find-selects" id="al-filters" role="group" aria-label="Filter tests">
   ${select('grade','Grade','Grade: All',grades.map(grade=>[grade,'Grade '+grade]))}
   ${select('standard','Standards','Standards: All',pairs([...new Set(areaTests.map(f=>f.standard).filter(Boolean))].sort()))}
   ${select('dok','DOK','DOK: All',doks.map(level=>[String(level),'DOK '+level]))}
   ${select('format','Type','Type: All',pairs(formats))}
  </div></div>`;
  root.innerHTML=`
   <header class="al-page-heading tests-page-heading">
    <div class="tests-heading-title ib-page-title"><h1 class="text-heading font-semibold">Assessment Builder</h1></div></header>
   <div class="al-source-toolbar"><div class="tabs-list assessment-source-switcher" role="tablist" aria-label="Test source"><button class="tab" id="test-library-tab" type="button" role="tab" data-test-source="library" aria-selected="${libState.source==='library'}" tabindex="${libState.source==='library'?0:-1}" aria-controls="test-source-panel">${svg('<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>')}Test library</button><button class="tab" id="my-tests-tab" type="button" role="tab" data-test-source="banked" aria-selected="${libState.source==='banked'}" tabindex="${libState.source==='banked'?0:-1}" aria-controls="test-source-panel">${svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>')}My tests</button></div>${libState.source==='banked'?'<button class="btn btn-ghost al-source-create" type="button" data-create-test><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Create test</button>':''}</div>
   ${TI?TI.intentHtml({term:libState.term,filtersHtml}):`<section class="cap-find" aria-label="Find tests"><div class="search search-lg" role="search">${searchIcon.replace('<svg','<svg class="search-icon"')}<input class="input search-input" id="tests-intent-text" type="search" placeholder="Enter a keyword or standard code, e.g. 5.NF.A.1" aria-label="Search by keyword or standard code" autocomplete="off" value="${escape(libState.term)}"><span class="tooltip-wrap search-clear"><button type="button" class="btn btn-ghost btn-icon btn-sm" aria-label="Clear search">${closeIcon}</button><span class="tooltip" role="tooltip">Clear search</span></span></div>${filtersHtml}</section>`}
   ${TI?`<div class="tests-found"><p class="text-body-base text-muted-foreground" id="tests-count" role="status" aria-live="polite"></p><div class="tests-found-aside" id="tests-found-aside"></div></div><div id="tests-match-host"></div>`:''}
   <div class="tests-intent-layout" id="test-source-panel"><ul class="cap-test-tiles" id="form-results" style="list-style:none;padding:0" aria-label="Tests"></ul><div id="tests-eval-host"></div></div>`;
  const $=selector=>root.querySelector(selector);
  const search=$('#tests-intent-text'),filters=$('#al-filters');
  let panel=null;
  const fields=[...filters.querySelectorAll('select')];
  fields.forEach(field=>field.value=libState[field.dataset.libraryFilter]||'');
  // 30 Nov: grade, subject, items and time under the test title, the same tags as an assessment on Assessments.
  const chipIcons={cap:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',grid:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',help:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'};
  // 30 Nov: a test opens on its own page (?test=<id>): back arrow, title, description and tags, Use test on the right;
  // facts underneath, then the item card with Previous and Next inside it.
  const testUrl=(id,withIntent=false)=>{const q=new URLSearchParams(location.search);q.delete('test');q.delete('intent');if(id&&withIntent)q.set('intent','1');if(libState.source==='banked')q.set('view','mine');else q.delete('view');if(id)q.set('test',id);const s=q.toString();return location.pathname+(s?'?'+s:'');};
  function classGrade(){let c='';try{c=sessionStorage.getItem('capOverviewStartingClassV1')||''}catch{}return (/^Grade [4-7][A-K]$/.test(c)?c:'Grade 5A').slice(6,7);}
 function openPreview(form){
   const saved=read('capSavedTestsV1',[]);
   root.className='al-library tests-detail-page tf-page library-booklet';
   root.innerHTML=`
    <header class="tf-hero tests-detail-header">
     <h1 class="text-heading font-semibold tests-detail-title">${escape(form.title)}</h1>
     <div class="tests-detail-actions">
      <div class="tests-detail-use">${form.banked?`<button type="button" class="btn" data-use-banked="${escape(form.id)}">${form.lifecycle==='Draft'?'Continue test':'Assign test'}</button>`:`<div class="tests-preview-use bv2-use"><button type="button" class="btn btn-ghost btn-icon" data-save-library-test="${escape(form.id)}" aria-label="Save"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg></button><button type="button" class="btn" data-start-form="${escape(form.id)}">Assign</button></div>`}</div>
     </div>
    </header>`;
   if(!form.banked){root.querySelector('[data-save-library-test]').onclick=e=>{saveLibraryTest(form);window.capSavedDialog('test',e.currentTarget);};}
   const seed=document.createElement('div');seed.className='reviewgrid';seed.hidden=true;
   seed.innerHTML='<aside><section><textarea id="instructions"></textarea><input id="timeLimit"><label><input id="reviewed" type="checkbox"></label></section></aside>';root.append(seed);
   const test=structuredClone(form.sourceTest||form);test.id=form.id;test.questions=structuredClone(form.questions||[]);test.description=test.description||descriptionOf(form);
   if(new URLSearchParams(location.search).get('intent')==='1'&&window.capTestsIntent?.complete())test.intent=structuredClone(window.capTestsIntent.intent());
   const libraryModel={title:form.title,active:test.id,tests:[test],settings:{...(test.assessmentSettings||{})}};
   const node=markup=>{const template=document.createElement('template');template.innerHTML=markup.trim();return template.content.firstElementChild;};
   const insight={fractions:{skills:'Expressions, equations and variables',average:78,classes:1240},algebra:{skills:'Expressions, equations and variables',average:74,classes:860},reading:{skills:'Evidence, inference and main idea',average:81,classes:1020},shapes:{skills:'Shapes, angles, lines and symmetry',average:84,classes:690}}[form.libraryForm||form.id];
   const performance=form.performance||insight;
   window.capReferenceDetails(root,{model:()=>libraryModel,active:m=>m.tests[0],save:()=>{},esc:escape,node,libraryPreview:true,onAddTest:()=>{
    // An unfinished test of the teacher's own keeps its assessment; any other test starts a new one from a copy.
    const entry=form.banked&&form.lifecycle==='Draft'&&personalEntries.find(e=>form.id.startsWith('banked-'+e.id+'-'));
    if(entry){const current=entry.id==='current';window.capStartAddTest({back:location.href,base:structuredClone(current?model():entry.model),delivery:current?read('cogniaDeliverySessions',null):entry.delivery||null});return;}
    const questions=structuredClone(test.questions),copy={...structuredClone(test),id:'test-'+Date.now(),libraryForm:form.banked?(form.readOnly?form.sourceTest.id:undefined):form.id,questions,state:{chosen:questions.map(q=>q.id),written:{},edits:{}}};
    window.capStartAddTest({back:location.href,base:{title:form.title,active:copy.id,tests:[copy],settings:libraryModel.settings,origin:'builder'}});
   },insights:insight||performance?{skills:form.skills||insight?.skills,average:performance?.average,classes:performance?.classes}:null});
   
   const backToTests=root.querySelector('[aria-label="Back to tests"]');if(backToTests)backToTests.href=testUrl(null);
   document.title='Teacher · '+form.title;
  }
  function draw(){
   const term=libState.term.trim().toLowerCase(),usage=read('cogniaLibraryUsageV1',{});
   const countEl=$('#tests-count'),matchHost=$('#tests-match-host'),evalHost=$('#tests-eval-host');$('#tests-found-aside')?.replaceChildren();
   if(TI&&libState.source==='library'&&TI.complete()){
    const filtered=forms.filter(form=>(!area||form.subject===area)&&(!term||(form.title+' '+form.standard).toLowerCase().includes(term))&&(!libState.grade||String(form.grade)===libState.grade)&&(!libState.subject||form.subject===libState.subject)&&(!libState.standard||form.standard===libState.standard)&&(!libState.dok||String(form.dok)===libState.dok)&&(!libState.format||formatsOf(form).includes(libState.format))&&(!libState.access||libState.access===((form.banked&&!form.readOnly)?'editable':'readonly')));
    if(TI.state.loading){$('#form-results').innerHTML='<li class="tests-card-empty" aria-busy="true"><p class="sr-only" role="status">Matching tests to your intent</p></li>'+[1,2,3].map(()=>'<li aria-hidden="true"><div class="card tests-tile"><div class="card-content tests-tile-body"><div class="skeleton ib-skeleton-title"></div><div class="skeleton ib-skeleton-line"></div><div class="skeleton ib-skeleton-line"></div></div></div></li>').join('');if(countEl)countEl.textContent='';if(matchHost)matchHost.innerHTML='';if(evalHost)evalHost.innerHTML='';return;}
    const rec=TI.recommended(filtered);
    if(countEl)countEl.textContent='';
    if(matchHost)matchHost.innerHTML=rec.alert;
    $('#form-results').innerHTML=rec.cards||((term||libState.grade||libState.subject||libState.dok||libState.format||libState.access)?`<li class="tests-card-empty"><div class="empty-state" role="status"><span class="empty-media">${searchIcon}</span><p class="empty-title">No matching tests fit your filters</p><p>Clear your search or filters to see every matching test.</p><button type="button" class="btn btn-outline" data-clear-library>Clear filters</button></div></li>`:'');
    if(evalHost)evalHost.innerHTML=TI.evaluation(forms);
    $('#test-source-panel').classList.toggle('is-evaluating',!!evalHost?.innerHTML);
    return;
   }
   if(matchHost)matchHost.innerHTML='';if(evalHost)evalHost.innerHTML=TI?TI.evaluation([...forms,...bankedTests]):'';$('#test-source-panel').classList.toggle('is-evaluating',!!evalHost?.innerHTML);
   if(libState.source==='library'&&!area&&!term&&!libState.grade&&!libState.subject&&!libState.standard&&!libState.dok&&!libState.format&&!libState.access&&!libState.showAll){
    if(countEl)countEl.textContent='';
    const bg=classGrade(),bc=forms.filter(form=>form.subject==='Mathematics'&&String(form.grade)===bg).length;
    $('#form-results').innerHTML=`<li class="tests-card-empty"><section class="ibx-welcome" aria-labelledby="tests-empty-title"><div class="empty-state empty-state-hero empty-state-floating"><div class="empty-tiles empty-tiles-cards" aria-hidden="true"><span class="empty-tile"><span class="empty-tile-line"></span><span class="empty-tile-option is-on"><span class="empty-tile-line is-accent"></span></span><span class="empty-tile-option is-on"><span class="empty-tile-line is-accent"></span></span><span class="empty-tile-option"><span class="empty-tile-line"></span></span><span class="empty-tile-option"><span class="empty-tile-line is-short"></span></span></span><span class="empty-tile"><span class="icon-chip tint-accent-1">${searchIcon}</span><span class="empty-tile-line"></span><span class="empty-tile-line is-short"></span></span><span class="empty-tile"><span class="empty-tile-line"></span><span class="empty-tile-line is-short"></span><span class="empty-tile-line"></span><span class="empty-tile-line is-short is-accent"></span></span></div><h2 class="empty-title" id="tests-empty-title">Find your first tests</h2><p>Describe what you want to assess, or search by keyword or standard code, to find a ready-made test.</p></div></section></li>`;
    return;
   }
   const matches=(libState.source==='banked'?bankedTests.filter(form=>(!area||form.subject===area)):forms.filter(form=>(!area||form.subject===area))).filter(form=>(!term||(form.title+' '+form.standard).toLowerCase().includes(term))
    &&(!libState.grade||String(form.grade)===libState.grade)&&(!libState.subject||form.subject===libState.subject)
    &&(!libState.standard||form.standard===libState.standard)&&(!libState.dok||String(form.dok)===libState.dok)&&(!libState.format||formatsOf(form).includes(libState.format))&&(!libState.access||libState.access===((form.banked&&!form.readOnly)?'editable':'readonly')))
    .sort((a,b)=>(usage[b.id]||0)-(usage[a.id]||0));
   const sortBy=TI?.state.sort||'relevant';if(sortBy==='title')matches.sort((a,b)=>a.title.localeCompare(b.title));else if(sortBy==='items')matches.sort((a,b)=>(a.questions||[]).length-(b.questions||[]).length);
   if(countEl)countEl.innerHTML=matches.length?'<span class="font-semibold tests-found-n">'+matches.length+(matches.length===1?' test':' tests')+'</span>'+(libState.term.trim()?' for "'+escape(libState.term.trim())+'"':'')+(libState.source==='library'?'<span class="tests-found-sep">Cognia tests are read-only. Copy one to edit it.</span>':''):'';
   $('#form-results').innerHTML=matches.length?matches.map(form=>TI?TI.tile3(form,{href:testUrl(form.id,TI.complete()),description:descriptionOf(form),ev:TI.complete()?window.capItemIntent.evaluateTest(TI.intent(),form):null}):'').join(''):`
    ${libState.source==='banked'&&!bankedTests.length&&!term&&!libState.grade&&!libState.subject&&!libState.standard&&!libState.dok&&!libState.format&&!libState.access?`<li class="tests-card-empty"><section class="ibx-welcome" aria-labelledby="my-tests-empty-title"><div class="empty-state empty-state-hero empty-state-floating"><div class="empty-tiles empty-tiles-cards" aria-hidden="true"><span class="empty-tile"><span class="empty-tile-line"></span><span class="empty-tile-option is-on"><span class="empty-tile-line is-accent"></span></span><span class="empty-tile-option is-on"><span class="empty-tile-line is-accent"></span></span><span class="empty-tile-option"><span class="empty-tile-line"></span></span><span class="empty-tile-option"><span class="empty-tile-line is-short"></span></span></span><span class="empty-tile"><span class="icon-chip tint-accent-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/></svg></span><span class="empty-tile-line"></span><span class="empty-tile-line is-short"></span></span><span class="empty-tile"><span class="empty-tile-line"></span><span class="empty-tile-line is-short"></span><span class="empty-tile-line"></span><span class="empty-tile-line is-short is-accent"></span></span></div><h2 class="empty-title" id="my-tests-empty-title">Start building your first test</h2><p>Tests you build or save from the Cognia library appear here.</p><div class="empty-actions"><button type="button" class="btn btn-outline btn-lg" data-test-source="library">Browse Cognia tests</button><button type="button" class="btn btn-lg" data-create-test><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>Create your first test</button></div></div></section></li>`:`<li class="tests-card-empty"><div class="empty-state" role="status"><span class="empty-media">${searchIcon}</span>
     <p class="empty-title">${libState.source==='library'&&['Science','Social Studies'].includes(area)?area+' tests coming soon':libState.source==='banked'&&!bankedTests.length?'No saved tests yet':'No tests match'}</p><p>${libState.source==='banked'&&!bankedTests.length?'Your saved tests will appear here.':'Try a different search or clear your filters.'}</p>
     <button type="button" class="btn btn-outline" data-clear-library>Clear filters</button>
    </div></li>`}`;
  }
  if(!TI)search.addEventListener('input',()=>{libState.term=search.value;draw();});
  fields.forEach(field=>field.addEventListener('change',()=>{libState[field.dataset.libraryFilter]=field.value;draw();}));
  root.onclick=event=>{
   const areaButton=event.target.closest('[data-test-area]');if(areaButton){if(TI)TI.state.evalId=null;libState.area=area===areaButton.dataset.testArea?'':areaButton.dataset.testArea;libState.showAll=false;Object.assign(libState,{grade:'',subject:'',standard:'',dok:'',format:'',access:'',term:''});renderLibrary();return;}const source=event.target.closest('[data-test-source]');
   if(source){if(TI)TI.state.evalId=null;libState.source=source.dataset.testSource;libState.sourcePicked=true;libState.preview=false;libState.selected=null;libState.term='';libState.grade='';libState.subject='';libState.dok='';libState.standard='';libState.format='';libState.access='';renderLibrary();root.querySelector('[data-test-source="'+libState.source+'"]').focus();return;}
   if(event.target.closest('[data-create-test]')){event.preventDefault();preserveCurrent();const id='test-'+Date.now();put('cogniaAssessmentTestsV1',{title:'New classroom assessment',active:id,origin:'builder',tests:[{id,title:'New test',grade:'5',subject:'Mathematics',standard:'5.NF.A.1',page:'CAP-T05-Questions.dc.html',state:{chosen:[],written:{},edits:{}},questions:[]}]});localStorage.removeItem('cogniaDeliverySessions');location.href='CAP-T04-Setup.dc.html?create=scratch&own=1&title=New+classroom+assessment&subject=Mathematics&grade=5';return;}
   const savePreview=event.target.closest('[data-save-preview-test]');if(savePreview){const form=forms.find(f=>f.id===savePreview.dataset.savePreviewTest);if(!form)return;const entries=archive(),id='saved-library-'+form.id;if(!entries.some(e=>e.id===id)){const test=structuredClone(form);entries.push({id,title:form.title,status:'banked',updatedAt:new Date().toISOString(),model:{title:form.title,origin:'saved-library',active:test.id,tests:[test]}});put('cogniaAssessmentArchiveV1',entries);}libState.source='banked';TI.state.evalId=null;renderLibrary();return;}
   const reuse=event.target.closest('[data-use-banked]');if(reuse){const saved=bankedTests.find(test=>test.id===reuse.dataset.useBanked);if(!saved)return;if(saved.readOnly){startForm(saved.sourceTest.id,null,{directAssignment:true});return;}if(saved.lifecycle==='Draft'&&saved.id!=='banked-current-0'){const entry=personalEntries.find(e=>saved.id.startsWith('banked-'+e.id+'-'));if(entry&&entry.id!=='current'){openSaved(entry.id);return;}}preserveCurrent();const test=JSON.parse(JSON.stringify(saved.sourceTest));test.id='test-'+Date.now();test.libraryForm=undefined;put('cogniaAssessmentTestsV1',{title:saved.assessmentTitle||saved.title,active:test.id,origin:'builder',tests:[test]});localStorage.removeItem('cogniaDeliverySessions');location.href='CAP-T04-Setup.dc.html';return;}
   const pick=event.target.closest('[data-al-select]');
   if(pick){
    event.preventDefault();
    location.href=testUrl(pick.dataset.alSelect);
    return;
   }
   const example=event.target.closest('[data-test-example]');if(example){const box=document.getElementById('tests-intent-text');if(box){box.value=example.dataset.testExample;box.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('tests-intent-form')?.requestSubmit();}return;}
   const browse=event.target.closest('[data-browse-grade-tests]');if(browse){Object.assign(libState,{area:'Mathematics',grade:browse.dataset.browseGradeTests,showAll:true});renderLibrary();return;}
   if(event.target.closest('[data-my-class-tests]')){libState.grade=((()=>{let c='';try{c=sessionStorage.getItem('capOverviewStartingClassV1')||''}catch{}return /^Grade [4-7][A-K]$/.test(c)?c:'Grade 5A'})()).slice(6,7);fields.forEach(field=>field.value=libState[field.dataset.libraryFilter]||'');draw();return;}
   if(event.target.closest('[data-clear-library]')){
    Object.assign(libState,{term:'',grade:'',subject:'',dok:'',standard:'',format:'',access:'',showAll:false});
    if(!TI||TI.mode()==='keywords')search.value='';
    fields.forEach(field=>field.value=libState[field.dataset.libraryFilter]||'');
    search.focus();
    draw();
   }
  };
  root.querySelectorAll('[data-test-source]').forEach(tab=>tab.onkeydown=event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const target=event.key==='Home'?'library':event.key==='End'?'banked':libState.source==='library'?'banked':'library';root.querySelector('[data-test-source="'+target+'"]').click();});
  if(TI)TI.bind(root);
  const opened=libState.selected&&[...forms,...bankedTests].find(form=>form.id===libState.selected);
  if(opened){openPreview(opened);return;}
  draw();

 }
 function renderBank(){if(page!=='CAP-T12-QuestionLibrary.dc.html'||document.querySelector('.item-author-page'))return;const root=document.querySelector('main>.page');if(!root)return;
  const m=model(),locked=m?.origin==='library',all=forms.flatMap(f=>(f.items||f.questions).map(q=>({...q,id:'bank-'+f.id+'-'+q.id,grade:f.grade,subject:f.subject,standard:f.standard,origin:'cognia',source:'Cognia item'})));
  root.innerHTML=`<div class="head"><div><p class="client-kicker">Classroom Assessment</p><h1>Item Bank</h1><p>Individual questions for your assessment. Complete forms live in the Assessment Library.</p></div><a class="btn ghost btn-ghost btn-lg" href="${locked?'CAP-T04-Setup.dc.html':m?.tests.find(t=>t.id===m.active)?.page||'CAP-T04-Setup.dc.html'}">${locked?'Build your own assessment':'Open assessment'} <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></div><form class="client-library-filters"><div class="field"><label for="bank-search">Search items</label><div class="search search-md" role="search"><svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg><input class="input search-input" id="bank-search" type="search" placeholder="Search wording or standard" autocomplete="off"><span class="tooltip-wrap search-clear"><button class="btn btn-ghost btn-icon btn-sm" type="button" aria-label="Clear search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button><span class="tooltip" role="tooltip">Clear search</span></span></div></div><div class="field"><label for="bank-grade">Grade</label><select class="select" id="bank-grade"><option value="">All grades</option><option>5</option><option>6</option><option>8</option></select></div><div class="field"><label for="bank-type">Item type</label><select class="select" id="bank-type"><option value="">All types</option><option>Multiple choice</option><option>Text entry</option><option>Extended text</option></select></div></form><p class="client-small">Existing Cognia items first. Plan access is a prototype illustration; final packaging is pending.</p><div id="bank-feedback" role="status"></div><div id="client-bank-list"></div><section id="client-authored-items" class="client-item-review"><h2>Your authored items</h2><p>Drafts and approved versions are separate from complete forms.</p>${Object.entries(ledger()).map(([key,r])=>`<div class="client-saved-row"><div><b>${escape(r.question.stem)}</b><p>Version ${r.version} <span class="badge badge-${r.status==='approved'?'success':'secondary'}">${r.status==='approved'?'Approved':'Review required'}</span></p></div><button class="btn ghost btn-ghost btn-lg" data-view-authored="${escape(key)}">View item</button></div>`).join('')||'<p>No authored items yet. Write a question in the Builder to start.</p>'}</section>`;
  const draw=()=>{const current=model(),t=current?.tests.find(t=>t.id===current.active),term=root.querySelector('#bank-search').value.trim().toLowerCase(),grade=root.querySelector('#bank-grade').value,type=root.querySelector('#bank-type').value,plus=(instance?.state.plan||localStorage.getItem('cogniaProtoPlan'))!=='Basic';const items=all.filter(q=>(!term||(q.stem+' '+q.standard).toLowerCase().includes(term))&&(!grade||q.grade===grade)&&(!type||q.type===type));root.querySelector('#client-bank-list').innerHTML=`<p role="status">${items.length} matching items</p>`+items.map(q=>{const added=t?.questions?.some(existing=>fingerprint(existing)===fingerprint(q)),disabled=locked||added||(q.tier==='plus'&&!plus);return `<article class="client-saved-row"><span class="client-icon">${icon}</span><div class="grow"><b>${escape(q.stem)}</b><p>Grade ${q.grade} ${escape(q.subject)}, standard ${escape(q.standard)}</p><div class="cap-meta"><span class="badge badge-secondary">${escape(q.type)}</span><span class="badge badge-secondary">${q.marks} ${q.marks===1?'point':'points'}</span>${q.tier==='plus'?'<span class="badge badge-secondary">Classroom+ preview</span>':''}</div></div><button class="btn ghost btn-ghost btn-lg" data-bank-preview="${q.id}">Preview</button><button class="btn ghost btn-ghost btn-lg" data-bank-add="${q.id}" ${disabled?'disabled':''}>${added?'Added':locked?'Builder required':q.tier==='plus'&&!plus?'Classroom+ required':'Use in assessment'}</button></article>`;}).join('')||'<p>No matching items. Try another filter.</p>';};
  root.querySelector('form').onsubmit=e=>e.preventDefault();root.addEventListener('input',draw);root.addEventListener('change',draw);root.addEventListener('click',e=>{const preview=e.target.closest('[data-bank-preview]'),add=e.target.closest('[data-bank-add]'),auth=e.target.closest('[data-view-authored]');if(preview){const q=all.find(q=>q.id===preview.dataset.bankPreview);modal('Cognia item',`<h3>${escape(q.stem)}</h3>${q.options?.length?'<ol type="A">'+q.options.map(o=>`<li>${escape(o)}</li>`).join('')+'</ol>':''}<p><b>Answer key:</b> ${escape(answer(q))}</p>`);}if(add&&!add.disabled){const q=all.find(q=>q.id===add.dataset.bankAdd),m=model();if(!m)return;const t=m.tests.find(t=>t.id===m.active);t.state||={chosen:[],written:{},edits:{}};t.state.written||={};t.state.chosen.push(q.id);t.state.written[q.id]=q;t.questions||=[];t.questions.push(q);put('cogniaAssessmentTestsV1',m);root.querySelector('#bank-feedback').textContent='Item added to '+t.title+'.';draw();}if(auth){const r=ledger()[auth.dataset.viewAuthored];modal('Authored item',`<p>Version ${r.version} in ${escape(r.test)} <span class="badge badge-secondary">${escape(r.status)}</span></p><h3>${escape(r.question.stem)}</h3><p><b>Answer key:</b> ${escape(answer(r.question))}</p><p>${r.status==='approved'?'Approved by '+escape(r.approvedBy):'Review this item in its source assessment before assigning.'}</p>`);}});draw();
 }
 function renderSaved(){const root=document.querySelector('.manage-assessments');if(!root)return;const entries=archive(),stats=e=>e.model.tests.length+' tests with '+e.model.tests.reduce((n,t)=>n+(t.questions?.length||0),0)+' questions';
  const grid=root.querySelector('.manage-draft-grid'),drafts=entries.filter(e=>e.status==='draft'&&(new URLSearchParams(location.search).get('view')!=='ready'||(!pending(e.model).length&&e.model.tests.some(t=>t.questions?.length))));
  if(grid){const template=grid.querySelector('.manage-folder')?.cloneNode(true)||root._draftTemplate;root._draftTemplate=template;if(template){grid.replaceChildren();for(const e of drafts){const card=template.cloneNode(true);card.querySelector('h3').textContent=e.title;card.querySelector('p').textContent=e.model.tests.map(t=>'Grade '+t.grade+' '+t.subject).filter((v,i,a)=>a.indexOf(v)===i).join(', ');card.querySelector('.manage-draft-meta').textContent=stats(e);card.querySelector('.manage-draft-bottom>span').textContent=e.sample?'Example draft you can edit':'Saved in this browser';card.querySelector('.manage-options')?.remove();card.querySelectorAll('a').forEach(a=>{a.href='CAP-T06-Review.dc.html';a.dataset.restoreWork=e.id;});grid.append(card);}if(!drafts.length)grid.innerHTML='<p>No saved assessments here yet. Create an assessment or browse the Assessment Library.</p>';}}
  const banked=root.querySelector('.manage-banked'),recent=root.querySelector('.manage-recent');banked?.querySelector('.manage-bank-card')?.remove();recent?.querySelector('.manage-recent-row')?.remove();const collection=banked?.querySelector('.manage-library b');if(collection)collection.textContent='Your banked assessments';
  for(const [container,status] of [[banked,'banked'],[recent,'assigned']]){if(!container)continue;container.querySelectorAll('[data-live-assessment]').forEach(e=>e.remove());for(const e of entries.filter(e=>e.status===status)){const row=document.createElement('article');row.className='client-saved-row';row.dataset.liveAssessment=e.id;row.innerHTML='<div><b>'+escape(e.title)+'</b><p>'+stats(e)+' <span class="badge badge-secondary">'+(status==='assigned'?'Assigned':'Banked for later')+'</span></p></div>'+(status==='assigned'?'<a class="btn ghost btn-ghost btn-lg" href="CAP-T10-Scheduled.dc.html" data-open-scheduled="'+e.id+'">View assignment <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a>':'<button class="btn ghost btn-ghost btn-lg" data-restore-work="'+e.id+'">Use assessment <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></button>');container.querySelector('.manage-section-heading')?.after(row);}}
 }

 function apply(){
  if(!teacher)return;sync();
  document.querySelectorAll('.hubmod').forEach(el=>el.textContent='Classroom Assessment');
  document.querySelectorAll('a[href="CAP-T12-QuestionLibrary.dc.html"]').forEach(el=>{if(el.textContent.trim()==='Question Library')el.textContent='Items';});
  const m=page==='CAP-T10-Scheduled.dc.html'?read('cogniaScheduledAssessmentTests',model()):model(),records=ledger();
  document.querySelectorAll('.acctnote').forEach(el=>{if(/prototype/i.test(el.textContent))el.textContent='Plan preview only. Pricing and entitlements pending confirmation.';});
  document.querySelectorAll('.appt').forEach(el=>{const label=el.querySelector('span:last-child');if(label?.textContent.trim()==='Formative')label.textContent='Classroom Assessment';});
  // Interim purchase is independent of the illustrative Basic / Plus preview.
  document.querySelectorAll('.appt.d-In').forEach(el=>{if(localStorage.getItem('cogniaInterimPurchasedV1')!=='true')el.remove();});
  document.querySelectorAll('.appt.d-Sc').forEach(el=>{el.title='Screeners: availability and permissions pending';});
  const entries=archive(),ready=window.capReadyToAssign();
  if(page==='CAP-T01-Overview.dc.html'){
   const hero=document.querySelector('.reference-folder-content');if(hero){hero.querySelector('h2').textContent='Classroom assessments';hero.querySelector('.tag').textContent='Assessment Builder';hero.querySelector('p').textContent='Start with existing Cognia items and add questions where needed. Or choose a complete assessment from the library.';const create=hero.querySelector('.reference-create');create.lastChild.textContent='Build an assessment';if(!hero.querySelector('.client-library-link')){const link=document.createElement('a');link.className='client-library-link';link.href='CAP-T21-AssessmentLibrary.dc.html';link.innerHTML='Browse ready-to-use assessments <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>';hero.append(link);}}
   const draft=entries.find(e=>e.status==='draft'),row=document.querySelector('.reference-draft-row');if(draft&&row){row.querySelector('.reference-row-copy b').textContent=draft.title;row.querySelector('.reference-row-copy p').textContent=draft.model.tests.length+' tests with '+draft.model.tests.reduce((n,t)=>n+(t.questions?.length||0),0)+' questions';row.querySelector('.tag').textContent='Saved in this browser';row.querySelectorAll('a').forEach(a=>{a.dataset.restoreWork=draft.id;});}document.querySelectorAll('.reference-sectionhead a').forEach(a=>{if(/drafts/i.test(a.textContent))a.href='CAP-T03-Assessments.dc.html?view=drafts';});
  }
  const tiles=document.querySelectorAll('.reference-kpi');if(tiles.length){const draftCount=entries.filter(e=>e.status==='draft').length;tiles[0].querySelector('b,strong')?.replaceChildren(document.createTextNode(String(draftCount)));if(tiles[1]){tiles[1].href='CAP-T03-Assessments.dc.html?view=ready';tiles[1].querySelector('b,strong')?.replaceChildren(document.createTextNode(String(ready.length)));}}
  document.querySelectorAll('.manage-attention a').forEach(a=>{if(/Ready to assign/.test(a.textContent)){a.href='CAP-T03-Assessments.dc.html?view=ready';const p=a.querySelector('p');if(p)p.textContent=ready.length+' saved assessments have no outstanding item approvals.';}});
  const attention=document.querySelector('.manage-attention');if(attention){attention.querySelector('#client-review-attention')?.remove();const entry=entries.find(e=>e.status==='draft'&&pending(e.model).length);if(entry){const row=document.createElement('div');row.id='client-review-attention';row.className='client-saved-row';row.innerHTML='<div><b>Items need your review</b><p>'+pending(entry.model).length+' items in '+escape(entry.title)+'</p></div><button class="btn ghost btn-ghost btn-lg" data-review-assessment="'+escape(entry.id)+'">Review items <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></button>';attention.append(row);}}
  if(page==='CAP-T03-Assessments.dc.html'&&new URLSearchParams(location.search).get('view')==='ready'){
   document.querySelector('.manage-assessments').dataset.view='drafts';document.querySelector('.manage-hero h1').textContent='Ready to assign';document.querySelector('.manage-hero p').textContent='Saved assessments with no outstanding item approvals. Check settings before assigning.';
  }
  if(page==='CAP-T04-Setup.dc.html'){
   const form=document.getElementById('setupForm');if(form&&!form.dataset.scopeReady){form.dataset.scopeReady='true';const t=m?.tests.find(t=>t.id===m.active),grade=document.getElementById('grade'),subject=document.getElementById('subject');grade.innerHTML='<option>5</option><option>6</option><option>8</option>';grade.value=['5','6','8'].includes(t?.grade)?t.grade:'5';const updateScope=()=>{const sample=forms.find(f=>f.grade===grade.value);subject.innerHTML='<option>'+sample.subject+'</option>';const panel=document.getElementById('standardsPanel');panel.innerHTML='<p class="client-small">Sample content for this scope. The full standards catalogue is pending.</p><label class="standard-option"><input type="radio" name="standard" value="'+sample.standard+'" checked> <b>'+sample.standard+'</b><span> '+sample.title+'</span></label>';};grade.addEventListener('change',updateScope);updateScope();}
  }
  if(isQuestions){const hint=document.querySelector('.panelhead p');if(hint)hint.textContent='Start with existing Cognia items. Write or generate questions to fill gaps.';document.querySelectorAll('.selected-q').forEach((el,i)=>{el.querySelector('.client-item-state')?.remove();const t=m?.tests.find(t=>t.id===m.active),q=t?.questions?.[i];if(!q)return;const rec=records[t.id+'/'+q.id],badge=document.createElement('span');badge.className='client-item-state badge badge-'+(rec?.status==='approved'?'success':'secondary');badge.textContent=required(t,q)?`${rec?.status==='approved'?'Approved':'Review required'} (v${rec?.version||1})`:'Approved Cognia item';el.append(badge);});}
  if(isQuestions||isReview)document.querySelector('.assessment-test-list>.test-list-heading>a')?.remove();
  if(isQuestions){const search=document.getElementById('search'),type=document.getElementById('typeFilter');if(search)search.value=questionFilter.term;if(type)type.value=questionFilter.type;for(const [id,key] of Object.entries({bankGrade:'grade',bankSubject:'subject',bankStandard:'standard',bankDok:'dok'})){const field=document.getElementById(id);if(field&&!field.hasAttribute('data-builder-standard'))field.value=questionFilter[key];}filterQuestions();}
  if(m?.active)document.querySelectorAll('.stepper a[href="CAP-T05-Questions.dc.html"],.actionbar a[href="CAP-T05-Questions.dc.html"]').forEach(a=>a.href=m.tests.find(t=>t.id===m.active)?.page||a.href);
  if(page==='CAP-T20-Interim.dc.html'){const content=document.querySelector('main');if(content)content.innerHTML='<div class="page"><div class="head"><div><h1>Interim Assessments</h1><p>Teachers administer assessments made available by their school or district. Interim creation is an administrator task.</p></div></div><p>No purchased interim catalogue has been configured in this local preview.</p><a class="btn ghost btn-ghost btn-lg" href="CAP-T01-Overview.dc.html">Back to classroom assessments <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></div>';}
  if(isReview)document.getElementById('client-item-review')?.remove();
  const header=document.querySelector('.head');if((page==='CAP-T01-Overview.dc.html'||page==='CAP-T03-Assessments.dc.html')&&!document.getElementById('client-library-entry')){const block=document.createElement('div');block.id='client-library-entry';block.className='client-library-entry';block.innerHTML=`<div><b>Looking for a complete assessment?</b><p>Browse ready-to-use Cognia forms and assign without rebuilding.</p></div><a class="btn ghost btn-ghost btn-lg" href="CAP-T21-AssessmentLibrary.dc.html">Browse Assessment Library <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a>`;(header||document.querySelector('.manage-hero'))?.after(block);}
  if(page==='CAP-T12-QuestionLibrary.dc.html'&&!document.querySelector('.item-author-page')&&!document.getElementById('client-authored-items')){const authored=Object.entries(records).filter(([,r])=>r.status==='approved'||r.status==='draft'),section=document.createElement('section');section.id='client-authored-items';section.className='client-item-review';section.innerHTML=`<h2>Your authored items</h2><p>Drafts and approved versions are separate from complete assessment forms.</p>${authored.length?authored.map(([key,r])=>`<div class="client-saved-row"><div><b>${escape(r.question.stem)}</b><p>Version ${r.version} in ${escape(r.test)} <span class="badge badge-secondary">${escape(r.status)}</span></p></div><a href="CAP-T06-Review.dc.html" class="btn ghost btn-ghost btn-lg">Review in assessment <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></div>`).join(''):'<p>No authored items yet. Write a question in the Builder to start.</p>'}`;document.querySelector('main>.page')?.append(section);}
  /* 17 Nov: library assessments keep the normal stepper links (no jump back to the library). */
  document.querySelectorAll('.appquick a,.appquick button').forEach(el=>{if(/create.*interim/i.test(el.textContent))el.remove();});
  document.querySelectorAll('a[href="CAP-T20-Interim.dc.html"]').forEach(el=>{if(/create/i.test(el.textContent))el.textContent='Administer interim';});
  /* 17 Nov: library assessments now go through the same four steps as any test. Back from Assign lands on step 2,
     and Back from step 2 lands on step 1/4 (the item builder, showing the library items), not on the library page. */
  if(m?.origin==='library'&&isReview&&new URLSearchParams(location.search).get('stage')!=='details')location.replace('CAP-T06-Review.dc.html?stage=details');
  if(page==='CAP-T09-ConfirmAssignment.dc.html'){const title=document.querySelector('.reviewgrid>section h2');if(title&&m)title.textContent=m.title;}
  if(page==='CAP-T10-Scheduled.dc.html'&&m){const subtitle=document.querySelector('.success>p'),delivery=read('cogniaDeliverySessions',{});if(subtitle)subtitle.textContent=m.title+' for '+(delivery.classId==='5b'?'Grade 5B':'Grade 5A');}
  if(page==='CAP-T07-DraftSaved.dc.html'&&m){const subtitle=document.querySelector('.success>p');if(subtitle)subtitle.textContent=m.title+' is saved in this browser. Continue when you are ready.';const card=document.querySelector('.successcard'),questions=m.tests.flatMap(t=>t.questions||[]);if(card){card.querySelector('h2').textContent=m.title;card.querySelector('.tag').textContent=pending(m).length?'Item review required':'Items ready';card.querySelector('p').textContent=m.tests.map(t=>'Grade '+t.grade+' '+t.subject).filter((v,i,a)=>a.indexOf(v)===i).join(', ');card.querySelector('.successstats').innerHTML='<div><b>'+questions.length+'</b><small>Questions</small></div><div><b>'+questions.reduce((n,q)=>n+Number(q.marks||1),0)+'</b><small>Total points</small></div><div><b>'+escape(m.settings?.limit||read('cogniaAssessmentWork',{}).limit||'None')+'</b><small>Time limit</small></div>';}const assign=document.querySelector('.successactions a[href="CAP-T08-AudienceDelivery.dc.html"]');if(assign){assign.href='CAP-T06-Review.dc.html';assign.innerHTML='Review & assign <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>';}}
  renderSaved();
 }
 if(teacher){const update=instance?.update;if(update)instance.update=()=>{update();apply();if(page==='CAP-T21-AssessmentLibrary.dc.html')renderLibrary();renderBank();};apply();renderLibrary();renderBank();}
 document.addEventListener('click',event=>{
  const reviewAssessment=event.target.closest('[data-review-assessment]');if(reviewAssessment){const entry=archive().find(e=>e.id===reviewAssessment.dataset.reviewAssessment);if(entry){preserveCurrent();put('cogniaAssessmentTestsV1',entry.model);location.href='CAP-T06-Review.dc.html';}return;}
  const preview=event.target.closest('[data-action="assignmentPreview"]');if(preview){const m=model();modal('Assessment content',m.tests.map(t=>`<h3>${escape(t.title)}</h3>${(t.questions||[]).map((q,i)=>`<p>${i+1}. ${escape(q.stem)}</p>`).join('')}`).join(''));}
  const el=event.target.closest('[data-preview-form],[data-start-form],[data-review-item],[data-restore-work],[data-open-scheduled]');if(!el)return;
  if(el.dataset.previewForm)libraryPreview(el.dataset.previewForm);
  if(el.dataset.startForm)startForm(el.dataset.startForm,null,{directAssignment:page==='CAP-T21-AssessmentLibrary.dc.html'});
  if(el.dataset.reviewItem)approvalDialog(el.dataset.reviewItem);
  if(el.dataset.restoreWork){event.preventDefault();openSaved(el.dataset.restoreWork);}
  if(el.dataset.openScheduled){const entry=archive().find(e=>e.id===el.dataset.openScheduled);if(entry){put('cogniaScheduledAssessmentTests',entry.model);if(entry.delivery)put('cogniaDeliverySessions',entry.delivery);}}
 });
 document.addEventListener('click',event=>{
  if(!teacher)return;const a=event.target.closest('a'),bank=event.target.closest('[data-bank]');
  if(bank){const m=model();if(!m?.tests?.length||m.tests.some(t=>!t.questions?.length)){event.preventDefault();event.stopImmediatePropagation();return;}saveSnapshot('banked');return;}
  if(!a)return;const href=a.getAttribute('href')||'';
  if(href==='CAP-T04-Setup.dc.html'&&!a.hasAttribute('data-create-test')&&/create|build your own|build from scratch/i.test(a.textContent)){preserveCurrent();const id='test-'+Date.now();put('cogniaAssessmentTestsV1',{title:'Fall 2026',active:id,origin:'builder',tests:[{id,title:'New test',grade:'5',subject:'Mathematics',standard:'5.NF.A.1',page:'CAP-T05-Questions.dc.html',state:{chosen:[],written:{},edits:{}},questions:[]}]});}
  if(href==='CAP-T07-DraftSaved.dc.html')saveSnapshot('draft');
  /* 13 Nov: no item approval step; teachers continue without the Review item dialog. */
  if(isReview&&model()?.origin!=='library'&&href==='CAP-T08-AudienceDelivery.dc.html'&&!document.getElementById('reviewed')?.checked){event.preventDefault();event.stopImmediatePropagation();const input=document.getElementById('reviewed');input?.setCustomValidity('Check the assessment settings and student instructions before continuing.');input?.reportValidity();input?.addEventListener('change',()=>input.setCustomValidity(''),{once:true});return;}
  if(isReview&&href==='CAP-T08-AudienceDelivery.dc.html'){const m=model();m.itemVersions=m.tests.flatMap(t=>(t.questions||[]).map(q=>{const r=ledger()[t.id+'/'+q.id];return {testId:t.id,itemId:q.id,version:r?.version||1,status:required(t,q)?r?.status:'Cognia approved',approvedAt:r?.approvedAt||null};}));m.settings={...m.settings,instructions:document.getElementById('instructions')?.value||'',limit:document.getElementById('timeLimit')?.value||'None'};put('cogniaAssessmentTestsV1',m);const delivery=read('cogniaDeliverySessions',null);if(delivery){delivery.time=m.settings.limit;put('cogniaDeliverySessions',delivery);}}

 },true);
 if(page==='CAP-T09-ConfirmAssignment.dc.html')document.addEventListener('click',event=>{
  if(!event.defaultPrevented&&event.target.closest('a[href="CAP-T10-Scheduled.dc.html"]'))saveSnapshot('assigned');
 });
 document.addEventListener('click',event=>{
  if(!teacher)return;
  const preview=event.target.closest('.qpreview'),student=event.target.closest('[data-action="preview"],a[href="STU2-Classroom.dc.html"]');
  if(preview&&isQuestions){event.preventDefault();event.stopImmediatePropagation();const cards=[...document.querySelectorAll('#libraryList .question-card')],index=cards.indexOf(preview.closest('.question-card')),item=instance.bankItems()[index],q=instance.state.edits?.[item.id]||item;modal('Preview & answer key',`<h3>${escape(q.stem)}</h3>${q.options?.length?'<ol type="A">'+q.options.map(o=>`<li>${escape(o)}</li>`).join('')+'</ol>':''}<p><b>Answer key:</b> ${escape(answer(q))}</p>`);}
  if(student&&(isQuestions||isReview||page==='CAP-T07-DraftSaved.dc.html')){event.preventDefault();event.stopImmediatePropagation();const m=model();modal('Student preview',`<p>${escape(m.title)} <span class="badge badge-secondary">Preview only</span></p>${m.tests.map(t=>`<h3>${escape(t.title)}</h3>${t.questions.map((q,i)=>`<section class="client-preview-question"><h3>${i+1}. ${escape(q.stem)}</h3>${q.options?.length?q.options.map((o,k)=>`<p>${'ABCD'[k]}. ${escape(o)}</p>`).join(''):'<p>Student response area</p>'}</section>`).join('')}`).join('')}`);}
  if(page==='CAP-T07-DraftSaved.dc.html'&&event.target.closest('[data-action="download"]')){event.preventDefault();event.stopImmediatePropagation();const m=model(),url=URL.createObjectURL(new Blob([JSON.stringify(m,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=(m.title.replace(/[^a-z0-9 -]/gi,'')||'assessment')+'-draft.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 },true);
});
/* 20 Dec (designer QC): Assign from a library test preview returns there on back, not to the test editor. */
document.addEventListener('click', e => { if (e.target.closest('[data-start-form]')) { try { sessionStorage.setItem('capAssignBackV1', JSON.stringify({url: location.href, at: Date.now()})); } catch {} } }, true);
