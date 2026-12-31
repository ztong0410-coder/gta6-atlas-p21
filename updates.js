'use strict';
// Only the published data manifest is trusted for resource names. No remote JavaScript.
const Updates=(()=>{
const sources={categories:'categories',locations:'locations',places:'places',removed:'removed',distinct:'not-duplicates'};
async function read(){
 async function get(file){
  try{
   const res=await fetch(Atlas.source+file,{cache:'no-cache',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
   if(!res.ok)throw Error('HTTP '+res.status);
   return await res.json();
  }catch(e){throw Error(file+' 加载失败 · '+e.message)}
 }
 const manifest=await get('assets.json');
 Catalog.contract(manifest.tiles);
 if(manifest.source!=='https://github.com/fbritoferreira/gta6')throw Error('来源不符');
 const files=await Promise.all(Object.entries(sources).map(async([key,name])=>{
  const path=manifest.data[name];
  if(path!=='data/'+name+'.json')throw Error(name+' 路径变化');
  return [key,await get(path)];
 }));
 return {tiles:manifest.tiles,...Object.fromEntries(files)};
}
async function digest(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
function delta(before,after){
 let added=0,changed=0,deleted=0;
 for(const [id,p] of after.byId){
  const old=before.byId.get(id);
  if(!old)added++;
  else if(JSON.stringify(p)!==JSON.stringify(old))changed++;
 }
 for(const id of before.byId.keys())if(!after.byId.has(id))deleted++;
 return {added,changed,deleted};
}
function connect(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('atlas-map-v4',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('versions');
  req.onerror=()=>reject(Error('缓存不可用'));
  req.onblocked=()=>reject(Error('缓存被占用'));
  req.onsuccess=()=>resolve(req.result);
 });
}
function transact(conn,mode,operation){
 return new Promise((resolve,reject)=>{
  const tx=conn.transaction('versions',mode);
  tx.onabort=()=>reject(Error('缓存读写失败'));
  const result=operation(tx.objectStore('versions'));
  tx.oncomplete=()=>resolve(result?.result);
 });
}
async function start({load=read,build,install,show,open=connect}){
 let conn,busy=false,dirty=false;
 const local=JSON.stringify(seed.raw),base=await digest(local);
 let current={data:local,version:base},active=db;
 const state={base,version:base,note:'正在检查更新',last:null,checked:null};
 async function stored(value){
  if(!value?.data||await digest(value.data)!==value.version)throw Error('缓存摘要不符');
  return value.version===base?db:build(JSON.parse(value.data),db);
 }
 try{
  conn=await open();
  for(const slot of ['current','previous']){
   try{
    const item=await transact(conn,'readonly',s=>s.get(slot));
    if(!item)continue;
    const candidate=await stored(item);
    if(candidate!==active)install(candidate,item.version,base);
    current=item;active=candidate;
    state.version=item.version;state.last=item.time;state.diff=item.diff;
    if(slot==='previous')dirty=true;
    break;
   }catch{dirty=true;state.note='缓存异常，已回退到可用版本'}
  }
 }catch{state.note='缓存不可用，保留本地数据'}
 if(dirty)state.fallback=state.note;
 show(state);
 async function check(){
  if(busy)return;
  busy=true;state.checking=true;state.checked=new Date().toISOString();show(state);
  try{
   const raw=await load(),data=JSON.stringify(raw),version=await digest(data);
   const same=version===current.version;
   const next=same?active:build(raw,active);
   const diff=same?{added:0,changed:0,deleted:0}:delta(active,next);
   const time=new Date().toISOString();
   if(!same||dirty||!current.time){
    const item={data,version,time,diff};
    if(!conn)conn=await open();
    await transact(conn,'readwrite',s=>{
     if(!same||!current.time)s.put(current,'previous');
     s.put(item,'current');
    });
    if(!same)install(next,version,base);
    active=next;current=item;dirty=false;
   }
   Object.assign(state,{version,last:time,diff,failed:false,note:same?'已是最新数据':'数据已更新'});
  }catch(e){
   state.failed=true;state.fallback=e.message;
   state.note='沿用可用版本 · '+e.message;
  }finally{state.checking=false;busy=false;show(state)}
 }
 await check();
 return check;
}
return {start,read,delta,digest};
})();
function swapData(next,version,base){
 const selectedId=selected?.id;
 const allEnabled=enabled.size===Object.keys(kinds).length;
 db=next;points=next.rows;idMap=next.byId;kinds=next.labels;loadStyles();
 if(!automatic)enabled=new Set(allEnabled?Object.keys(kinds):[...enabled].filter(k=>Object.hasOwn(kinds,k)));
 if(viewer.open)viewer.close();
 if(picker.open)picker.close();
 stack=stack.map(s=>({...s,p:next.resolve(s.p.id)})).filter(s=>s.p);
 selected=next.resolve(selectedId)||null;
 if(selectedId&&!selected){
  selected={id:selectedId};restore();
  $('#sync').dataset.removed=selectedId;
 }
 if(candidates){
  candidates=[...new Set(candidates.map(p=>next.resolve(p.id)).filter(Boolean))];
  if(!candidates.length){candidates=null;beforeGroup=null}
 }
 search();showList(false);
 if(selected)showInfo(selected);
 signature='';tileVersion=base===version?'':version.slice(0,16);
 cache.clear();layout();
}
let lastState;
function syncStatus(state){
 lastState=state;
 const el=$('#sync'),removed=el.dataset.removed;
 el.textContent=removed?'选中地点已移除':state.failed?'更新失败 · 沿用旧版':state.checking?'检查数据中':'数据 · '+db.rows.length.toLocaleString('en-US');
 el.classList.toggle('failed',!!removed||!!state.failed);
 $('#syncNote').textContent=(removed?removed+' 已移除。':'')+(state.checking?'正在检查更新':state.note);
 const time=v=>v?new Date(v).toLocaleString('zh-CN'):'尚无记录';
 const diff=state.checking?null:state.diff;
 const values={'来源':'Open GTA 6 Map','当前版本':state.version.slice(0,16)+(state.version===state.base?' · '+seed.date+' 快照':''),
 '点位':db.rows.length+' 个 · '+db.defs.size+' 类','上次检查':time(state.checked),'上次成功':time(state.last),
 '本次变更':diff&&!state.failed?'新增 '+diff.added+' · 修改 '+diff.changed+' · 移除 '+diff.deleted:'—',
 '当前合并':db.linkCount+' 条','无效配图索引':db.skipped.length+' 条'};
 if(state.fallback)values['最近回退原因']=state.fallback;
 $('#sourceInfo').innerHTML=Object.entries(values).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('');
 $('#check').disabled=!!state.checking;
}
$('#sync').onclick=()=>$('#updates').showModal();
$('#updates button').onclick=()=>$('#updates').close();
$('#updates').onclose=()=>{delete $('#sync').dataset.removed;if(lastState)syncStatus(lastState)};
$('#check').disabled=true;
Updates.start({build:(raw,old)=>Catalog.index(raw,seed,old,Facts.parse),install:swapData,show:syncStatus}).then(check=>{
 $('#check').onclick=check;
 window.addEventListener('online',check);
 window.addEventListener('pageshow',e=>{if(e.persisted)check()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
}).catch(e=>syncStatus({version:'本地',failed:true,note:'使用内置快照 · '+e.message}));
