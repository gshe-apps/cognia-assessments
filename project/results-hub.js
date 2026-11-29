/* Shared class records keep Results and class performance in sync. */
window.capTeacherClasses = function() {
    const L = (name, absent, pct, score, status, photo) => ({ name, absent, pct, score, status, photo: photo || '' });
    const E = (name, photo) => ({ name, photo: photo || '' });
    const av = 'assets/avatars/';
    const base = [
      { id: 'math-04', code: 'MATH-04', title: 'Grade 4 Maths', status: 'Active', assessments: 13, assigned: 12, educators: [E('Daniel Okafor', av + 'educator-1.png'), E('Alice Moreau'), E('Hannah Price', av + 'educator-2.png'), E('Jordan Kim'), E('Priya Tan')], learners: [
        L('Jack Alfredo', 0, 50, 80, 'advancing', av + 'learner-jack-alfredo.png'), L('Maria Gonzalez', 0, 75, 21, 'attention', av + 'learner-maria-gonzalez.png'), L('John Robenson', 1, 25, 42, 'steady'),
        L('Emily Carter', 0, 50, 75, 'advancing'), L('David Lee', 5, 25, 13, 'attention'), L('Kathrine Benedict', 0, 0, null, 'notstarted', av + 'learner-kathrine-benedict.png'),
        L('Aaliyah Johnson', 0, 83, 91, 'advancing'), L('Benjamin Nguyen', 2, 42, 58, 'steady'), L('Sienna Patel', 0, 67, 77, 'advancing'),
        L('Tyler Brooks', 4, 17, 34, 'attention'), L('Hana Sato', 1, 50, 62, 'steady'), L('Marcus Reid', 0, 0, null, 'notstarted') ] },
      { id: 'math-05', code: 'MATH-05', title: 'Grade 5 Maths', status: 'Active', assessments: 9, assigned: 8, educators: [E('Alice Moreau'), E('Ravi Shah')], learners: [
        L('Olivia Brown', 0, 75, 88, 'advancing'), L('Noah Wilson', 2, 50, 64, 'steady'), L('Ava Martin', 0, 100, 92, 'advancing'), L('Liam Taylor', 3, 25, 38, 'attention') ] },
      { id: 'math-06', code: 'MATH-06', title: 'Grade 6 Maths', status: 'Active', assessments: 10, assigned: 9, educators: [E('Ravi Shah'), E('Daniel Okafor', av + 'educator-1.png')], learners: [
        L('Zoe Mitchell', 0, 67, 84, 'advancing'), L('Aiden Scott', 3, 33, 47, 'steady'), L('Grace Turner', 6, 22, 29, 'attention'), L('Mason Hall', 0, 0, null, 'notstarted'), L('Ella Wright', 1, 56, 68, 'steady') ] },
      { id: 'ela-04', code: 'ELA-04', title: 'Grade 4 English Language Arts', status: 'Active', assessments: 11, assigned: 10, educators: [E('Jordan Kim'), E('Hannah Price', av + 'educator-2.png'), E('Priya Tan')], learners: [
        L('Mia Thompson', 0, 60, 71, 'advancing'), L('Lucas White', 1, 40, 55, 'steady'), L('Sofia Harris', 0, 0, null, 'notstarted'), L('Ethan Clark', 4, 30, 34, 'attention') ] },
      { id: 'ela-05', code: 'ELA-05', title: 'Grade 5 English Language Arts', status: 'Active', assessments: 7, assigned: 6, educators: [E('Daniel Okafor', av + 'educator-1.png')], learners: [
        L('Isla Lewis', 0, 50, 79, 'advancing'), L('Jack Walker', 0, 50, 61, 'steady'), L('Chloe Young', 2, 33, 58, 'steady'), L('Leo King', 0, 67, 83, 'advancing') ] },
      { id: 'ela-06', code: 'ELA-06', title: 'Grade 6 English Language Arts', status: 'Active', assessments: 8, assigned: 7, educators: [E('Priya Tan'), E('Jordan Kim'), E('Alice Moreau')], learners: [
        L('Harper Adams', 0, 71, 86, 'advancing'), L('Owen Baker', 2, 43, 59, 'steady'), L('Lily Nelson', 0, 86, 91, 'advancing'), L('Caleb Rivera', 4, 14, 31, 'attention'), L('Ruby Campbell', 0, 57, 73, 'advancing') ] },
    ];
    try { return base.concat(JSON.parse(localStorage.getItem('cogniaTeacherClassesV1')||'[]').filter(c=>c.id&&c.title&&Array.isArray(c.learners))); } catch { return base; }
};

(() => {
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icons={users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',chart:'<path d="M3 3v18h18M7 14v3M12 9v8M17 5v12"/>',check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',alert:'<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',arrow:'<path d="m9 18 6-6-6-6"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',close:'<path d="M18 6 6 18M6 6l12 12"/>'};
 const icon=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
 const params=new URLSearchParams(location.search);
 const learnersView=params.get('view')==='learners';
 let query='',status='all';
 const statusMeta={advancing:['Advancing','success'],steady:['Steady','warning'],attention:['Needs attention','destructive'],notstarted:['Not started','secondary']};
 const roster=()=>window.capTeacherClasses().flatMap(c=>c.learners.map(l=>({...l,classId:c.id,classTitle:c.title})));
 const nav=()=>`<nav class="tabs-list results-hub-nav" aria-label="Results views"><a class="tab" href="CAP-T13-Results.dc.html" ${!learnersView?'aria-current="page"':''}>Overview</a><a class="tab" href="CAP-T11-Classes.dc.html">Classes</a><a class="tab" href="CAP-T13-Results.dc.html?view=learners" ${learnersView?'aria-current="page"':''}>Learners</a></nav>`;
 const linkCard=(href,content)=>`<a class="card-link card-link-raised" href="${esc(href)}"><section class="card"><div class="card-content results-hub-card">${content}</div></section></a>`;
 function overview(){
  const tests=window.capScoringQueue?.tests()||[];
  const pending=tests.reduce((sum,t)=>sum+t.left,0);
  const results=window.capOverviewCalendar?.results;
  const entries=results?.entries||[];
  const ready=entries.filter(e=>!results.isReviewed(e));
  const classes=window.capTeacherClasses(),learners=roster();
  return `<section aria-labelledby="results-actions-title" class="results-hub-section"><h2 id="results-actions-title" class="text-body-base font-semibold">Needs your attention</h2><div class="results-hub-actions">
   <section class="card"><div class="card-content results-hub-card"><div class="results-hub-card-heading"><span class="icon-muted">${icon('alert')}</span><h3 class="text-body-base font-semibold">Scoring</h3><span class="badge badge-${pending?'destructive':'success'}">${pending} responses</span></div><p class="text-body-small text-muted-foreground">${pending?'Review written responses before results are ready.':'All written responses have been scored.'}</p><div class="results-hub-task-list">${tests.map(t=>`<a class="btn btn-ghost item" href="${esc(t.href)}"><span class="item-content"><span class="text-body-small font-semibold">${esc(t.title)}</span><span class="text-body-small text-muted-foreground">${esc(t.classLabel)}</span></span><span class="badge badge-secondary">${t.left} to score</span>${icon('arrow')}</a>`).join('')}</div>${!pending?'<p class="text-body-small">You’re up to date.</p>':''}</div></section>
   <section class="card"><div class="card-content results-hub-card"><div class="results-hub-card-heading"><span class="icon-muted">${icon('check')}</span><h3 class="text-body-base font-semibold">Ready to review</h3><span class="badge badge-success">${ready.length} assessments</span></div><p class="text-body-small text-muted-foreground">Check completed results and plan your next steps.</p><div class="results-hub-task-list">${ready.map(e=>`<a class="btn btn-ghost item" href="${esc(results.href(e))}"><span class="item-content"><span class="text-body-small font-semibold">${esc(e.title)}</span><span class="text-body-small text-muted-foreground">${esc(e.classLabel)}</span></span>${icon('arrow')}</a>`).join('')||'<p class="text-body-small">All completed assessments have been reviewed.</p>'}</div><a class="btn btn-ghost btn-sm" href="CAP-T17-FeedbackRelease.dc.html">Manage feedback release ${icon('arrow')}</a></div></section>
  </div></section>
  <section class="results-hub-section" aria-labelledby="results-explore-title"><h2 class="text-body-base font-semibold" id="results-explore-title">Explore performance</h2><div class="results-hub-actions">
   ${linkCard('CAP-T11-Classes.dc.html',`<div class="results-hub-card-heading"><span class="icon-muted">${icon('users')}</span><h3 class="text-body-base font-semibold">Classes</h3>${icon('arrow')}</div><p class="text-body-small text-muted-foreground">See class performance, assessment progress, and learners who need support.</p><span class="text-body-small font-semibold">${classes.length} classes</span>`)}
   ${linkCard('CAP-T13-Results.dc.html?view=learners',`<div class="results-hub-card-heading"><span class="icon-muted">${icon('chart')}</span><h3 class="text-body-base font-semibold">Learners</h3>${icon('arrow')}</div><p class="text-body-small text-muted-foreground">Find individual learners and see how they are progressing.</p><span class="text-body-small font-semibold">${learners.length} learners</span>`)}
  </div></section>
  <section class="results-hub-section" aria-labelledby="results-recent-title"><h2 class="text-body-base font-semibold" id="results-recent-title">Assessment results</h2><div class="results-hub-recent">${entries.map(e=>{
   const max=e.questions.reduce((sum,q)=>sum+q.marks,0);
   const avg=Math.round(e.scores.reduce((sum,[,scores])=>sum+scores.reduce((s,n)=>s+n,0),0)/(e.scores.length*max)*100);
   return linkCard(results.href(e),`<div class="results-hub-card-heading"><h3 class="text-body-base font-semibold">${esc(e.title)}</h3>${icon('arrow')}</div><span class="text-body-small text-muted-foreground">${esc(e.classLabel)}</span><div class="results-hub-card-heading"><span class="text-body-small">${avg}% average</span><span class="badge badge-${results.isReviewed(e)?'secondary':'success'}">${results.isReviewed(e)?'Reviewed':'Ready to review'}</span></div>`);
  }).join('')}${linkCard('CAP-T13-Results.dc.html?view=assessment',`<div class="results-hub-card-heading"><h3 class="text-body-base font-semibold">Fractions check</h3>${icon('arrow')}</div><span class="text-body-small text-muted-foreground">Grade 5 Mathematics</span><span class="badge badge-secondary">Live results</span>`)}</div></section>`;
 }
 function learnerContent(){
  return `<section class="results-hub-section" aria-labelledby="results-learners-title"><h2 id="results-learners-title" class="text-body-base font-semibold">Learner performance</h2><div class="results-hub-filters"><div class="search" role="search">${icon('search').replace('class="icon"','class="search-icon"')}<input type="search" class="input search-input" placeholder="Search learners or classes" aria-label="Search learners or classes" data-hub-learner-search value="${esc(query)}"></div><select class="select select-md" aria-label="Learner status" data-hub-learner-status><option value="all">All statuses</option>${Object.entries(statusMeta).map(([key,[label]])=>`<option value="${key}" ${status===key?'selected':''}>${label}</option>`).join('')}</select></div><div class="table-wrap"><table class="table"><thead><tr><th>Learner</th><th>Class</th><th class="num">Assessment progress</th><th class="num">Overall score</th><th>Status</th><th><span class="sr-only">View learner</span></th></tr></thead><tbody data-hub-learner-rows></tbody></table></div><p class="text-body-small text-muted-foreground" data-hub-learner-empty hidden>No learners match your search.</p></section>`;
 }
 function renderRows(){
  const body=document.querySelector('[data-hub-learner-rows]');if(!body)return;
  const all=roster();
  const rows=all.map((l,index)=>({...l,index})).filter(l=>(status==='all'||l.status===status)&&`${l.name} ${l.classTitle}`.toLowerCase().includes(query.toLowerCase().trim()));
  body.innerHTML=rows.map(l=>`<tr><td><span class="results-hub-person"><span class="avatar avatar-sm">${esc(l.name.split(' ').map(n=>n[0]).slice(0,2).join(''))}</span>${esc(l.name)}</span></td><td>${esc(l.classTitle)}</td><td class="num">${l.pct}%</td><td class="num">${l.score==null?'No score yet':l.score+'%'}</td><td><span class="badge badge-${statusMeta[l.status][1]}">${statusMeta[l.status][0]}</span></td><td><button class="btn btn-ghost btn-icon btn-sm" aria-label="View ${esc(l.name)}" data-hub-learner="${l.index}">${icon('arrow')}</button></td></tr>`).join('');
  document.querySelector('[data-hub-learner-empty]').hidden=rows.length!==0;
 }
 function mount(){
  const root=document.querySelector('[data-results-hub]');if(!root||root.dataset.mounted)return;
  root.dataset.mounted='true';
  root.innerHTML=`<header class="results-hub-heading"><h1 class="text-heading font-semibold">Results</h1></header>${nav()}${learnersView?learnerContent():overview()}`;
  renderRows();
 }
 function openLearner(index){
  const l=roster()[index];if(!l)return;
  const dialog=document.createElement('dialog');dialog.className='dialog';
  dialog.innerHTML=`<div class="dialog-header"><h2 class="dialog-title">${esc(l.name)}</h2><button class="btn btn-ghost btn-icon dialog-close" aria-label="Close learner profile" data-close-learner>${icon('close')}</button></div><div class="dialog-body results-hub-card"><p class="text-body-base">${esc(l.classTitle)}</p><span class="badge badge-${statusMeta[l.status][1]}">${statusMeta[l.status][0]}</span><dl class="results-hub-profile"><div><dt class="text-body-small text-muted-foreground">Assessment progress</dt><dd class="text-body-base font-semibold">${l.pct}%</dd></div><div><dt class="text-body-small text-muted-foreground">Overall score</dt><dd class="text-body-base font-semibold">${l.score==null?'No score yet':l.score+'%'}</dd></div></dl></div><div class="dialog-footer"><a class="btn" href="CAP-T11-Classes.dc.html?class=${encodeURIComponent(l.classId)}">View class performance ${icon('arrow')}</a></div>`;
  document.body.append(dialog);dialog.querySelector('[data-close-learner]').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();document.querySelector(`[data-hub-learner="${index}"]`)?.focus();},{once:true});dialog.showModal();
 }
 document.addEventListener('input',e=>{if(e.target.matches('[data-hub-learner-search]')){query=e.target.value;renderRows();}});
 document.addEventListener('change',e=>{if(e.target.matches('[data-hub-learner-status]')){status=e.target.value;renderRows();}});
 document.addEventListener('click',e=>{const button=e.target.closest('[data-hub-learner]');if(button)openLearner(Number(button.dataset.hubLearner));});
 document.addEventListener('DOMContentLoaded',()=>{mount();const canvas=document.querySelector('x-dc');if(canvas)new MutationObserver(mount).observe(canvas,{childList:true,subtree:true});});
 window.addEventListener('storage',()=>{const root=document.querySelector('[data-results-hub]');if(root){delete root.dataset.mounted;mount();}});
})();
