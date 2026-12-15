document.addEventListener('DOMContentLoaded',()=>{
 const svg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
 const grid=svg('<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />');
 const icons=[svg('<rect width="18" height="18" x="3" y="3" rx="2" /><path d="m16 9-5.5 5.5L8 12" />'),svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />'),svg('<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />'),svg('<path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />'),svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M8 18v-1" /><path d="M12 18v-6" /><path d="M16 18v-3" />')];
 // 1 Dec: top right of the nav bar reads: apps, a short separator line, notifications, then the profile.
 const bell=svg('<path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />');
 const searchIcon=svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>');
 const searchPages=[
  ['Overview','Find guidance and get started','CAP-T01-Overview.dc.html','home onboarding professional learning resources guidance'],
  ['Items','Find questions and learning standards','CAP-T12-QuestionLibrary.dc.html','question item library standards fractions'],
  ['Tests','Browse ready-to-use tests','CAP-T21-AssessmentLibrary.dc.html','test library build tests'],
  ['Assessments','Manage assessments and sessions','CAP-T03-Assessments.dc.html','assessment schedule assign learners'],
  ['Results','Review learner and class results','CAP-T13-Results.dc.html','results scores performance evidence']
 ];
 function decorateSearch(bar,apps){
  if(bar.querySelector('.shell-global-search'))return;
  const wrap=document.createElement('div');wrap.className='shell-global-search';
  wrap.innerHTML='<button class="btn btn-ghost btn-icon shell-search-trigger" type="button" aria-label="Search classroom assessment" aria-expanded="false">'+searchIcon+'</button><div class="shell-search-expanded" hidden><form class="shell-search-form"><span class="shell-search-leading">'+searchIcon+'</span><input class="input" type="search" placeholder="Search classroom assessment" aria-label="Search classroom assessment" autocomplete="off"><button class="btn btn-ghost btn-icon" type="button" aria-label="Close search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 6 12 12M18 6 6 18"/></svg></button></form><div class="shell-search-results" aria-label="Search suggestions"></div></div>';
  apps.before(wrap);
  const trigger=wrap.querySelector('.shell-search-trigger'),expanded=wrap.querySelector('.shell-search-expanded'),input=wrap.querySelector('input'),results=wrap.querySelector('.shell-search-results');
  function render(){
   const q=input.value.trim().toLowerCase();results.replaceChildren();
   const heading=document.createElement('p');heading.className='text-body-small text-muted-foreground';heading.textContent=q?'Search results':'Suggested';results.append(heading);
   const matches=searchPages.filter(p=>!q||p.join(' ').toLowerCase().includes(q));
   const list=q?matches:searchPages.slice(0,4);
   for(const [title,description,url] of list){const a=document.createElement('a');a.className='shell-search-result';a.href=url;const i=document.createElement('span');i.innerHTML=searchIcon;const copy=document.createElement('span');const strong=document.createElement('strong');strong.textContent=title;const small=document.createElement('small');small.textContent=description;copy.append(strong,small);a.append(i,copy);results.append(a);}
   if(q){const a=document.createElement('a');a.className='shell-search-result';a.href='CAP-T12-QuestionLibrary.dc.html?search='+encodeURIComponent(input.value.trim());const i=document.createElement('span');i.innerHTML=searchIcon;const copy=document.createElement('span');copy.textContent='Search items for "'+input.value.trim()+'"';a.append(i,copy);results.append(a);}
  }
  function close(focus=false){expanded.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();}
  trigger.addEventListener('click',()=>{if(!expanded.hidden){close();return;}expanded.hidden=false;trigger.setAttribute('aria-expanded','true');render();input.focus();});
  input.addEventListener('input',render);
  wrap.querySelector('[aria-label="Close search"]').addEventListener('click',()=>close(true));
  wrap.querySelector('form').addEventListener('submit',event=>{event.preventDefault();const first=results.querySelector('a');if(first)location.href=first.href;});
  wrap.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close(true);}if(event.key==='ArrowDown'&&event.target===input){event.preventDefault();results.querySelector('a')?.focus();}});
  document.addEventListener('pointerdown',event=>{if(!wrap.contains(event.target))close();});
 }
 function decorateBar(){for(const bar of document.querySelectorAll('.hubright.shell-actions')){
  const apps=bar.querySelector(':scope > .apps');if(!apps)continue;decorateSearch(bar,apps);if(bar.querySelector('.shell-bell'))continue;
  const sep=document.createElement('span');sep.className='shell-sep';sep.setAttribute('aria-hidden','true');
  const wrap=document.createElement('span');wrap.className='shell-bell-wrap';
  wrap.innerHTML='<button type="button" class="btn btn-ghost btn-icon shell-bell" aria-label="Notifications" popovertarget="shell-notifications">'+bell+'</button><div class="popover shell-notifications" id="shell-notifications" popover aria-label="Notifications"><p class="text-body-base font-semibold">Notifications</p><p class="text-body-small text-muted-foreground">You’re all caught up.</p></div>';
  apps.before(wrap,sep); // 15 Dec: from the right: profile, apps, divider, bell, search.
 }}
 function decorate(){decorateBar();for(const dlg of document.querySelectorAll('.appdlg.split')){
 dlg.classList.add('modern-hubs');const hd=dlg.querySelector('.appdlghd');if(hd&&!hd.querySelector('.modern-hubs-brand')){const brand=document.createElement('div');brand.className='modern-hubs-brand';brand.innerHTML='<span>'+grid+'</span><b>Explore your Cognia workspaces</b>';hd.prepend(brand);const home=hd.querySelector('.apphome');if(home){home.classList.add('modern-go-home');home.innerHTML='Go to Home <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg>';}}
 const nav=dlg.querySelector('.apphubs');if(nav){const heading=nav.querySelector('.apphubsh');if(heading)heading.classList.add('modern-visually-hidden');nav.querySelectorAll('.apphub').forEach((b,i)=>{if(b.querySelector('.modern-hub-icon'))return;const span=document.createElement('span');span.className='modern-hub-icon';span.innerHTML=icons[i%icons.length];b.prepend(span);});}
 
 dlg.querySelectorAll('.apppane').forEach(pane=>{const assessments=pane.getAttribute('aria-label')==='Assessments';if(assessments)pane.classList.add('modern-assessment-pane');pane.querySelectorAll('.appt').forEach(tile=>{if(tile.querySelector('.modern-product-copy'))return;const label=[...tile.children].find(el=>el.tagName==='SPAN'&&!el.classList.contains('appic')&&!el.classList.contains('tag'));if(!label)return;const name=label.textContent.trim(),disabled=tile.getAttribute('aria-disabled')==='true'||tile.classList.contains('appdis')||tile.classList.contains('applocked'),featured=false;label.classList.add('modern-product-title');if(featured)tile.classList.add('modern-featured');const copy=document.createElement('span');copy.className='modern-product-copy';copy.textContent=/Classroom/i.test(name)?'Create, assign and review. All in one place.':/Screeners/i.test(name)?'Identify additional support needs.':/Alt Assessments/i.test(name)?'Additional assessment pathways.':/Interim/i.test(name)?'Review interim assessment performance.':'Explore this Cognia workspace.';tile.append(copy);const status=document.createElement('span');status.className='modern-product-status'+(!disabled?' available':'');status.textContent=tile.classList.contains('applocked')?'Access required':disabled?(/Screeners|Alt Assessments/i.test(name)?'Coming soon':'Unavailable'):'Available';tile.append(status);if(featured){const art=document.createElement('span');art.className='modern-folder-art';art.setAttribute('aria-hidden','true');art.innerHTML='<i></i><i></i><i></i>';tile.append(art);}});});
 // Quick actions come from the page markup: + Classroom assessment for educators, Assign interim assessment for admins
 }}
 let scheduled=false;const observer=new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;observer.disconnect();decorate();observer.observe(document.body,{childList:true,subtree:true});});});decorate();observer.observe(document.body,{childList:true,subtree:true});
});
