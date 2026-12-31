'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 search:'M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 panel:'M3 4h18v16H3z M9 4v16',filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',aim:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v4m0 14v4M1 12h4m14 0h4M12 10v4m-2-2h4',
 close:'M5 5l14 14M19 5 5 19',next:'M9 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',swap:'M3 8h17l-4-4M21 16H4l4 4',
 weapon:'M2 5h20v5H10l-2.5 9H2l3-9H2zM10 10l-1 4h5l2-4M5 5V3m14 2V3M6 7.5h2',
 vehicle:'M3 12l2-6q.5-1 2-1h10q1.5 0 2 1l2 6v6H3zM4 11h16M6 14h2m8 0h2M5 18v2m14-2v2M2 9h2m16 0h2',
 safe:'M3 4h18v16H3zM5 20v2m14-2v2M14 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M10 8v2m7 0v4',
 shop:'M4 12v9h16v-9M2 9l2-5h16l2 5q0 4-5 2-3 2-5 0-2 2-5 0-5 2-5-2zM9 21v-6h6v6',
 building:'M2 21h20M4 21V8h5V4h6v4h5v13M12 4V1M8 12v1m4-1v1m4-1v1M8 16v1m4-1v5m4-5v1'
};
function icon(k){k=paths[k]?k:glyphs[k]||"spot";return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
paths.store='M3 10h18L19 4H5ZM5 10v10h14V10M9 20v-6h6v6';
paths.mod='M15 3a5 5 0 0 0-5 7L3 17a3 3 0 0 0 4 4l7-7a6 6 0 0 0 7-7l-4 4-4-4 4-4z';
paths.spot='M12 2l9 10-9 10-9-10ZM9 12h6';
paths.star='M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z';
paths.flag='M4 22V4c6-5 9 5 16 0v11c-7 5-10-5-16 0';
const glyphs={};
for(const el of $$('[data-icon]')){el.innerHTML=icon(el.dataset.icon);el.title=el.getAttribute('aria-label')||''}
const types={weapon:['武器','#ff6289','#3e2036'],vehicle:['车辆','#5bdaff','#142f46'],safe:['保险箱','#ffc263','#392d27'],store:['可抢商店','#51e4be','#123737'],mod:['改装店','#bf96ff','#2b2245']};
const {norm,regions,quick}=Catalog;
let db=Catalog.index(seed.raw,seed,null,Facts.parse),points=db.rows,idMap=db.byId,kinds=db.labels;
function loadStyles(){
 for(const k of Object.keys(kinds)){
  if(quick.includes(k))continue;
  const def=db.defs.get(k),color=/^#[a-f0-9]{6}$/i.test(def.colour)?def.colour:'#e7aefb';
  types[k]=[kinds[k],color,'#2b2341'];
  glyphs[k]=({Collectibles:'star',Activities:'flag',Crime:'store',Places:'building'})[def.group]||'spot';
 }
}
loadStyles();
const palette=k=>`--hue:${types[k][1]};--tint:${types[k][2]}`;
const labels={vice:'Vice City',keys:'Leonida Keys',gellhorn:'Port Gellhorn'};
const places={vice:[467,530,3],keys:[433,696,5],gellhorn:[309,416,3]};
const preset=k=>!mobile.matches?places[k]:({vice:[463,521,2],keys:[434,694,4],gellhorn:[309,409,2]})[k];
const mobile=matchMedia('(max-width: 960px)');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const q=$('input'), list=$('#list'), detail=$('#detail'), explorer=$('#explorer');
q.enterKeyHint='search';
let view={x:467,y:530,z:3}, region='vice', selected=null, saved=null, stack=[], candidates=null;
let enabled=new Set(quick),single=false,hits=[],described=[],folded=false,hiddenDetail=false;
let overview=false,beforeSearch=null,fitTimer,returnFocus,blocked=0;
let chapter='',spoiler='',automatic=true;
const visibleChapter=p=>!chapter||String(p.facts.chapter||'?')===chapter;
const protectedPoint=p=>!!spoiler&&(!p.facts.chapter||p.facts.chapter>Number(spoiler));
function search(){
 if(automatic)enabled=new Set(q.value.trim()?Object.keys(kinds):quick);
 ({hits,described,blocked}=Catalog.query(db,q.value,enabled,region,visibleChapter,protectedPoint));
}
function marked(text){
 const needle=norm(q.value),at=text.toLowerCase().indexOf(needle);
 if(!needle||at<0)return esc(text);
 return esc(text.slice(0,at))+'<mark>'+esc(text.slice(at,at+needle.length))+'</mark>'+esc(text.slice(at+needle.length));
}
function row(p,preview=false){
 const img=preview&&!protectedPoint(p)&&p.screenshot?`<img class="thumb" data-src="${esc(Atlas.source+p.screenshot)}" alt="" decoding="async">`:'';
 const title=preview?marked:esc;
 return `<button class="row" data-id="${p.id}" style="${palette(p.kind)}"><i class="badge">${img}<i>${icon(p.kind)}</i></i><span class="copy"><strong>${title(p.zh)}</strong><span>${p.name===p.zh?esc(p.typeZh||p.id):title(p.name)}</span><small><em>${esc(kinds[p.kind])}</em>${esc(p.location==='地区未标注'?p.x+', '+p.y:p.location)}</small></span>${icon('next')}</button>`;
}
const thumbs=new IntersectionObserver(entries=>{
 for(const {target:img,isIntersecting} of entries){
  if(!isIntersecting||!img.isConnected)continue;
  thumbs.unobserve(img);
  img.onload=()=>img.parentElement?.classList.add('loaded');
  img.onerror=()=>img.remove();
  img.src=img.dataset.src;
 }
},{root:list,rootMargin:'48px 0px'});
const pageSize=50;
let page=0;
function showList(resetPage=true){
 if(resetPage)page=0;
 thumbs.disconnect();
 const limited=candidates||hits, count=limited.length+(candidates?0:described.length);
 $('#total').innerHTML=(candidates?'重叠地点':q.value?'搜索结果':'地点列表')+`<b>${count}</b>`;
 $('#reset').innerHTML=icon(candidates?'back':'reset')+(candidates?'全部结果':'重置');
 const pages=Math.ceil(count/pageSize);
 page=Math.min(page,Math.max(0,pages-1));
 const first=page*pageSize,end=first+pageSize;
 const body=candidates?[]:described.slice(Math.max(0,first-hits.length),Math.max(0,end-hits.length));
 list.innerHTML=limited.slice(first,end).map(p=>row(p,true)).join('')+
  (body.length?`<details><summary>说明中提到 · ${described.length}</summary>${body.map(p=>row(p,true)).join('')}</details>`:'')+
  (pages>1?`<div class="pages"><button id="older" ${page?'':'disabled'}>上一页</button>${page+1} / ${pages}<button id="newer" ${page+1<pages?'':'disabled'}>下一页</button></div>`:'');
 if(pages>1)for(const [sel,step] of [['#older',-1],['#newer',1]])$(sel).onclick=()=>{page+=step;showList(false);list.querySelector('button')?.focus({preventScroll:true})};
 $('#fit').hidden=!count||!!candidates||(!q.value&&automatic&&!chapter);
 $('#fit').innerHTML=icon('aim')+'定位结果';
 if(!count){
  const message=!enabled.size?'已隐藏全部分类':blocked?'有 '+blocked+' 处匹配被筛选隐藏':'没有找到匹配的地点';
  const action=blocked||!enabled.size?(chapter?'清除筛选':'显示全部分类'):'清空搜索';
  list.innerHTML='<div class="empty">'+icon('search')+'<strong>'+message+'</strong><button id="recover">'+action+'</button></div>';
  $('#recover').onclick=()=>{
   q.blur();
   if(blocked||!enabled.size)$('#all').click();
   else{q.value='';change()}
  };
 }
 for(const img of $$('#list .thumb'))thumbs.observe(img);
 $('#filter').dataset.count=enabled.size;
 $('#filter').classList.toggle('limited',!automatic||!!spoiler||!!chapter);
 const pills=[chapter==='?'?'章节未知':chapter?'第 '+chapter+' 章解锁':'',spoiler?'防剧透 · 第 '+spoiler+' 章':'',!automatic&&enabled.size!==Object.keys(kinds).length?(enabled.size===1?kinds[[...enabled][0]]:'已选 '+enabled.size+' 类'):''].filter(Boolean);
 $('#activeFilter').hidden=!pills.length;$('#activeFilter').textContent=pills.join('  ·  ')+'  ›';
 list.scrollTop=0;
 for(const el of $$('#types button'))el.setAttribute('aria-pressed',enabled.has(el.dataset.type));
 $('#mode').innerHTML=icon('swap')+(single?'单选':'多选');
 $('#mode').title=single?'切换到多选':'切换到单选';
 highlight();
}
function highlight(){
 const scope=overview&&!selected&&!candidates?'all':region;
 explorer.dataset.region=scope;
 $('#city').textContent=labels[scope]||'Leonida';
 for(const el of $$('#list .row'))el.classList.toggle('current',el.dataset.id===selected?.id);
 for(const el of $$('#regions button'))el.setAttribute('aria-pressed',el.dataset.region===scope);
}
function layout(){
 explorer.hidden=mobile.matches?!!selected:folded;
 detail.hidden=!selected||(!mobile.matches&&hiddenDetail);
 $('#unfold').hidden=mobile.matches||!folded;
 $('#resume').hidden=mobile.matches||!selected||!hiddenDetail;
 highlight(); queue();
}
function factsHTML(p){
 const f=p.facts,s=f.safe,v=f.vehicle;
 const pair=(k,t)=>'<div><dt>'+k+'</dt><dd>'+esc(t||'未知')+'</dd></div>';
 let html='';
 if(s){
  const value=s.codes.length?s.codes.join(' / '):s.clue?'查看线索':s.status;
  html+='<div class="fact"><span>'+(s.codes.length>1?'密码候选':'密码')+'</span><b>'+esc(value)+'</b></div>';
  if(s.mixed&&s.free&&!p.note?.includes('无须密码'))html+='<p>同一地点还有一个保险箱无须密码。</p>';
  if(s.clue)html+='<p>原文提及密码要求或线索，请核对现场信息。</p>';
 }
 html+='<dl class="attributes">'+pair('解锁章节',f.chapter?'第 '+f.chapter+' 章':'');
 if(v)html+=pair('追踪器',v.tracker)+pair('登记条件',v.register)+pair('性能数值','');
 if(p.kind==='weapon')html+=pair('武器类型',f.weapon)+pair('伤害 / 射程','');
 if(p.typeZh&&p.typeZh!==kinds[p.kind]&&p.typeZh!==p.zh&&!f.weapon)html+=pair('类型',p.typeZh);
 if(p.serviceZh&&p.serviceZh!==p.typeZh)html+=pair('服务',p.serviceZh);
 if(p.edition==='ultimate')html+=pair('版本要求','终极版');
 return html+'</dl>';
}
function showInfo(p,revealed=false){
 const note=p.note,mask=protectedPoint(p)&&!revealed;
 const nearest=same=>points.filter(a=>a!==p&&(a.kind===p.kind)===same)
   .map(a=>[a,(a.x-p.x)**2+(a.y-p.y)**2]).sort((a,b)=>a[1]-b[1]).slice(0,3);
 const group=(name,same)=>`<h3>${name}</h3>`+nearest(same).map(([a])=>row(a)).join('');
 const rows=resultRows(),index=rows.indexOf(p);
 $('#position').textContent=index<0?'附近':(index+1)+' / '+rows.length;
 $('#prev').disabled=index<=0;$('#next').disabled=index<0||index>=rows.length-1;
 $('#back').innerHTML=icon('back')+(stack.length?'上一地点':candidates?'返回候选':'返回地图');
 $('#info').innerHTML=`<div class="article" style="${palette(p.kind)}">
 <div class="meta" style="${palette(p.kind)}">${icon(p.kind)} ${esc(kinds[p.kind])} · ${esc(p.location)}</div>
 <h2>${esc(p.zh)}</h2><div class="en">${esc(p.name===p.zh?p.typeZh||p.areaZh||'':p.name)}</div>
 <div class="coords"><span>${p.x}, ${p.y}</span><span>${p.id}</span></div>
 
 ${p.areaZh&&p.areaZh!==p.location?'<p>'+esc(p.areaZh)+'</p>':''}
 ${mask?'<div class="conceal"><p>'+(p.facts.chapter?'后续章节':'章节未知')+'，已隐藏资料与配图。</p><button id="reveal">仅查看此处</button></div>':
   factsHTML(p)+(note?'<p>'+esc(note)+'</p>':'')+
   (p.description?(note?'<details><summary>英文原文</summary>'+esc(p.description)+'</details>':'<p lang="en">'+esc(p.description)+'</p>'):'')+
   (p.screenshot?'<div id="photo"></div>':'')}
 </div>${group('附近同类',true)}${group('附近其他地点',false)}`;
 if(mask)$('#reveal').onclick=()=>showInfo(p,true);
 if(!mask&&p.screenshot){
  const slot=$('#photo'), img=new Image();
  img.alt=p.zh+' · 位置参考';img.className='photo';
  img.onload=()=>{
   if(!slot.isConnected)return;
   const button=document.createElement('button');
   button.setAttribute('aria-label','查看大图');
   button.innerHTML=icon('expand');button.prepend(img);
   button.onclick=()=>{
    $('#photoTitle').textContent=p.zh;
    $('#viewer img').src=img.src;
    $('#viewer img').alt=img.alt;
    viewer.showModal();
   };
   slot.replaceChildren(button);
  };
  img.onerror=()=>{
   if(!slot.isConnected)return;
   slot.classList.add('failed');
   slot.innerHTML='<button>配图加载失败，重试</button>';
   slot.firstChild.onclick=()=>{slot.classList.remove('failed');slot.replaceChildren();img.src=Atlas.source+p.screenshot};
  };
  img.src=Atlas.source+p.screenshot;
 }
 $('#info').scrollTop=0;
}
const viewer=$('#viewer');
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
function resultRows(){return candidates||[...hits,...described]}
for(const [sel,step] of [['#prev',-1],['#next',1]])$(sel).onclick=()=>{
 const rows=resultRows(),p=rows[rows.indexOf(selected)+step];if(p)choose(p);
};
function choose(p,pop=false){
 clearTimeout(fitTimer);
 if(!saved){
  returnFocus=document.activeElement;
  saved={overview,view:{...view},region,folded,drawer:explorer.dataset.size,scroll:list.scrollTop,page};
 }
 if(!pop&&selected&&selected!==p)stack.push({p:selected,view:{...view},size:detail.dataset.size,scroll:$('#info').scrollTop});
 selected=p;region=p.region||'other';hiddenDetail=false;
 view={...view,x:p.x,y:p.y,z:Math.max(4,view.z)};
 q.blur();detail.dataset.size='mid';
 showInfo(p);layout();
 const at=resultRows().indexOf(p);
 if(at>=0&&Math.floor(at/pageSize)!==page){page=Math.floor(at/pageSize);showList(false)}
 const active=$('#list .current');
 if(active&&!explorer.hidden){
  const group=active.closest('details');
  if(group)group.open=true;
  const r=active.getBoundingClientRect(),box=list.getBoundingClientRect();
  if(r.bottom>box.bottom||r.top<box.top)list.scrollTop+=r.top-box.top-(box.height-r.height)/2;
 }
 $('#back').focus({preventScroll:true});
}
function restore(){
 if(!saved)return;
 overview=saved.overview;view=saved.view;region=saved.region;folded=saved.folded;explorer.dataset.size=saved.drawer||'mid';
 const scroll=saved.scroll;if(page!==saved.page){page=saved.page;showList(false)}
 saved=null;selected=null;stack=[];layout();list.scrollTop=scroll;
 if(returnFocus?.isConnected&&!mobile.matches&&document.activeElement!==q&&returnFocus!==q)returnFocus.focus({preventScroll:true});
}
function back(){
 if(!stack.length){restore();return}
 const prev=stack.pop();choose(prev.p,true);view=prev.view;detail.dataset.size=prev.size||'mid';$('#info').scrollTop=prev.scroll;queue();
}
let beforeGroup;
function change(reset=false,manual=false){
 clearTimeout(fitTimer);
 if(reset)q.blur();
 restore();candidates=null;beforeGroup=null;
 if(reset){q.value='';automatic=true;chapter='';single=false}
 if(manual)beforeSearch=null;
 if(!q.value.trim()&&beforeSearch){
  ({view,region,overview}=beforeSearch);beforeSearch=null;
 }
 if(!manual&&q.value.trim()&&!beforeSearch)beforeSearch={view:{...view},region,overview};
 search();showList();queue();
 if(!manual&&q.value.trim()&&resultRows().length){
  fitTimer=setTimeout(()=>{if(!selected&&!candidates)fitRows(resultRows())},220);
 }
}
function inspect(rows,focus){
 clearTimeout(fitTimer);
 restore();
 if(!candidates)beforeGroup={view:{...view},region,overview,scroll:list.scrollTop,page,drawer:explorer.dataset.size,folded,filters:!$('#filters').hidden};
 candidates=rows;folded=false;region=rows[0].region;overview=false;explorer.dataset.size='mid';q.blur();
 if(mobile.matches)setFilters(false);
 focusPoint(focus,5);showList();layout();
}
function leaveGroup(){
 restore();
 if(!beforeGroup)return;
 ({view,region,overview,folded}=beforeGroup);
 candidates=null;
 setFilters(beforeGroup.filters);explorer.dataset.size=beforeGroup.drawer||'mid';
 page=beforeGroup.page;showList(false);layout();list.scrollTop=beforeGroup.scroll;beforeGroup=null;
}
$('#types').innerHTML=quick.map(k=>`<button data-type="${k}" style="${palette(k)}" title="${kinds[k]}">${icon(k)}${types[k][0]}</button>`).join('');
$('#regions').innerHTML=Object.keys(places).map(k=>`<button data-region="${k}" title="${labels[k]}">${regions[k]}</button>`).join('');
$('#regions').onclick=e=>{
 const key=e.target.closest('button')?.dataset.region;if(!key)return;
 restore();region=key;overview=false;const [x,y,z]=preset(key);view={...view,x,y,z};change(false,true);
};
function setFilters(open){
 $('#filters').hidden=!open;$('#filter').setAttribute('aria-expanded',open);
 if(open&&mobile.matches){q.blur();explorer.dataset.size='mid'}
}
$('#filter').onclick=()=>setFilters($('#filters').hidden);
$('#all').onclick=()=>{automatic=false;chapter='';enabled=new Set(Object.keys(kinds));single=false;change()};
$('#none').onclick=()=>{automatic=false;enabled.clear();change()};
$('#mode').onclick=()=>{
 automatic=false;single=!single;
 if(single)enabled=new Set([selected?.kind||hits[0]?.kind||[...enabled][0]||'weapon']);
 change();
};
$('#types').onclick=e=>{
 const k=e.target.closest('button')?.dataset.type;if(!k)return;
 automatic=false;if(single)enabled=new Set([k]);else if(enabled.has(k))enabled.delete(k);else enabled.add(k);
 change();
};
$('#reset').onclick=()=>candidates?leaveGroup():change(true);
document.onclick=e=>{
 const btn=e.target.closest('[data-id]');
 if(btn)choose(idMap.get(btn.dataset.id));
};
$('#fold').onclick=()=>{folded=true;layout()};
$('#unfold').onclick=()=>{folded=false;layout()};
$('#hide').onclick=()=>{hiddenDetail=true;layout()};
$('#resume').onclick=()=>{hiddenDetail=false;layout()};
$('#back').onclick=back;$('#close').onclick=restore;
q.addEventListener('compositionstart',()=>clearTimeout(fitTimer));
q.oninput=e=>{if(!e.isComposing)change()};
q.oncompositionend=()=>change();
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
 if(selected&&e.target!==q&&e.target!==canvas&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();$(e.key==='ArrowLeft'?'#prev':'#next').click();return;
 }
 if(e.key==='Escape'){
  e.preventDefault();
  if(selected)back();else if(candidates)leaveGroup();else if(q.value){q.value='';change()}else q.blur();
 }else if(e.key==='/'&&e.target!==q){
  e.preventDefault();restore();folded=false;layout();q.focus();q.select();
 }else if(e.target===q&&e.key==='Enter'){
  e.preventDefault();const p=(candidates||hits)[0]||described[0];if(p)choose(p);
 }else if((e.target===q||list.contains(e.target))&&['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();const rows=$$('#list .row').filter(el=>el.offsetHeight>0);
  const idx=rows.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
  (rows[idx]||q).focus();
 }
});

// Keep the drawer inside the visible portion of the browser when a keyboard opens.
const main=$('main');
function viewport(){
 const v=window.visualViewport;
 const typing=mobile.matches&&document.activeElement===q;
 main.classList.toggle('typing',typing);
 if(mobile.matches&&v&&v.scale===1){
  main.style.setProperty('--visible',v.height+'px');
  main.style.setProperty('--offset',v.offsetTop+'px');
 }else{
  main.style.removeProperty('--visible');main.style.removeProperty('--offset');
 }
}
q.onfocus=()=>{
 if(mobile.matches){setFilters(false);explorer.dataset.size='high'}
 viewport();
};
q.onblur=viewport;
// Preserve the pressed row while the on-screen keyboard retracts.
explorer.addEventListener('mousedown',e=>{
 if(mobile.matches&&document.activeElement===q&&e.target.closest('button'))e.preventDefault();
});
window.visualViewport?.addEventListener('resize',viewport);
window.visualViewport?.addEventListener('scroll',viewport);
window.addEventListener('resize',viewport);
for(const handle of $$('.handle')){
 const sheet=handle.parentElement,heights=['low','mid','high'];
 let start,swiped=false;
 handle.onpointerdown=e=>{
  swiped=false;start=e.clientY;handle.setPointerCapture(e.pointerId);
 };
 handle.onpointerup=e=>{
  const dy=e.clientY-start;
  if(Math.abs(dy)<20)return;
  const idx=heights.indexOf(sheet.dataset.size||'mid');
  swiped=true;q.blur();sheet.dataset.size=heights[Math.min(2,Math.max(0,idx-Math.sign(dy)))];
 };
 handle.onclick=e=>{
  if(swiped&&e.detail)return;
  q.blur();sheet.dataset.size=sheet.dataset.size==='high'?'low':sheet.dataset.size==='low'?'mid':'high';
 };
}
if(mobile.matches){const [x,y,z]=preset(region);view={x,y,z}}
viewport();setFilters(!mobile.matches);
const picker=$('#picker');
let draft,draftSingle;
function draftStatus(){
 for(const el of $$('#options button'))el.setAttribute('aria-pressed',draft.has(el.dataset.k));
 $('#pickMode').textContent=draftSingle?'单选':'多选';
 $('#caution').hidden=!$('#spoiler').value;
 const ch=$('#chapter').value;
 const n=points.reduce((sum,p)=>sum+Number(draft.has(p.kind)&&(!ch||String(p.facts.chapter||'?')===ch)),0);
 $('#apply').textContent=q.value.trim()?'应用筛选 · 保留搜索词':'应用筛选 · '+n+' 个地点';
}
function openPicker(){
 q.blur();draft=new Set(enabled);draftSingle=single;
 const chapters=[...new Set(points.map(p=>p.facts.chapter).filter(Boolean))].sort((a,b)=>a-b);
 $('#chapter').innerHTML='<option value="">不限</option>'+chapters.map(n=>'<option value="'+n+'">第 '+n+' 章</option>').join('')+'<option value="?">章节未知</option>';
 $('#spoiler').innerHTML='<option value="">关闭</option>'+Array.from({length:Math.max(1,...chapters)},(_,i)=>'<option value="'+(i+1)+'">至第 '+(i+1)+' 章</option>').join('');
 $('#chapter').value=chapter;$('#spoiler').value=spoiler;
 const groupNames={Collectibles:'收集品',Activities:'活动',Crime:'犯罪',Places:'场所',Other:'其他'};
 const groups=new Map([['常用',quick]]);
 for(const [k,c] of db.defs){
  if(quick.includes(k))continue;
  const title=groupNames[c.group]||c.group;
  if(!groups.has(title))groups.set(title,[]);
  groups.get(title).push(k);
 }
 $('#options').innerHTML=[...groups].map(([group,items])=>'<h3>'+esc(group)+'</h3><div>'+items.map(k=>
  `<button style="${palette(k)}" data-k="${k}">${icon(k)}<span>${esc(kinds[k])}</span><small>${db.counts.get(k)||0}</small></button>`).join('')+'</div>').join('');
 draftStatus();picker.showModal();$('#options').scrollTop=0;
}
$('#more').onclick=$('#activeFilter').onclick=openPicker;
$('#options').onclick=e=>{
 const k=e.target.closest('button')?.dataset.k;if(!k)return;
 if(draftSingle)draft=new Set([k]);else if(draft.has(k))draft.delete(k);else draft.add(k);
 draftStatus();
};
$('#chapter').onchange=$('#spoiler').onchange=draftStatus;
$('#pickMode').onclick=()=>{draftSingle=!draftSingle;if(draftSingle)draft=new Set([[...draft][0]||quick[0]]);draftStatus()};
$('#usual').onclick=()=>{draftSingle=false;draft=new Set(quick);draftStatus()};
$('#pickAll').onclick=()=>{draftSingle=false;draft=new Set(Object.keys(kinds));draftStatus()};
$('#pickNone').onclick=()=>{draft.clear();draftStatus()};
$('#cancel').onclick=()=>picker.close();
$('#apply').onclick=()=>{
 automatic=false;single=draftSingle;enabled=draft;
 chapter=$('#chapter').value;spoiler=$('#spoiler').value;
 picker.close();change();if(mobile.matches)setFilters(false);
};
