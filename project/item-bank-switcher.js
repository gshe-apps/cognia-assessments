/* Shared bank dropdown for the test builder and the Item banks page. */
(() => {
  const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  const element=markup=>{const template=document.createElement('template');template.innerHTML=markup.trim();return template.content.firstElementChild;};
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
   const slot=document.querySelector('main.ib-main .ib-bank-slot');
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

   // 1 Dec: the Items search is a plain text search (no bank dropdown); banks are chosen in the Filters pop-up.
   const search=element(`<div class="search search-md ib-item-search" role="search">${icon('<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />').replace('<svg','<svg class="search-icon"')}<input class="input search-input" type="search" id="ib-item-search" placeholder="Search item banks" aria-label="Search items" autocomplete="off"></div>`);
   const searchInput=search.querySelector('input');
   searchInput.addEventListener('input',()=>instance.setState({ibQ:searchInput.value,ibSel:null}));
   const dropdown={field:search,selection:document.createComment(''),refresh(){if(searchInput.value!==(instance.state?.ibQ||''))searchInput.value=instance.state?.ibQ||'';}};

   // 1 Dec: the Filters pop-up. The filters are tabs down a grey side panel (with how many are picked); the chosen filter's
   // checkbox list with item counts sits on the right;
   // then Reset all, Cancel and Apply filters. Nothing changes until Apply.
   window.capOpenItemFilters=()=>{
    const model=window.capItemFilterModel;if(!model)return;
    const trigger=document.getElementById('ib-filters-trigger');
    let draft=JSON.parse(JSON.stringify(model.picked||{}));
    let active=model.groups[0].k;
    const close=icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
    const dialog=element(`<dialog class="dialog ib-filter-dialog theme-assessments" aria-labelledby="ib-filter-title">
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
      <div class="item-group ib-filter-options" role="group" aria-label="${esc(g.label)}">${g.opts.map((o,i)=>`<label class="item ib-filter-option"><input type="checkbox" class="checkbox" value="${esc(o.v)}"${picked.includes(o.v)?' checked':''}><span class="item-content text-body-base">${esc(o.name)}</span><span class="text-body-small text-muted-foreground">${o.count} ${o.count===1?'item':'items'}</span></label>`).join('')}</div>`;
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
    dialog.addEventListener('close',()=>{dialog.remove();document.getElementById('ib-filters-trigger')?.focus();},{once:true});
    document.body.append(dialog);draw();dialog.showModal();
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
   instance.update=()=>{
    const active=document.activeElement;
    update();
    document.querySelector('.ib-bank-slot').append(dropdown.field,dropdown.selection);
    dropdown.refresh();
    syncItemTabs();
    if(dropdown.field.contains(active)||dropdown.selection.contains(active))active.focus({preventScroll:true});
    if(active.matches(tabSelector))document.getElementById(active.id)?.focus({preventScroll:true});
   };
   window.capSelectItemSource=source=>{selected.clear();selected.add(source==='mine'?'mine-items':'cognia-all-math');try{sessionStorage.setItem(key,JSON.stringify([...selected]));}catch{}instance.setState({ibSource:source,ibBanks:[...selected],ibSel:null,ibQ:'',ibF:{},ibMs:null});};
   document.addEventListener('keydown',event=>{const tab=event.target.closest('[data-item-source]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const source=event.key==='Home'?'library':event.key==='End'?'mine':tab.dataset.itemSource==='mine'?'library':'mine';window.capSelectItemSource(source);document.querySelector('[data-item-source="'+source+'"]')?.focus();});
   instance.setState({ibBanks:[...selected],ibSource:initialSource});
   const bankQuestion=item=>({id:'bank-'+item.id,stem:item.stem,type:({'Text':'Text entry','True/False':'Multiple choice','Multi-select':'Multiple choice'}[item.type]||item.type),displayType:item.type,options:item.opts||[],correct:item.correct?.length===1?item.correct[0]:item.correct,standard:item.std,marks:Number(item.req?.match(/worth (\d+) points?/)?.[1]||1),sampleAnswer:item.sample||item.rationale,grade:item.grade,subject:item.subject});
   function newAssessmentWithItem(item){
    const question=bankQuestion(item),id='test-'+Date.now();
    const subject=/ela|english/i.test(item.subject||'')?'English':'Mathematics';
    const test={id,title:'New test',grade:String(item.grade||'5'),subject,standard:item.std||'',page:subject==='English'?'CAP-T05-Reading.dc.html':'CAP-T05-Questions.dc.html',questions:[question],state:{chosen:[question.id],written:{[question.id]:question},edits:{}}};
    window.capPreserveAssessment?.();
    try{localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify({title:'New classroom assessment',active:id,origin:'builder',tests:[test]}));localStorage.removeItem('cogniaDeliverySessions');}catch{}
    location.href='CAP-T04-Setup.dc.html';
   }
   function addItemToTest(item,trigger){
    const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback;}catch{return fallback;}};
    const entries=read('cogniaAssessmentArchiveV1',[]),current=read('cogniaAssessmentTestsV1',null);
    const targets=entries.filter(entry=>entry.status==='draft'&&entry.model?.origin!=='library').flatMap(entry=>(entry.model.tests||[]).map(test=>({entry,model:entry.model,test})));
    const currentSaved=entries.find(entry=>entry.model?.tests?.some(test=>test.id===current?.active));
    if(current?.origin!=='library'&&(!currentSaved||currentSaved.status==='draft')){
     for(const test of current?.tests||[]){const target=targets.find(target=>target.test.id===test.id);if(target){target.model=current;target.test=test;}else targets.unshift({model:current,test});}
    }
    const contains=test=>(test.questions||[]).some(question=>question.id==='bank-'+item.id||question.stem===item.stem);
    const dialog=element(`<dialog class="dialog" aria-label="Add to assessment"><div class="dialog-header"><h2 class="dialog-title">Add to assessment</h2><button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close test selection">${icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button></div><div class="dialog-body"><p class="text-body-small" role="status" aria-live="polite"></p>${targets.length?`<div class="dialog-list">${targets.map((target,index)=>`<button class="item" type="button" data-item-target="${index}" ${contains(target.test)?'disabled':''}><span class="item-content"><span class="item-title">${esc(target.test.title)}</span><span class="item-description">${esc(target.model.title)}</span></span><span class="badge badge-secondary">${contains(target.test)?'Added':'Draft'}</span></button>`).join('')}</div>`:'<div class="empty-state"><p class="empty-title">No editable tests</p><p>Create an assessment to add this item to a test.</p><a class="btn" href="CAP-T03-Assessments.dc.html">Go to assessments</a></div>'}</div></dialog>`);
    document.body.append(dialog);
    dialog.onclose=()=>{dialog.remove();trigger.focus();};
    dialog.addEventListener('click',event=>{
     const button=event.target.closest('[data-item-target]');if(!button)return;
     const {entry,model,test}=targets[Number(button.dataset.itemTarget)];
     if(contains(test))return;
     const question={id:'bank-'+item.id,stem:item.stem,type:({'Text':'Text entry','True/False':'Multiple choice','Multi-select':'Multiple choice'}[item.type]||item.type),displayType:item.type,options:item.opts||[],correct:item.correct?.length===1?item.correct[0]:item.correct,standard:item.std,marks:Number(item.req?.match(/worth (\d+) points?/)?.[1]||1),sampleAnswer:item.sample||item.rationale,grade:item.grade,subject:item.subject};
     test.questions||=[];test.questions.push(question);
     test.state||={chosen:[],written:{},edits:{}};test.state.chosen||=[];test.state.written||={};test.state.chosen.push(question.id);test.state.written[question.id]=question;
     try{
      if(entry){entry.model=model;entry.updatedAt=new Date().toISOString();localStorage.setItem('cogniaAssessmentArchiveV1',JSON.stringify(entries));}
      if(model===current)localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify(model));
      button.disabled=true;button.querySelector('.badge').textContent='Added';dialog.querySelector('[role="status"]').textContent='Item added to '+test.title+'.';
     }catch{test.questions.pop();test.state.chosen.pop();delete test.state.written[question.id];dialog.querySelector('[role="status"]').textContent='Couldn’t save the item. Please try again.';}
    });
    dialog.showModal();
   }
   function createBankItem(){
    const field=(label,name,control)=>'<div class="field"><label class="label" for="create-item-'+name+'">'+label+'</label>'+control.replace(' name=', ' id="create-item-'+name+'" name=')+'</div>';
    const dialog=element('<dialog class="dialog item-author-dialog" aria-labelledby="create-item-title"><div class="dialog-header"><h2 class="dialog-title" id="create-item-title">Create item</h2><button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close item editor">'+icon('<path d="M18 6 6 18M6 6l12 12"/>')+'</button></div><div class="dialog-body"><form class="form" id="create-bank-item-form">'
     +'<div class="form-grid">'+field('Item type','type','<select class="select" name="type"><option>Multiple choice</option><option>Text</option></select>')+field('Grade','grade','<input class="input" name="grade" type="number" min="1" max="12" value="5" required>')+field('Subject','subject','<select class="select" name="subject"><option value="Maths">Mathematics</option><option value="ELA">English language arts</option></select>')+field('Standard (optional)','standard','<input class="input" name="standard">')+'</div>'
     +field('Question','stem','<textarea class="textarea" name="stem" required></textarea>')+'<div data-create-options>'+field('Answer options (one per line)','options','<textarea class="textarea" name="options"></textarea>')+'</div><div class="form-grid"><div data-create-correct>'+field('Correct option number','correct','<input class="input" name="correct" type="number" min="1" max="8" value="1">')+'</div>'+field('Points','points','<input class="input" name="points" type="number" min="1" max="100" value="1" required>')+'</div>'+field('Answer explanation','answer','<textarea class="textarea" name="answer" required></textarea>')+'<p class="field-error" role="alert" data-create-error></p></form></div><div class="dialog-footer"><button class="btn btn-ghost" type="button" data-cancel-create>Cancel</button><button class="btn" type="submit" form="create-bank-item-form">Save item</button></div></dialog>');
    document.body.append(dialog);const form=dialog.querySelector('form');
    dialog.querySelector('[data-cancel-create]').onclick=()=>dialog.close();
    form.elements.type.onchange=()=>{const text=form.elements.type.value==='Text';dialog.querySelector('[data-create-options]').hidden=text;dialog.querySelector('[data-create-correct]').hidden=text;};
    form.onsubmit=event=>{
     event.preventDefault();const f=form.elements,error=dialog.querySelector('[data-create-error]'),stem=f.stem.value.trim(),rationale=f.answer.value.trim(),options=f.options.value.split('\n').map(v=>v.trim()).filter(Boolean),correct=Number(f.correct.value)-1,text=f.type.value==='Text';
     if(!stem||!rationale){error.textContent='Enter a question and an answer explanation.';return;}
     if(!text&&(options.length<2||options.length>8||new Set(options).size!==options.length||correct<0||correct>=options.length)){error.textContent='Enter 2–8 distinct options and a valid correct option number.';return;}
     const marks=Number(f.points.value),now=new Date(),item={id:'own-item-'+Date.now(),bankId:'mine-items',stem,grade:String(f.grade.value),subject:f.subject.value,type:f.type.value,std:f.standard.value.trim(),rate:0,status:'Draft',edited:(now.getMonth()+1)+'/'+now.getDate()+'/'+String(now.getFullYear()).slice(-2),req:'Worth '+marks+' '+(marks===1?'point':'points')+'. '+rationale,why:'',rationale,sample:text?rationale:'',assoc:[],...(!text?{opts:options,correct:[correct]}:{})};
     try{const stored=JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1')||'[]');localStorage.setItem('cogniaAuthoredBankItemsV1',JSON.stringify([...stored,item]));selected.clear();selected.add('mine-items');sessionStorage.setItem(key,JSON.stringify([...selected]));dialog.close();instance.setState({ibSource:'mine',ibBanks:[...selected],ibSel:item.id,ibQ:'',ibF:{}});}catch{error.textContent='Couldn’t save the item. Please try again.';}
    };
    dialog.addEventListener('close',()=>{dialog.remove();document.querySelector('[data-create-bank-item]')?.focus();},{once:true});dialog.showModal();
   }
   document.addEventListener('click',event=>{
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
