/* Shared bank dropdown for the test builder and the Item banks page. */
(() => {
  const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  const element=markup=>{const template=document.createElement('template');template.innerHTML=markup.trim();return template.content.firstElementChild;};
  // Concise explanations of Common Core standards: https://www.thecorestandards.org/
  const STANDARD_DESCRIPTIONS={
  "4.MD.A.2": "Solve measurement word problems using addition, subtraction, multiplication and division, including unit conversions, fractions and decimals.",
  "4.OA.A.3": "Solve multi-step whole-number word problems, interpret remainders, represent unknowns with equations and check whether answers are reasonable.",
  "5.MD.C.5": "Connect volume with multiplication and addition to solve problems involving rectangular prisms and combined solid figures.",
  "5.NBT.B.6": "Divide up to four-digit whole numbers by two-digit numbers, explaining the calculation with place value, equations or visual models.",
  "5.OA.A.1": "Evaluate numerical expressions that contain parentheses, brackets or braces.",
  "6.EE.A.2": "Read, write and evaluate algebraic expressions in which letters represent numbers.",
  "7.EE.B.4": "Represent quantities with variables and build simple equations or inequalities to solve mathematical and real-world problems.",
  "7.RP.A.3": "Use proportional relationships to solve multi-step ratio and percentage problems, such as discounts, tax, interest and percentage change.",
  "L.6.4": "Work out unfamiliar words and phrases using context, word parts and reference materials, choosing a suitable strategy.",
  "L.8.1": "Use standard English grammar correctly, including verbals, active and passive voice, and verb moods.",
  "RI.7.2": "Identify multiple central ideas in an informational text, explain how they develop and write an objective summary.",
  "5.NF.A.1": "Add and subtract fractions with different denominators by first rewriting them as equivalent fractions.",
  "5.NF.A.2": "Solve fraction addition and subtraction word problems and use benchmark fractions to check whether the answer is reasonable.",
  "5.NF.B.4": "Multiply a fraction by another fraction or a whole number.",
  "5.NF.B.6": "Solve word problems involving multiplication of fractions and mixed numbers.",
  "4.NF.B.3": "Add and subtract fractions and mixed numbers with matching denominators, referring to the same whole.",
  "4.NF.B.4": "Multiply a fraction by a whole number and explain the result.",
  "6.NS.A.1": "Interpret and calculate division of fractions, including fraction division word problems.",
  "6.RP.A.3": "Use ratio and rate reasoning to solve real-world and mathematical problems.",
  "6.NS.C.6": "Understand a rational number as a point on the number line.",
  "6.NS.C.7": "Understand ordering and absolute value of rational numbers.",
  "8.EE.C.7": "Solve linear equations in one variable."
};
  const GROUPS = [['cognia', 'Cognia banks'], ['mine', 'My banks'], ['specialist', 'Content specialist banks']];
  const BANKS = [
    {id: 'cognia-classroom', group: 'cognia', name: 'Classroom collection, Grades 4 to 8', match: null},
    {id: 'cognia-g4-math', group: 'cognia', name: 'Grade 4 Mathematics', match: ['Grade 4 Maths']},
    {id: 'cognia-g5-math', group: 'cognia', name: 'Grade 5 Mathematics', match: ['Grade 5 Maths']},
    {id: 'cognia-g6-math', group: 'cognia', name: 'Grade 6 Mathematics', match: ['Grade 6 Maths']},
    {id: 'cognia-g7-ela', group: 'cognia', name: 'Grade 7 ELA', match: ['Grade 7 ELA']},
    {id: 'cognia-g5-ela', group: 'cognia', name: 'Grade 5 ELA', match: ['Grade 5 ELA']},
    {id: 'cognia-g6-ela', group: 'cognia', name: 'Grade 6 ELA', match: ['Grade 6 ELA']},
    {id: 'cognia-g7-math', group: 'cognia', name: 'Grade 7 Mathematics', match: ['Grade 7 Maths'], libraryOnly: true},
    {id: 'cognia-g8-math', group: 'cognia', name: 'Grade 8 Mathematics', match: ['Grade 8 Maths']},
    {id: 'cognia-g8-ela', group: 'cognia', name: 'Grade 8 ELA', match: ['Grade 8 ELA']},
    // 30 Nov: Items page, Cognia banks by subject only; grades are chosen in the filter.
    {id: 'cognia-all-math', group: 'cognia', name: 'Mathematics', match: ['Grade 4 Maths','Grade 5 Maths','Grade 6 Maths','Grade 7 Maths','Grade 8 Maths'], libraryOnly: true, subjectBank: true},
    {id: 'cognia-all-ela', group: 'cognia', name: 'English language arts', match: ['Grade 5 ELA','Grade 6 ELA','Grade 7 ELA','Grade 8 ELA'], libraryOnly: true, subjectBank: true},
    {id:'mine-items',group:'mine',name:'My items',match:[],libraryOnly:true},
    {id: 'mine-g5-fractions', group: 'mine', name: 'My Grade 5 fractions', match: ['Grade 5 Maths']},
    {id: 'mine-g4-warmups', group: 'mine', name: 'Grade 4 warm-ups', match: ['Grade 4 Maths']},
    {id: 'specialist-reading', group: 'specialist', name: 'Grade 7 and 8 reading passages', match: ['Grade 7 ELA', 'Grade 8 ELA']}
  ];
  const collections=BANKS.filter(bank=>bank.match);
  const banksById=new Map(collections.map(bank=>[bank.id,bank]));
  const builderCollections = [
    {id:'cognia-math', group:'cognia', name:'Mathematics', subject:'Mathematics'},
    {id:'cognia-ela', group:'cognia', name:'English language arts', subject:'English'},
    {id:'mine-math', group:'mine', name:'Mathematics', subject:'Mathematics'},
    {id:'mine-ela', group:'mine', name:'English language arts', subject:'English'},
    {id:'specialist-ela', group:'specialist', name:'English language arts', subject:'English'}
  ];
  const gradeOf=bank=>bank.match[0].split(' ')[1];
  const subjectOf=bank=>bank.match[0].endsWith(' ELA')?'ELA':'Mathematics';

  function createDropdown({banks=collections,selected,countFor,onChange,canOpen=()=>true,libraryView=false}){
   const optionsById=new Map(banks.map(bank=>[bank.id,bank]));
   const selectionLabel=id=>{
    const {name,group}=optionsById.get(id);
    return libraryView?name:`${GROUPS.find(([key])=>key===group)[1]}: ${name}`;
   };
   const cogniaBanks=banks.filter(bank=>bank.group==='cognia'&&(libraryView?bank.subjectBank:!bank.subjectBank));
   const removeIcon=icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
   const chevron=icon('<path d="m6 9 6 6 6-6"/>');
   const right=icon('<path d="m9 18 6-6-6-6"/>');
   const folder=icon('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />');
   const person=icon('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />');
   const people=icon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />');
   const searchIcon=icon('<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />');
   const option=(bank,label)=>{
    const labelMarkup=`${folder}<span class="uc-bank-option-label"><span class="font-semibold" data-bank-label>${esc(label)}</span>${libraryView?'<span class="text-body-small text-muted-foreground font-normal" data-bank-count aria-hidden="true"></span>':''}</span>`;
    return libraryView?`
     <button class="command-item" type="button" aria-pressed="false" data-bank-option="${esc(bank.id)}" data-bank-entry="${esc(bank.id)}">
      ${labelMarkup}<span class="uc-bank-trailing"></span>
     </button>`:`
     <details class="collapsible uc-bank-subject-folder" name="uc-bank-subjects" data-bank-entry="${esc(bank.id)}">
      <summary class="collapsible-trigger command-item">${labelMarkup}<span class="uc-bank-trailing">${right}</span></summary>
      <div class="field uc-bank-grades" role="group" aria-label="${esc(label)} grades">
       ${['4','5','6','7','8'].map(grade=>`<label class="check text-body-small"><input type="checkbox" class="checkbox" data-bank-grade="${grade}" value="${esc(bank.id)}:${grade}">Grade ${grade}</label>`).join('')}
      </div>
     </details>`;
   };
   const branch=(label,symbol,options,gradeFolder=false)=>`
    <details class="collapsible uc-bank-branch" data-bank-branch${gradeFolder?' name="uc-bank-grades"':''}>
     <summary class="collapsible-trigger command-item">${symbol}<span>${esc(label)}</span><span class="uc-bank-trailing">${right}</span></summary>
     <div class="uc-bank-children">${options.join('')}</div>
    </details>`;
   const cogniaOptions=libraryView
    ?cogniaBanks.map(bank=>option(bank,bank.name)).join('')
    :branch('Cognia banks',folder,cogniaBanks.map(bank=>option(bank,bank.name)));
   const searchLabel='Search item banks';
   const field=element(`
    <div class="field uc-bank-field">
     <div class="uc-bank-picker">
      <label class="sr-only" for="uc-bank-search">${searchLabel}</label>
      <div class="search search-md">
       ${searchIcon.replace('<svg','<svg class="search-icon"')}
       <input class="input search-input" id="uc-bank-search" type="search" role="combobox" aria-haspopup="dialog" aria-expanded="false" aria-controls="uc-bank-options" placeholder="${searchLabel}" autocomplete="off">
       <button class="btn btn-ghost btn-icon btn-sm uc-bank-trigger" type="button" aria-label="Toggle item banks" aria-expanded="false" aria-controls="uc-bank-options">${chevron}</button>
      </div>
      <div class="popover command" id="uc-bank-options" role="dialog" aria-label="Item banks and collections" hidden>
       <div class="command-list">
        ${libraryView?`<details class="collapsible command-group uc-cognia-banks" open>
         <summary class="collapsible-trigger command-item">${folder}<span class="font-semibold">Cognia banks</span><span class="uc-bank-trailing">${right}</span></summary>
         <div class="uc-bank-children">${cogniaOptions}</div>
        </details>`:`<div class="command-group uc-cognia-banks">${cogniaOptions}</div>`}
        ${GROUPS.filter(([group])=>group!=='cognia').map(([group,label])=>
         `<hr class="separator">${branch(label,group==='mine'?person:people,banks.filter(bank=>bank.group===group).map(bank=>option(bank,bank.name)))}`).join('')}
        <p class="command-empty" role="status" hidden>No item banks match.</p>
       </div>
      </div>
     </div>
    </div>`);
   const trigger=field.querySelector('.uc-bank-trigger');
   const bankInput=field.querySelector('#uc-bank-search');
   const bankPopover=field.querySelector('#uc-bank-options');
   const cogniaGroup=bankPopover.querySelector('.uc-cognia-banks');
   const selection=element('<div class="chip-list uc-bank-selection" role="group" aria-label="Selected item banks"></div>');
   const branches=[...bankPopover.querySelectorAll('[data-bank-branch]')];
   const options=[...bankPopover.querySelectorAll('[data-bank-option]')];
   const gradeOptions=[...bankPopover.querySelectorAll('[data-bank-grade]')];
   const updateBankCounts=()=>{
    for(const option of options){
     const bank=optionsById.get(option.dataset.bankOption);
     const count=countFor(bank);
     option.querySelector('[data-bank-count]').textContent=`(${count})`;
     option.setAttribute('aria-label',`${bank.name}, ${count} ${count===1?'item':'items'}`);
    }
   };
   const openSelectedBranch=()=>{
    const activeOption=libraryView?options.find(option=>selected.has(option.dataset.bankOption)):
     gradeOptions.find(option=>selected.has(option.value))||gradeOptions[0];
    const activeBranch=activeOption?.closest('[data-bank-branch]');
    branches.forEach(branch=>{branch.open=branch===activeBranch;});
   };
   const filterBanks=()=>{
    const terms=bankInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let hasMatch=false;
    for(const branch of branches){
     const label=branch.querySelector('summary').textContent.trim();
     let branchMatches=false;
     for(const entry of branch.querySelectorAll('[data-bank-entry]')){
      const bank=optionsById.get(entry.dataset.bankEntry);
      const name=label+' '+bank.name+' '+entry.querySelector('[data-bank-label]').textContent+(bank.group==='cognia'?' Cognia banks':'');
      entry.hidden=!terms.every(term=>name.toLowerCase().includes(term));
      branchMatches||=!entry.hidden;
     }
     branch.hidden=!branchMatches;
     if(terms.length&&(!branchMatches||!branch.name))branch.open=branchMatches;
     if(branch.previousElementSibling?.matches('.separator'))branch.previousElementSibling.hidden=!branchMatches;
     hasMatch||=branchMatches;
    }
    cogniaGroup.hidden=!branches.some(branch=>!branch.hidden&&cogniaGroup.contains(branch));
    if(libraryView&&terms.length&&!cogniaGroup.hidden)cogniaGroup.open=true;
    bankPopover.querySelector('.command-empty').hidden=hasMatch;
    if(!terms.length)openSelectedBranch();
    else if(!branches.some(branch=>branch.name&&branch.open&&!branch.hidden)){
     const firstGrade=branches.find(branch=>branch.name&&!branch.hidden);
     if(firstGrade)firstGrade.open=true;
    }
   };
   const setPickerOpen=open=>{
    if(open&&!canOpen())return;
    if(open&&bankPopover.hidden)updateBankCounts();
    bankPopover.hidden=!open;
    bankInput.setAttribute('aria-expanded',String(open));
    trigger.setAttribute('aria-expanded',String(open));
    if(!open&&bankInput.value){
     bankInput.value='';
     filterBanks();
    }
   };
   bankInput.addEventListener('click',()=>setPickerOpen(true));
   bankInput.addEventListener('input',()=>{
    setPickerOpen(true);
    filterBanks();
   });
   trigger.addEventListener('click',()=>{
    const open=bankPopover.hidden;
    setPickerOpen(open);
    if(open&&!bankPopover.hidden)bankInput.focus();
   });
   field.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!bankPopover.hidden){
     event.preventDefault();
     event.stopPropagation();
     setPickerOpen(false);
     bankInput.focus();
    } else if(event.target===trigger&&event.key==='ArrowDown'&&libraryView){
     event.preventDefault();
     setPickerOpen(true);
     bankInput.focus();
    } else if(event.target===bankInput&&event.key==='ArrowDown'){
     event.preventDefault();
     setPickerOpen(true);
     const first=libraryView&&!cogniaGroup.hidden&&!cogniaGroup.open?cogniaGroup:branches.find(branch=>!branch.hidden);
     first?.querySelector('summary').focus();
    }
   });
   field.addEventListener('focusout',event=>{
    if(event.relatedTarget&&!field.contains(event.relatedTarget))setPickerOpen(false);
   });
   document.addEventListener('pointerdown',event=>{
    if(!field.querySelector('.uc-bank-picker').contains(event.target)&&!bankPopover.hidden)setPickerOpen(false);
   });
   const renderSelection=()=>{
    if(!libraryView){
     gradeOptions.forEach(option=>{option.checked=selected.has(option.value);});
     return;
    }
    for(const option of options){
     const active=selected.has(option.dataset.bankOption);
     option.setAttribute('aria-pressed',String(active));
     option.title=active?'Deselect bank':'Select bank';
     // 30 Nov: a faint empty circle when not chosen, a circle with a check when chosen (Lucide circle / circle-check).
     option.querySelector('.uc-bank-trailing').innerHTML=active
      ?icon('<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />').replace('<svg','<svg class="uc-bank-check is-on"')
      :icon('<circle cx="12" cy="12" r="10" />').replace('<svg','<svg class="uc-bank-check"');
    }
    selection.hidden=selected.size<2;
    selection.innerHTML=[...selected].map(id=>{
     const label=selectionLabel(id);
     return `<span class="chip" title="${esc(label)}"><span class="uc-bank-chip-name">${esc(label)}</span><button class="chip-remove" type="button" data-remove-bank="${esc(id)}" aria-label="Remove bank: ${esc(label)}">${removeIcon}</button></span>`;
    }).join('');
   };
   const updateSelection=()=>{
    renderSelection();
    onChange();
   };
   bankPopover.addEventListener('click',event=>{
    const option=event.target.closest('[data-bank-option]');
    if(!option)return;
    const id=option.dataset.bankOption;
    if(!selected.delete(id))selected.add(id);
    updateSelection();
   });
   bankPopover.addEventListener('change',event=>{
    const option=event.target;
    if(!option.matches('[data-bank-grade]'))return;
    if(option.checked)selected.add(option.value);
    else selected.delete(option.value);
    onChange();
   });
   selection.addEventListener('click',event=>{
    const remove=event.target.closest('[data-remove-bank]');
    if(!remove)return;
    selected.delete(remove.dataset.removeBank);
    updateSelection();
    (selection.hidden?trigger:selection.querySelector('[data-remove-bank]')||trigger).focus();
   });
   openSelectedBranch();
   renderSelection();
   return {field,selection,selectionLabel,close:()=>setPickerOpen(false),refresh:()=>{
    openSelectedBranch();
    renderSelection();
    if(!bankPopover.hidden)updateBankCounts();
   }};
  }

  // The library's sample items are grouped by grade and subject in the prototype.
  const matchesLibraryBank=(bank,item)=>!!bank && (item.bankId ? bank.id===item.bankId : bank.match===null ? bank.group==='cognia' : bank.match.includes('Grade '+item.grade+' '+item.subject));
  function matchesLibrarySelection(item,ids){
   return !ids?.length||ids.some(id=>matchesLibraryBank(banksById.get(id),item));
  }
  function libraryPath(ids=[]){
   if(ids.length>1)return ids.length+' banks selected';
   const bank=banksById.get(ids[0]);
   if(!bank)return 'All banks';
   const group=GROUPS.find(([id])=>id===bank.group)[1];
   return [group,...(bank.group==='cognia'?(bank.subjectBank?[bank.name]:['Grade '+gradeOf(bank),subjectOf(bank)]):[bank.name])].join(' / ');
  }
  window.capBankPicker={banks:BANKS,builderCollections,createDropdown,matchesLibrarySelection,libraryPath};

  document.addEventListener('DOMContentLoaded',()=>{
   const slot=document.querySelector('main.ib-main .cap-find');
   const instance=window.cogniaPreview;
   if(!slot||typeof instance?.ibData!=='function')return;
   const key='cogniaItemBankV1';
   const selected=new Set();
   try {
    const saved=sessionStorage.getItem(key);
    const ids=saved===null?['cognia-all-math']:saved.startsWith('[')?JSON.parse(saved):[saved];
    const toSubject=id=>{const bank=banksById.get(id);return bank?.group==='cognia'&&!bank.subjectBank?(subjectOf(bank)==='ELA'?'cognia-all-ela':'cognia-all-math'):id;};
    ids.filter(id=>banksById.has(id)).map(toSubject).forEach(id=>selected.add(id));
   } catch {}
   const sourceQuery=new URLSearchParams(location.search);
   const itemId=sourceQuery.get('item');
   const item=instance.ibData().find(entry=>entry.id===itemId);
   const initialSource=sourceQuery.get('view')==='mine'||item?.bankId?'mine':'library';
   if(initialSource==='mine'){selected.clear();selected.add('mine-items');}
   else if([...selected].every(id=>banksById.get(id)?.group==='mine')){selected.clear();selected.add('cognia-all-math');}
   if(item&&!matchesLibrarySelection(item,[...selected])){
    const bank=BANKS.find(entry=>entry.subjectBank&&matchesLibraryBank(entry,item));
    if(bank)selected.add(bank.id);
   }

   // 15 Dec 2026: the keyword search moved into the page find bar (Intent or Keywords mode).

   // 1 Dec: the Filters pop-up. The filters are tabs down a grey side panel (with how many are picked); the chosen filter's
   // checkbox list with item counts sits on the right;
   // then Reset all, Cancel and Apply filters. Nothing changes until Apply.
   window.capOpenItemFilters=()=>{
    const model=window.capItemFilterModel;if(!model)return;
    const trigger=document.getElementById('ib-filters-trigger');
    const existing=document.querySelector('.ib-filter-dialog');if(existing){existing.close();return;}
    let draft=JSON.parse(JSON.stringify(model.picked||{}));
    let active=model.groups[0].k;
    const close=icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
    const dialog=element(`<dialog class="dialog ib-filter-dialog uc-filters-dialog uc-filters-float theme-assessments" aria-labelledby="ib-filter-title">
     <div class="dialog-header"><h2 class="dialog-title" id="ib-filter-title">Filters</h2><button type="button" class="btn btn-ghost btn-icon" data-filter-cancel aria-label="Close filters">${close}</button></div>
     <div class="dialog-body ib-filter-body"><div class="tabs-list ib-filter-tabs" role="tablist" aria-orientation="vertical" aria-label="Filter by"></div><div class="ib-filter-panel" role="tabpanel"></div></div>
     <div class="dialog-footer ib-filter-footer"><button type="button" class="btn btn-ghost" data-filter-reset>Reset all</button><span class="ib-filter-actions"><button type="button" class="btn btn-ghost" data-filter-cancel>Cancel</button><button type="button" class="btn" data-filter-apply>Apply filters</button></span></div>
    </dialog>`);
    const tabs=dialog.querySelector('.ib-filter-tabs'),panel=dialog.querySelector('.ib-filter-panel');
    const draw=focusTab=>{
     tabs.innerHTML=model.groups.map(g=>{const n=(draft[g.k]||[]).length,on=g.k===active;return `<button type="button" class="tab" role="tab" id="ib-ft-${g.k}" aria-selected="${on}" tabindex="${on?0:-1}" aria-controls="ib-filter-panel" data-filter-tab="${g.k}">${esc(g.label)}${n?`<span class="badge ib-filter-count">${n}</span>`:''}</button>`;}).join('');
     const g=model.groups.find(x=>x.k===active),picked=draft[g.k]||[];
     panel.id='ib-filter-panel';panel.setAttribute('aria-labelledby','ib-ft-'+g.k);
     panel.innerHTML=`<div class="ib-filter-head"><h3 class="text-body-base font-semibold">${esc(g.label)}</h3><p class="text-body-small text-muted-foreground">${esc(g.note)}</p></div>
      <div class="item-group ib-filter-options" role="group" aria-label="${esc(g.label)}">${g.opts.map((o,i)=>`<div class="item ib-filter-option${g.k==='std'?' ib-standard-option':''}"><div class="ib-filter-code-group"><label class="ib-filter-option-label"><input type="checkbox" class="checkbox" value="${esc(o.v)}"${picked.includes(o.v)?' checked':''}><span class="item-content text-body-base">${esc(o.name)}</span></label>${g.k==='std'?`<span class="tooltip-wrap"><button type="button" class="btn btn-ghost btn-icon btn-xs" data-standard-help aria-label="About standard ${esc(o.name)}" aria-describedby="ib-standard-help-${i}" aria-expanded="false">${icon('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>')}</button><span class="tooltip ib-standard-tooltip" role="tooltip" id="ib-standard-help-${i}" hidden>${esc(STANDARD_DESCRIPTIONS[o.v]||'A description is not available for this standard yet.')}</span></span>`:''}</div>${o.count==null?'':`<span class="text-body-small text-muted-foreground">${o.count} ${o.count===1?'item':'items'}</span>`}</div>`).join('')}</div>`;
     panel.querySelectorAll('[data-standard-help]').forEach(button=>{
      const tip=button.nextElementSibling;let pinned=false;
      const hide=()=>{pinned=false;tip.hidden=true;button.setAttribute('aria-expanded','false');};
      const show=()=>{tip.hidden=false;const target=button.getBoundingClientRect(),box=tip.getBoundingClientRect();tip.style.left=Math.max(16,Math.min(window.innerWidth-box.width-16,target.left+target.width/2-box.width/2))+'px';tip.style.top=Math.max(16,Math.min(window.innerHeight-box.height-16,target.bottom+8))+'px';button.setAttribute('aria-expanded','true');};
      button.addEventListener('mouseenter',show);button.addEventListener('mouseleave',()=>{if(!pinned&&document.activeElement!==button)hide();});
      button.addEventListener('focus',show);button.addEventListener('blur',hide);
      button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();pinned=!pinned;pinned?show():hide();});
      button.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();hide();}});
      dialog.querySelector('.ib-filter-options').addEventListener('scroll',hide,{passive:true});
     });
     if(focusTab)tabs.querySelector('[aria-selected="true"]').focus();
    };
    dialog.addEventListener('change',event=>{
     const box=event.target.closest('.ib-filter-option input');if(!box)return;
     const list=new Set(draft[active]||[]);box.checked?list.add(box.value):list.delete(box.value);
     draft[active]=[...list];
     draw();
     dialog.querySelector(`.ib-filter-option input[value="${CSS.escape(box.value)}"]`)?.focus();
    });
    dialog.addEventListener('click',event=>{
     const tab=event.target.closest('[data-filter-tab]');
     if(tab){active=tab.dataset.filterTab;draw(true);return;}
     if(event.target.closest('[data-filter-reset]')){draft={};draw();return;}
     if(event.target.closest('[data-filter-cancel]')){dialog.close();return;}
     if(event.target.closest('[data-filter-apply]')){instance.setState({ibF:draft,ibSel:null,ibMs:null});dialog.close();}
    });
    tabs.addEventListener('keydown',event=>{
     if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();
     const keys=model.groups.map(g=>g.k),i=keys.indexOf(active),step=['ArrowDown','ArrowRight'].includes(event.key)?1:-1;
     active=keys[event.key==='Home'?0:event.key==='End'?keys.length-1:(i+step+keys.length)%keys.length];draw(true);
    });
    const dismissal=new AbortController();
    dialog.addEventListener('close',()=>{dismissal.abort();dialog.remove();const button=document.getElementById('ib-filters-trigger');button?.setAttribute('aria-expanded','false');button?.focus({preventScroll:true});},{once:true});
    dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dialog.close();}});
    trigger.closest('.tests-intent-row, .ib-toolbar-end').append(dialog);draw();dialog.show();trigger.setAttribute('aria-expanded','true');
    dialog.style.maxHeight=Math.max(240,window.innerHeight-dialog.getBoundingClientRect().top-16)+'px';
    document.addEventListener('pointerdown',event=>{if(!dialog.contains(event.target)&&!event.target.closest('#ib-filters-trigger'))dialog.close();},{signal:dismissal.signal});
    dialog.querySelector('[aria-selected="true"]').focus();
   };
   const tabSelector='.ib-support-tabs [role="tab"]';
   let activeTab='ib-analysis-tab';
   function syncItemTabs(){
    document.querySelectorAll(tabSelector).forEach(tab=>{
     const selected=tab.id===activeTab;
     tab.setAttribute('aria-selected',String(selected));
     tab.tabIndex=selected?0:-1;
     document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected;
    });
   }
   function selectItemTab(tab){
    activeTab=tab.id;
    syncItemTabs();
    tab.focus();
   }
   document.addEventListener('keydown',event=>{
    const tab=event.target.closest(tabSelector);
    if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    const tabs=[...tab.parentElement.querySelectorAll('[role="tab"]')];
    const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:
      (tabs.indexOf(tab)+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    event.preventDefault();
    selectItemTab(tabs[next]);
   });
   // Keep the live dropdown and tab selection when the exported page redraws.
   const update=instance.update;
   let previewAnimations=[],departingPreview=null,itemAuthorPage=null;
   instance.update=()=>{
    const active=document.activeElement;
    const previousLayout=document.querySelector('.ib-table-layout');
    const wasOpen=previousLayout?.classList.contains('ib-preview-open');
    const previousColumns=previousLayout&&getComputedStyle(previousLayout).gridTemplateColumns;
    const previousGap=previousLayout&&getComputedStyle(previousLayout).columnGap;
    const previousPreview=previousLayout?.querySelector('#ib-preview-panel');
    const previousRect=previousPreview?.getBoundingClientRect();
    const outgoing=wasOpen&&!instance.state?.ibPreviewOpen?previousPreview?.cloneNode(true):null;
    previewAnimations.forEach(animation=>animation.cancel());previewAnimations=[];departingPreview?.remove();departingPreview=null;
    update();
    if(itemAuthorPage){document.querySelector('main').replaceChildren(itemAuthorPage);return;}
    syncItemTabs();
    const layout=document.querySelector('.ib-table-layout'),isOpen=layout?.classList.contains('ib-preview-open');
    if(isOpen&&!wasOpen)requestAnimationFrame(()=>document.querySelector('#ib-preview-panel [aria-label="Close item preview"]')?.focus({preventScroll:true}));
    if(wasOpen&&!isOpen)requestAnimationFrame(()=>document.querySelector('[data-preview-item="'+instance.state?.ibSel+'"]')?.focus({preventScroll:true}));
    document.body.classList.toggle('ib-drawer-active',!!isOpen);
    if(active.matches('[data-select-item]'))document.querySelector('[data-select-item="'+active.dataset.selectItem+'"]')?.focus({preventScroll:true});
    if(active.matches(tabSelector))document.getElementById(active.id)?.focus({preventScroll:true});
   };
   window.capSelectItemSource=source=>{selected.clear();selected.add(source==='mine'?'mine-items':'cognia-all-math');try{sessionStorage.setItem(key,JSON.stringify([...selected]));}catch{}instance.setState({ibSource:source,ibBanks:[...selected],ibSel:null,ibQ:'',ibF:{},ibMs:null});};
   document.addEventListener('keydown',event=>{const tab=event.target.closest('[data-item-source]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const source=event.key==='Home'?'library':event.key==='End'?'mine':tab.dataset.itemSource==='mine'?'library':'mine';window.capSelectItemSource(source);document.querySelector('[data-item-source="'+source+'"]')?.focus();});
   document.addEventListener('keydown',event=>{
    const panel=document.querySelector('#ib-preview-panel[role="dialog"]');if(!panel)return;
    if(event.key==='Escape'){event.preventDefault();instance.setState({ibPreviewOpen:false});return;}
    if(event.key==='Tab'){const controls=[...panel.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]')].filter(el=>el.getClientRects().length);const first=controls[0],last=controls.at(-1);if(!first)return;if(event.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){event.preventDefault();last.focus();}else if(!event.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){event.preventDefault();first.focus();}}
   });
   let recoveredSelection=[];if(sourceQuery.get('restoreSelection')==='1'){try{recoveredSelection=JSON.parse(sessionStorage.getItem('capItemBuildSelectionV1')||'{}').ids||[];}catch{}}
   instance.setState({ibBanks:[...selected],ibSource:initialSource,ibQ:sourceQuery.get('search')||'',ibPreviewOpen:sourceQuery.get('preview')==='1',...(recoveredSelection.length?{ibBulkIds:recoveredSelection}:{})});
   const bankQuestion=item=>({...item,id:'bank-'+item.id,stem:item.stem,type:({'Text':'Text entry','True/False':'Multiple choice','Multi-select':'Multiple choice'}[item.type]||item.type),displayType:item.type,options:item.opts||[],correct:item.correct?.length===1?item.correct[0]:item.correct,standard:item.std,marks:Number(item.req?.match(/worth (\d+) points?/)?.[1]||1),sampleAnswer:item.sample||item.rationale,grade:item.grade,subject:item.subject});
   function newAssessmentWithItem(selection){
    const items=Array.isArray(selection)?selection:[selection],groups=new Map();
    for(const item of items){const subject=/ela|english/i.test(item.subject||'')?'English':'Mathematics',group=String(item.grade||'5')+':'+subject;if(!groups.has(group))groups.set(group,{grade:String(item.grade||'5'),subject,items:[]});groups.get(group).items.push(item);}
    const tests=[...groups.values()].map((group,index)=>{const questions=group.items.map(bankQuestion),id='test-'+Date.now()+'-'+index;return {id,title:'New test'+(groups.size>1?' '+(index+1):''),grade:group.grade,subject:group.subject,standard:group.items[0].std||'',page:group.subject==='English'?'CAP-T05-Reading.dc.html':'CAP-T05-Questions.dc.html',questions,state:{chosen:questions.map(q=>q.id),written:Object.fromEntries(questions.map(q=>[q.id,q])),edits:{}}};});
    if(!tests.length)return;window.capPreserveAssessment?.();try{sessionStorage.setItem('capItemBuildSelectionV1',JSON.stringify({ids:items.map(item=>item.id),source:instance.state?.ibSource||'library'}));}catch{}
    try{localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify({title:'New classroom assessment',active:tests[0].id,origin:'builder',tests,intent:window.capItemIntentContext||null}));localStorage.removeItem('cogniaDeliverySessions');}catch{instance.setState({ibBulkNotice:'Couldn’t start the assessment. Please try again.'});return;}
    location.href='CAP-T04-Setup.dc.html?create=scratch&resume=1&own=1&from=items';
   }
   function editableItemTargets(){
    const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}};
    const entries=read('cogniaAssessmentArchiveV1',[]),current=read('cogniaAssessmentTestsV1',null);
    const targets=entries.filter(entry=>entry.status==='draft'&&entry.model?.origin!=='library').flatMap(entry=>(entry.model.tests||[]).map(test=>({entry,model:entry.model,test})));
    const currentSaved=entries.find(entry=>entry.model?.tests?.some(test=>test.id===current?.active));
    if(current?.origin!=='library'&&(!currentSaved||currentSaved.status==='draft')){
     for(const test of current?.tests||[]){const target=targets.find(target=>target.test.id===test.id);if(target){target.model=current;target.test=test;}else targets.unshift({model:current,test});}
    }
    return {entries,current,targets};
   }
   function addItemToTest(selection,trigger,directTarget){
    const items=Array.isArray(selection)?selection:[selection];
    const {entries,current,targets}=editableItemTargets();
    const contains=(test,item)=>(test.questions||[]).some(question=>question.id==='bank-'+item.id||question.stem===item.stem);
    const allAdded=test=>items.every(item=>contains(test,item));
    function saveTarget(target){
     const {entry,model,test}=target;
     const additions=items.filter(item=>!contains(test,item)).map(bankQuestion);if(!additions.length)return;
     const backup=structuredClone(test);test.questions||=[];test.questions.push(...additions);
     test.state||={chosen:[],written:{},edits:{}};test.state.chosen||=[];test.state.written||={};
     for(const question of additions){if(!test.state.chosen.includes(question.id))test.state.chosen.push(question.id);test.state.written[question.id]=question;}
     try{
      if(entry){entry.model=model;entry.updatedAt=new Date().toISOString();localStorage.setItem('cogniaAssessmentArchiveV1',JSON.stringify(entries));}
      if(model===current)localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify(model));
      return additions.length+(additions.length===1?' item added to ':' items added to ')+test.title+'.';
     }catch{Object.assign(test,backup);return 'Couldn’t save the items. Please try again.';}
    }
    if(directTarget!==undefined){const target=targets[directTarget];if(!target)return;const message=saveTarget(target)||'These items are already in this test.';instance.setState({ibBulkNotice:message});requestAnimationFrame(()=>document.querySelector('#ib-bulk-use-trigger')?.focus({preventScroll:true}));return;}
    const dialog=element(`<dialog class="dialog" aria-label="Add to assessment"><div class="dialog-header"><h2 class="dialog-title">Add to assessment</h2><button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close test selection">${icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button></div><div class="dialog-body"><p class="text-body-small" role="status" aria-live="polite"></p>${targets.length?`<div class="dialog-list">${targets.map((target,index)=>`<button class="item" type="button" data-item-target="${index}" ${allAdded(target.test)?'disabled':''}><span class="item-content"><span class="item-title">${esc(target.test.title)}</span><span class="item-description">${esc(target.model.title)}</span></span><span class="badge badge-secondary">${allAdded(target.test)?'Added':'Draft'}</span></button>`).join('')}</div>`:'<div class="empty-state"><p class="empty-title">No editable tests</p><p>Create an assessment to add this item to a test.</p><a class="btn" href="CAP-T03-Assessments.dc.html">Go to assessments</a></div>'}</div></dialog>`);
    document.body.append(dialog);
    dialog.onclose=()=>{dialog.remove();trigger.focus();};
    dialog.addEventListener('click',event=>{
     const button=event.target.closest('[data-item-target]');if(!button)return;
     const message=saveTarget(targets[Number(button.dataset.itemTarget)]);
     if(message){button.disabled=true;button.querySelector('.badge').textContent='Added';dialog.querySelector('[role="status"]').textContent=message;}

    });
    dialog.showModal();
   }
   function createBankItem(openPage=false){
    if(!openPage){const url=new URL(location.href);url.searchParams.set('view','create');url.searchParams.set('from',instance.state?.ibSource==='mine'?'mine':'library');location.assign(url.pathname+url.search);return;}
    const backUrl=new URL(location.href);backUrl.searchParams.delete('view');backUrl.searchParams.delete('from');backUrl.searchParams.delete('preview');backUrl.searchParams.delete('adapt');if(sourceQuery.get('from')==='mine')backUrl.searchParams.set('view','mine');
    const leave=()=>location.assign(backUrl.pathname+backUrl.search);
    // 18 Dec: a new item (not an adapted one) uses the designer's step-by-step Create item flow (item-create-flow.js).
    const openEditor=spec=>{
     const dialog=element('<div class="page item-author-page'+(spec?' icf-editor-page':'')+'"><header class="tests-page-heading"><div class="tests-heading-title"><a class="btn btn-ghost btn-icon" href="'+esc(backUrl.pathname+backUrl.search)+'" aria-label="Back to items">'+icon('<path d="m12 19-7-7 7-7M19 12H5"/>')+'</a><h1 class="text-heading font-semibold" id="create-item-title">Create Item</h1></div></header><section class="card" aria-labelledby="create-item-title"><div class="card-content"><div class="item-author-workspace"><div class="qc-manual"></div></div></div><div class="card-footer item-author-actions"><button class="btn btn-ghost btn-lg" type="button" data-cancel-create>Cancel</button><button class="btn btn-lg" type="submit" form="bank-item-composer">Save item</button></div></section></div>');
      if(spec){dialog.querySelector('.tests-page-heading').replaceWith(element('<div class="icf-editor-head">'+spec.head+'</div>'));}
     itemAuthorPage=dialog;document.querySelector('main').replaceChildren(dialog);document.title='Teacher · Create Item';
     // 7 Dec: Grade and Subject sit in the item form's Item details step, before Item type (split layout).
     const detailFields=[element('<div class="field"><label class="label" for="create-item-grade">Grade</label><select class="select" id="create-item-grade">'+['4','5','6','7','8'].map(grade=>'<option'+(grade==='5'?' selected':'')+'>'+grade+'</option>').join('')+'</select></div>'),element('<div class="field"><label class="label" for="create-item-subject">Subject</label><select class="select" id="create-item-subject"><option value="Maths">Mathematics</option><option value="ELA">English language arts</option></select></div>')];
     const host=dialog.querySelector('.qc-manual'),grade=detailFields[0].querySelector('select'),subject=detailFields[1].querySelector('select');
     const adapted=instance.ibData().find(it=>it.id===sourceQuery.get("adapt"));if(spec){grade.value=spec.grade||'6';subject.value=spec.subject||'Maths';}if(adapted){grade.value=adapted.grade;subject.value=adapted.subject;dialog.querySelector("#create-item-title").textContent="Adapt item";}
     let editor=null,options=null;
     const mountEditor=()=>{
      const draft=!options?.draft&&spec?structuredClone(spec.draft):options?.draft?structuredClone(options.draft):adapted?{type:"Multiple choice",stem:adapted.stem,options:adapted.opts||[],correct:adapted.correct?.[0]??null,standard:adapted.std,dok:adapted.req?.match(/depth of knowledge\s+(\d+)/i)?.[1]||"2",points:adapted.req?.match(/(\d+) points?/i)?.[1]||"1",mis:["","","",""],editing:[false,false,false,false],components:[],supports:{language:{on:false,text:"",words:""},visual:{on:false},read:{on:false},hint:{on:false,text:""},extension:{on:false,text:""}},suggest:"",undoStem:"",editId:null}:undefined;
      editor?.destroy();host.replaceChildren();
      const standards=Object.entries(STANDARD_DESCRIPTIONS).filter(([code])=>subject.value==='ELA'?new RegExp('^[A-Z]+[.]'+grade.value+'[.]').test(code):code.startsWith(grade.value+'.')).map(([code,description])=>[code,description,description]);
      if(!standards.length)standards.push(['','No standard selected','']);
      if(draft&&!standards.some(([code])=>code===draft.standard))draft.standard=standards[0][0];
      options={settings:{grade:grade.value,subject:subject.value==='ELA'?'English':'Mathematics'},standards,scope:dialog,layout:'split',detailFields,draft,view:'items',onCancel:leave,onSave:question=>{
       const now=new Date(),marks=question.marks,item={...question,id:'own-item-'+Date.now(),bankId:'mine-items',grade:grade.value,subject:subject.value,type:'Multiple choice',std:question.standard||'',opts:question.options,correct:[question.correct],rate:0,status:'Draft',edited:new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Johannesburg',month:'numeric',day:'numeric',year:'2-digit'}).format(now),req:'Standard '+(question.standard||'not set')+', depth of knowledge '+question.dok+', worth '+marks+' '+(marks===1?'point':'points')+'.',why:'',rationale:'',assoc:[]};
       try{const stored=JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1')||'[]');localStorage.setItem('cogniaAuthoredBankItemsV1',JSON.stringify([...stored,item]));}catch{throw new Error('Couldn’t save the item. Please try again.');}
       selected.clear();selected.add('mine-items');try{sessionStorage.setItem(key,JSON.stringify([...selected]));}catch{}
       editor?.destroy();if(spec){spec.saved(item);return;}location.assign('CAP-T12-QuestionLibrary.dc.html?view=mine&item='+encodeURIComponent(item.id)+'&preview=1');
      }};
      editor=window.capItemQuality.mount(host,options);
      host.querySelector('form').id='bank-item-composer';
     };
     grade.addEventListener('change',mountEditor);subject.addEventListener('change',mountEditor);
     dialog.querySelector('[data-cancel-create]').onclick=leave;
     mountEditor();
     if(spec)spec.bind(dialog);
    };
    const adaptItem=sourceQuery.get('adapt')?instance.ibData().find(it=>it.id===sourceQuery.get('adapt')):null;
    if(window.capItemFlow&&(!sourceQuery.get('adapt')||adaptItem)){
    
     const mineUrl=id=>'CAP-T12-QuestionLibrary.dc.html?view=mine&item='+encodeURIComponent(id)+'&preview=1';
     // 22 Dec: Create manually on Add your items (for=test). The saved item joins that test and the teacher goes back to it.
     let forTest=null;if(sourceQuery.get('for')==='test'){try{forTest=JSON.parse(sessionStorage.getItem('capItemForTestV1')||'null');}catch{}}
     const testUrl=id=>'CAP-T04-Setup.dc.html?create=scratch&own=1&resume=1&step=items'+(forTest.ctx?'&ctx='+forTest.ctx:'')+(id?'&added='+encodeURIComponent(id):'');
     window.capItemFlow.mount(document.querySelector('main'),{libraryUrl:forTest?testUrl():backUrl.pathname+backUrl.search,mineUrl:forTest?testUrl:mineUrl,forTest:Boolean(forTest),adapt:adaptItem,
      standards:Object.entries(STANDARD_DESCRIPTIONS),
      save:item=>{const stored=JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1')||'[]');localStorage.setItem('cogniaAuthoredBankItemsV1',JSON.stringify([...stored,item]));selected.clear();selected.add('mine-items');try{sessionStorage.setItem(key,JSON.stringify([...selected]));}catch{}},
      targets:()=>editableItemTargets().targets.map(target=>({title:target.test.title,grade:target.test.grade,standard:target.test.standard||'',count:(target.test.questions||[]).length})),
      addTo:(item,index)=>addItemToTest(item,null,index),
      newAssessment:item=>newAssessmentWithItem(item),edit:openEditor});
     return;
    }
    openEditor(null);

   }
   if(sourceQuery.get('view')==='create')createBankItem(true);
   const bulkItems=()=>{const all=instance.ibData();return (instance.state.ibBulkIds||[]).map(id=>all.find(item=>item.id===id)).filter(Boolean);};
   /* 20 Dec (designer): the selection dock (item-dock.js) reads and changes the selection through this. */
   window.capItemDock={state:()=>instance.state,data:()=>instance.ibData(),items:bulkItems,set:next=>instance.setState(next)};
   function adaptOtherItem(item){
    const dialog=element('<dialog class="dialog" aria-label="Adapt item"><div class="dialog-header"><h2 class="dialog-title">Adapt item</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close">'+icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')+'</button></div><form class="form"><div class="dialog-body"><div class="field"><label class="label" for="adapt-stem">Question</label><textarea class="textarea" id="adapt-stem" required>'+esc(item.stem)+'</textarea></div>'+(item.opts?item.opts.map((opt,i)=>'<div class="field"><label class="label" for="adapt-option-'+i+'">Answer '+String.fromCharCode(65+i)+'</label><input class="input" id="adapt-option-'+i+'" value="'+esc(opt)+'" required><label class="check"><input class="checkbox" type="'+(item.type==='Multi-select'?'checkbox':'radio')+'" name="adapt-correct" value="'+i+'" '+(item.correct?.includes(i)?'checked':'')+'>Correct answer</label></div>').join(''):'<div class="field"><label class="label" for="adapt-sample">Sample response</label><textarea class="textarea" id="adapt-sample">'+esc(item.sample||'')+'</textarea></div>')+'</div><div class="dialog-footer"><button type="button" class="btn btn-ghost dialog-close">Cancel</button><button type="submit" class="btn">Save item</button></div></form></dialog>');
    document.body.append(dialog);dialog.querySelectorAll('.dialog-close').forEach(btn=>btn.onclick=()=>dialog.close());dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.querySelector('form').onsubmit=e=>{e.preventDefault();const stem=dialog.querySelector('#adapt-stem').value.trim();if(!stem)return;const copy={...structuredClone(item),stem,id:'own-item-'+Date.now(),bankId:'mine-items',sourceItemId:item.id,status:'Draft'};if(item.opts){copy.opts=item.opts.map((_,i)=>dialog.querySelector('#adapt-option-'+i).value);copy.correct=[...dialog.querySelectorAll('[name="adapt-correct"]:checked')].map(el=>Number(el.value));if(!copy.correct.length)return;}else copy.sample=dialog.querySelector('#adapt-sample').value;try{const saved=JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1')||'[]');localStorage.setItem('cogniaAuthoredBankItemsV1',JSON.stringify([...saved,copy]));location.assign('CAP-T12-QuestionLibrary.dc.html?view=mine&item='+encodeURIComponent(copy.id)+'&preview=1');}catch{alert('Could not save this item.');}};
    dialog.showModal();
   }
   function saveBulkItems(){
    const items=bulkItems();if(!items.length)return;
    try{const saved=JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1')||'[]'),now=Date.now();let count=0;
     items.forEach((item,index)=>{if(item.bankId||saved.some(copy=>copy.sourceItemId===item.id))return;saved.push({...structuredClone(item),id:'saved-item-'+now+'-'+index,sourceItemId:item.id,bankId:'mine-items'});count++;});
     localStorage.setItem('cogniaAuthoredBankItemsV1',JSON.stringify(saved));instance.setState({ibBulkNotice:count?count+(count===1?' item saved to My items.':' items saved to My items.'):'These items are already in My items.'});requestAnimationFrame(()=>document.querySelector('#ib-bulk-use-trigger')?.focus({preventScroll:true}));
    }catch{instance.setState({ibBulkNotice:'Couldn’t save the selected items. Please try again.'});}
   }
   function openBulkDrafts(focus=false){
    const branch=document.querySelector('.ib-bulk-draft-branch');if(!branch)return;
    const submenu=branch.querySelector('.menu'),add=branch.querySelector('[data-bulk-add]');
    if(submenu.hidden){
     const {targets}=editableItemTargets(),items=bulkItems();
     submenu.innerHTML=targets.length?targets.map((target,index)=>{
      const added=items.every(item=>(target.test.questions||[]).some(question=>question.id==='bank-'+item.id||question.stem===item.stem));
      return '<button type="button" class="menu-item" role="menuitem" tabindex="-1" data-bulk-draft="'+index+'" '+(added?'disabled':'')+'><span class="ib-bulk-draft-copy"><span class="text-body-small font-semibold">'+esc(target.model.title||'Untitled assessment')+'</span><span class="text-body-small text-muted-foreground">'+esc(target.test.title)+(added?' — Added':'')+'</span></span></button>';
     }).join(''):'<p class="text-body-small text-muted-foreground">No editable assessment drafts</p>';
     submenu.hidden=false;add.setAttribute('aria-expanded','true');
    }
    if(focus)submenu.querySelector('button:not(:disabled)')?.focus();
   }
   function closeBulkDrafts(){const branch=document.querySelector('.ib-bulk-draft-branch');if(!branch)return;branch.querySelector('.menu').hidden=true;branch.querySelector('[data-bulk-add]').setAttribute('aria-expanded','false');}
   document.addEventListener('click',event=>{
    if(event.target.closest('[data-bulk-add]')){event.stopPropagation();openBulkDrafts(true);return;}
    const pick=event.target.closest('[data-bulk-draft]');if(pick){event.stopPropagation();addItemToTest(bulkItems(),document.querySelector('#ib-bulk-use-trigger'),Number(pick.dataset.bulkDraft));return;}
    if(!event.target.closest('.ib-bulk-draft-branch'))closeBulkDrafts();
   },true);
   document.addEventListener('pointerover',event=>{if(event.pointerType==='mouse'&&event.target.closest('[data-bulk-add]'))openBulkDrafts();const button=event.target.closest('[data-item-id]');if(button)button.classList.remove('btn-ghost');});
   document.addEventListener('pointerout',event=>{const button=event.target.closest('[data-item-id]');if(button&&!button.contains(event.relatedTarget))button.classList.add('btn-ghost');const branch=event.target.closest('.ib-bulk-draft-branch');if(branch&&!branch.contains(event.relatedTarget)&&!branch.contains(document.activeElement))closeBulkDrafts();});
   document.addEventListener('keydown',event=>{
    const menu=event.target.closest('#ib-bulk-use-menu');if(!menu)return;
    const branch=menu.querySelector('.ib-bulk-draft-branch'),add=branch.querySelector('[data-bulk-add]'),submenu=branch.querySelector('.menu');
    if(!submenu.contains(event.target)&&['ArrowUp','ArrowDown','Home','End'].includes(event.key)){
     const options=[menu.querySelector('[data-bulk-start]'),add],index=options.indexOf(document.activeElement);
     const next={ArrowDown:(index+1)%options.length,ArrowUp:(index-1+options.length)%options.length,Home:0,End:options.length-1};
     event.preventDefault();event.stopPropagation();closeBulkDrafts();options[next[event.key]].focus();return;
    }
    if(event.target===add&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();event.stopPropagation();openBulkDrafts(true);return;}
    if(!submenu.contains(event.target))return;
    if(['Escape','ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();event.stopPropagation();closeBulkDrafts();add.focus();return;}
    const options=[...submenu.querySelectorAll('button:not(:disabled)')],index=options.indexOf(document.activeElement);
    const next={ArrowDown:(index+1)%options.length,ArrowUp:(index-1+options.length)%options.length,Home:0,End:options.length-1};
    if(Object.hasOwn(next,event.key)){event.preventDefault();event.stopPropagation();options[next[event.key]]?.focus();}
   },true);
   document.addEventListener('click',event=>{
    if(event.target.closest('[data-bulk-start]')){const items=bulkItems();if(items.length)newAssessmentWithItem(items);return;}
    if(event.target.closest('[data-bulk-save]')){saveBulkItems();return;}
        const savePreview=event.target.closest('[data-save-preview-item]');
    if(savePreview){const item=instance.ibData().find(it=>it.id===savePreview.dataset.savePreviewItem);if(!item)return;try{const saved=JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1')||'[]');if(!item.bankId&&!saved.some(it=>it.sourceItemId===item.id)){saved.push({...structuredClone(item),id:'saved-item-'+Date.now(),sourceItemId:item.id,bankId:'mine-items'});localStorage.setItem('cogniaAuthoredBankItemsV1',JSON.stringify(saved));}instance.setState({ibPreviewSaveRefresh:Date.now()});}catch{alert('Could not save the item. Please try again.');}return;}
    const adaptPreview=event.target.closest('[data-adapt-item]');
    if(adaptPreview){const item=instance.ibData().find(it=>it.id===adaptPreview.dataset.adaptItem);if(!item)return;if(item.type!=='Multiple choice'){adaptOtherItem(item);return;}const url=new URL(location.href);url.searchParams.set('view','create');url.searchParams.set('from',instance.state?.ibSource==='mine'?'mine':'library');url.searchParams.set('adapt',item.id);location.assign(url.pathname+url.search);return;}
    if(event.target.closest('[data-create-bank-item]')){createBankItem();return;}
    // 30 Nov: Use item, New assessment: start a new assessment whose first test holds this item, then go to Test setup.
    const fresh=event.target.closest('[data-new-bank-assessment]');
    if(fresh){const item=instance.ibData().find(item=>item.id===fresh.dataset.newBankAssessment);if(item)newAssessmentWithItem(item);return;}
    const add=event.target.closest('[data-add-bank-item]');
    if(add){const item=instance.ibData().find(item=>item.id===add.dataset.addBankItem);if(item)addItemToTest(item,add);return;}
    const tab=event.target.closest(tabSelector);
    if(tab){selectItemTab(tab);return;}
    const card=event.target.closest('a.ib-associated-card');
    if(!card||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const fromItem=new URL(card.href).searchParams.get('fromItem');
    if(!fromItem)return;
    const current=new URL(location.href);
    current.searchParams.set('item',fromItem);
    history.replaceState(history.state,'',current);
   });
  });
})();

// 14 Dec: Item preview. "Review standard" opens details under the standard. A re-render of the open preview (e.g. Add to selection)
// keeps the panel still: no slide-in replay, same scroll position, same open details.
(()=>{
 const root=document.documentElement,domains={OA:'Operations and algebraic thinking',NBT:'Number and operations in base ten',NF:'Number and operations: fractions',MD:'Measurement and data',G:'Geometry',EE:'Expressions and equations',RP:'Ratios and proportional relationships',NS:'The number system',SP:'Statistics and probability',RI:'Reading: informational text',RL:'Reading: literature',W:'Writing',L:'Language'};
 let scroll=0,lastPanel=null;
 const esc=v=>String(v??'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
 function fill(panel){
  const button=panel.querySelector('[data-review-standard]'),more=panel.querySelector('#ip-std-more');if(!button||!more)return;
  const std=button.dataset.reviewStandard,parts=std.split('.'),title=panel.querySelector('.ip-std-copy .text-body-small')?.textContent.replace(/^Does not match your intent: /,'')||'';
  let count=0;try{count=(window.capItemBankData?.()||[]).filter(item=>item.std===std).length;}catch{}
  more.innerHTML='<dl class="text-body-small"><dt class="text-muted-foreground">Description</dt><dd>'+esc(title||std)+'</dd><dt class="text-muted-foreground">Grade</dt><dd>'+esc(/^\d+$/.test(parts[0])?'Grade '+parts[0]:'—')+'</dd><dt class="text-muted-foreground">Domain</dt><dd>'+esc(domains[parts[1]]||parts[1]||'—')+'</dd><dt class="text-muted-foreground">Cluster</dt><dd>'+esc(parts.slice(0,3).join('.'))+'</dd><dt class="text-muted-foreground">In the item bank</dt><dd>'+count+(count===1?' item':' items')+' for this standard</dd></dl><button type="button" class="btn btn-outline btn-sm" data-std-show-items="'+esc(std)+'">Show items for this standard</button>';
  const open=root.dataset.ipStdOpen===std;more.hidden=!open;button.setAttribute('aria-expanded',String(open));
 }
 function settle(){
  const panel=document.getElementById('ib-preview-panel');
  if(!panel){if(lastPanel){delete root.dataset.ipOpen;delete root.dataset.ipStdOpen;scroll=0;}lastPanel=null;return;}
  if(panel===lastPanel)return;
  if(root.dataset.ipOpen){panel.classList.add('ip-steady');const area=panel.querySelector('.ip-scroll');if(area)area.scrollTop=scroll;}
  root.dataset.ipOpen='1';lastPanel=panel;fill(panel);
  panel.querySelector('.ip-scroll')?.addEventListener('scroll',event=>{scroll=event.currentTarget.scrollTop;},{passive:true});
 }
 new MutationObserver(settle).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',event=>{
  const toggle=event.target.closest('[data-review-standard]');
  if(toggle){const std=toggle.dataset.reviewStandard;if(root.dataset.ipStdOpen===std)delete root.dataset.ipStdOpen;else root.dataset.ipStdOpen=std;const panel=document.getElementById('ib-preview-panel');if(panel)fill(panel);return;}
  const show=event.target.closest('[data-std-show-items]');if(!show)return;
  const select=document.getElementById('ib-visible-std'),std=show.dataset.stdShowItems;
  if(select&&[...select.options].some(o=>(o.value||o.text)===std)){select.value=std;select.dispatchEvent(new Event('change',{bubbles:true}));}
  document.querySelector('#ib-preview-panel [aria-label="Close item preview"]')?.click();
 });
})();
