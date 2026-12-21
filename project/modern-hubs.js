document.addEventListener('DOMContentLoaded',()=>{
 const svg=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
 const grid=svg('<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />');
 const icons=[svg('<rect width="18" height="18" x="3" y="3" rx="2" /><path d="m16 9-5.5 5.5L8 12" />'),svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />'),svg('<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />'),svg('<path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />'),svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M8 18v-1" /><path d="M12 18v-6" /><path d="M16 18v-3" />')];
 // 1 Dec: top right of the nav bar reads: apps, a short separator line, notifications, then the profile.
 const bell=svg('<path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />');
 const searchIcon=svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>');
 // 18 Dec: "Search items, assessments or learners" (person, 21 Dec; was "Search Cognia"), the approved destination names, and the shared Popover + Command pattern.
 // Open, Escape, outside click and filtering come from cognia-components.js; this adds the list and arrow keys.
 const searchPages=[
  ['Overview','Find guidance and get started','CAP-T01-Overview.dc.html'],
  ['Item Library','Find items and learning standards','CAP-T12-QuestionLibrary.dc.html'],
  ['Assessment Builder','Find and build assessments','CAP-T21-AssessmentLibrary.dc.html'],
  ['Assign & Schedule','Manage assignments and sessions','CAP-T03-Assessments.dc.html'],
  ['Results','Review learner performance and responses','CAP-T13-Results.dc.html']
 ];
 const goIcon=svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');
 let searchCount=0;
 function decorateSearch(bar,apps){
  if(bar.querySelector('.shell-global-search'))return;
  const id='shell-search-'+(++searchCount),esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const item=(n,[title,description,url])=>'<a class="command-item shell-search-item" role="option" id="'+id+'-'+n+'" href="'+url+'" aria-selected="false">'+searchIcon+'<span class="shell-search-copy"><span class="font-semibold">'+esc(title)+'</span><span class="text-muted-foreground">'+esc(description)+'</span></span></a>';
  const wrap=document.createElement('div');wrap.className='popover-wrap popover-end shell-global-search';
  wrap.innerHTML='<button class="btn btn-ghost btn-icon shell-search-trigger" type="button" aria-label="Search items, assessments or learners" aria-haspopup="dialog" aria-expanded="false" aria-controls="'+id+'">'+searchIcon+'</button>'
   +'<div class="popover shell-search-pop" id="'+id+'" role="dialog" aria-label="Search items, assessments or learners" hidden><div class="command">'
   +'<div class="command-search">'+searchIcon+'<input class="command-input" type="search" placeholder="Search items, assessments or learners" aria-label="Search items, assessments or learners" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="'+id+'-list" aria-autocomplete="list"></div>'
   +'<div class="command-list" id="'+id+'-list" role="listbox" aria-label="Go to"><div class="command-group" role="group" aria-labelledby="'+id+'-h"><div class="command-group-heading" id="'+id+'-h">Go to</div>'
   +searchPages.map((p,n)=>item(n,p)).join('')+'</div></div></div></div>';
  apps.before(wrap);
  const input=wrap.querySelector('.command-input'),list=wrap.querySelector('.command-list'),group=wrap.querySelector('.command-group');
  const visible=()=>[...list.querySelectorAll('.command-item:not([hidden])')];
  function select(el){
   list.querySelectorAll('.command-item[aria-selected="true"]').forEach(x=>x.setAttribute('aria-selected','false'));
   if(el){el.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',el.id);el.scrollIntoView({block:'nearest'});}else input.removeAttribute('aria-activedescendant');
  }
  // The search-items row follows the query; runs before the shared filter, which then keeps it visible.
  input.addEventListener('input',()=>{
   const q=input.value.trim();list.querySelector('.shell-search-all')?.remove();
   if(q){const a=document.createElement('a');a.className='command-item shell-search-item shell-search-all';a.setAttribute('role','option');a.id=id+'-all';a.href='CAP-T12-QuestionLibrary.dc.html?search='+encodeURIComponent(q);a.innerHTML=goIcon+'<span class="shell-search-copy"><span>Search items for \u201c'+esc(q)+'\u201d</span></span>';group.append(a);}
   requestAnimationFrame(()=>select(visible()[0]));
  });
  input.addEventListener('keydown',e=>{
   const items=visible(),i=items.findIndex(x=>x.getAttribute('aria-selected')==='true');
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(items.length)select(items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]);}
   else if(e.key==='Home'||e.key==='End'){if(!items.length)return;e.preventDefault();select(items[e.key==='Home'?0:items.length-1]);}
   else if(e.key==='Enter'){const go=items[i]||items[0];if(go){e.preventDefault();location.href=go.href;}}
  });
  list.addEventListener('pointermove',e=>{const el=e.target.closest('.command-item');if(el&&el.getAttribute('aria-selected')!=='true')select(el);});
  // On narrow screens the trigger can sit mid-row, so nudge the popover back inside the viewport.
  const keepOnScreen=pop=>{pop.style.translate='';const r=pop.getBoundingClientRect(),gap=8,dx=r.left<gap?gap-r.left:r.right>innerWidth-gap?innerWidth-gap-r.right:0;if(dx)pop.style.translate=dx+'px 0';};
  wrap.querySelector('.shell-search-trigger').addEventListener('click',()=>requestAnimationFrame(()=>{const pop=wrap.querySelector('.popover');if(!pop.hidden){keepOnScreen(pop);input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}}));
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
