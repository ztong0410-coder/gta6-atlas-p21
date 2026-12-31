'use strict';
const canvas=$('canvas'), ctx=canvas.getContext('2d'), markers=$('#markers');
const cache=new Map(), pointers=new Map();
let frame=0, groups=[], signature='', drag=false, distance=0, lastWheel=-Infinity;
function queue(){if(!frame)frame=requestAnimationFrame(draw)}
// Use the same day tile grid and project points without changing coordinates.
// Cache the display colours once per tile. The source files stay on the map host.
const limit=t=>Math.max(0,Math.min(1,t));
const sea=[9,30,59], lagoon=[20,86,108], block=[37,29,62], lot=[70,53,90],
      avenue=[149,126,173], freeway=[254,140,115], park=[53,42,67], sand=[133,68,96];
function dusk(img){
 const panel=document.createElement("canvas");
 panel.width=panel.height=512;
 const brush=panel.getContext('2d',{willReadFrequently:true});
 brush.drawImage(img,0,0,512,512);
 const pixels=brush.getImageData(0,0,512,512), data=pixels.data;
 for(let n=0;n<data.length;n+=4){
  const r=data[n], g=data[n+1], b=data[n+2], aqua=limit((g-r-3)/45);
  const white=limit((g-232)/21)*limit((b-222)/27);
  const gold=limit((r-b-21)/51)*limit((252-g)/25);
  const beach=limit((g-203)/9)*limit((b-114)/12)*limit((174-b)/30);
  const ground=limit((g-195)/34);
  const warm=limit((r-b)/20),depth=limit((g-126)/60);
  for(let c=0;c<3;c++){
   const water=sea[c]+(lagoon[c]-sea[c])*depth;
   let land=block[c]+(lot[c]-block[c])*ground;
   land+=(park[c]-land)*warm;
   land+=(avenue[c]-land)*white;
   land+=(freeway[c]+(sand[c]-freeway[c])*beach-land)*gold;
   data[n+c]=land+(water-land)*aqua;
  }
 }
 brush.putImageData(pixels,0,0);
 return panel;
}
// Pace recolouring across frames when a zoom releases a full screen of tiles at once.
const pendingTiles=new Map();
let conversion=0;
function convertTile(){
 conversion=0;
 const started=performance.now();
 for(const [url,{item,img}] of pendingTiles){
  pendingTiles.delete(url);
  if(cache.get(url)!==item)continue;
  try{item.bitmap=dusk(img);item.state='ready'}catch{item.state='error'}
  queue();
  if(performance.now()-started>5)break;
 }
 if(pendingTiles.size)conversion=requestAnimationFrame(convertTile);
}
function loadTile(url){
 const item={state:'loading'};
 const img=new Image();img.crossOrigin='anonymous';
 img.onload=()=>{
  if(cache.get(url)!==item)return;
  pendingTiles.set(url,{item,img});
  if(!conversion)conversion=requestAnimationFrame(convertTile);
 };
 img.onerror=()=>{item.state='error';queue()};
 img.src=url;
 return item;
}
let tileVersion='';
function tileURL(i,j,s,z){
 const {url}=Atlas.tile({x:i*256/s,y:j*256/s},z);
 return tileVersion?url+'?v='+tileVersion:url;
}
function tiles(){
 const {w,h,x,y,z}=view,s=2**z,dx=w/2-x*s,dy=h/2-y*s;
 let errors=0,loading=0,visible=0;
 const d=canvas.width/w,dh=canvas.height/h;
 ctx.fillStyle='#151829';ctx.fillRect(0,0,w,h);
 for(let i=Math.max(0,Math.floor(-dx/256));i<Math.min(s*4,(w-dx)/256);i++)
 for(let j=Math.max(0,Math.floor(-dy/256));j<Math.min(s*4,(h-dy)/256);j++){
  const url=tileURL(i,j,s,z);
  const item=cache.get(url)||loadTile(url);
  cache.delete(url);cache.set(url,item);
  // Align both ends to physical pixels even at fractional browser display scales.
  visible++;
  const a=Math.round((dx+i*256)*d)/d,b=Math.round((dy+j*256)*dh)/dh;
  const tw=Math.round((dx+(i+1)*256)*d)/d-a,th=Math.round((dy+(j+1)*256)*dh)/dh-b;
  if(item.bitmap)ctx.drawImage(item.bitmap,a,b,tw,th);
  else{
   if(item.state==="error")errors++;else loading++;
   ctx.strokeStyle='#28263b';ctx.strokeRect(a,b,tw,th);
   if(z){
    const parent=cache.get(tileURL(i,j,s,z-1));
    if(parent?.bitmap)ctx.drawImage(parent.bitmap,(i%2)*256,(j%2)*256,256,256,a,b,tw,th);
   }
  }
 }
 // Never discard tiles that still cover a wide or high-resolution display.
 while(cache.size>Math.max(64,visible))cache.delete(cache.keys().next().value);
 const warn=$('#warning');
 warn.hidden=!errors&&!loading&&navigator.onLine;
 $('#warning button').hidden=!errors&&navigator.onLine;
 $('#warning span').textContent=!navigator.onLine?'已离线，仍可查询地点':errors?'部分地图未加载':'正在加载地图…';
}
const spacing=z=>z>=5?45:z===4?55:z===3?72:88;
function cluster(){
 const rows=selected?[selected,...hits,...described]:hits.concat(described);
 const gap=spacing(view.z),sets=[],grid=new Map(),stride=Math.ceil(view.w/gap)+3;
 for(const p of rows){
  if(p===selected&&sets.length)continue;
  const [x,y]=Atlas.project(p,view);
  if(x<0||y<0||x>view.w||y>view.h)continue;
  const cell=Math.floor(y/gap)*stride+Math.floor(x/gap);
  let group;
  for(let i=-1;i<=1&&!group;i++)for(let j=-1;j<=1&&!group;j++){
   const neighbors=grid.get(cell+i*stride+j);
   if(neighbors)group=neighbors.find(g=>(g.x-x)**2+(g.y-y)**2<gap*gap);
  }
  if(group)group.rows.push(p);
  else{
   group={x,y,rows:[p]};sets.push(group);
   if(!grid.has(cell))grid.set(cell,[]);
   grid.get(cell).push(group);
  }
 }
 return sets;
}
// Skip zoom stops at which every point would still be hidden by the first marker.
function splitLevel(rows){
 const p=rows[0];
 const gap=Math.max(...rows.map(a=>Math.hypot(a.x-p.x,a.y-p.y)));
 for(let z=view.z+1;z<=5;z++)if(gap*2**z>=spacing(z))return z;
 return 6;
}
function mark({rows},i){
 const p=rows[0],many=rows.length>1&&p!==selected;
 const text=many?rows.length+' 个地点':p.zh;
 const label=many?text+(splitLevel(rows)>5?'，列出候选':'，放大查看')+'，'+rows.slice(0,3).map(a=>a.zh).join('、'):text;
 const hues=[...new Set(rows.map(a=>types[a.kind][1]))].slice(0,5);
 const colors=hues.map((h,j)=>`${h} ${j*100/hues.length}% ${(j+1)*100/hues.length}%`).join(',');
 const style=many?`background:conic-gradient(${colors})`:palette(p.kind);
 const body=many?`<b>${rows.length}</b>`:`<i>${icon(p.kind)}</i>`;
 const landmark=rows.length<5&&rows.find(a=>a.kind==="building"&&a.zh.length<14);
 const caption=landmark&&!selected?`<small>${esc(landmark.zh)}</small>`:"";
 return `<button class="pin${many?' cluster':''}${selected===p?' focus':''}" style="${style}" data-group="${i}" aria-label="${esc(label)}">${body}${caption}<span>${esc(text)}</span></button>`;
}
function draw(){
 frame=0;
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio);
 if(!w||!h)return;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 }
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
 Object.assign(view,{w,h});tiles();
 groups=cluster();
 const key=JSON.stringify([view.z,selected?.id,groups.map(g=>g.rows.map(p=>p.id))]);
 if(key!==signature){clearPeek();signature=key;markers.innerHTML=groups.map(mark).join('')}
 groups.forEach(({x,y},i)=>{
  const el=markers.children[i];el.style.left=x+'px';el.style.top=y+'px';
  const caption=el.querySelector('small');
  if(caption){
   const radius=caption.textContent.length*7+5;
   const low=y+(el.classList.contains('cluster')?34:14);
   caption.hidden=x<radius||x>w-radius||low>h-32||groups.some((g,j)=>
    i!==j&&Math.abs(g.x-x)<radius+22&&Math.abs(g.y-low-8)<35);
  }
 });
 $('.stamp').hidden=groups.some(g=>g.x<(mobile.matches?155:255)&&g.y>h-(mobile.matches?84:130));
 $('#readout').textContent=`X  ${view.x.toFixed(1)}     Y  ${view.y.toFixed(1)}     Z  ${view.z}`;
 $('#plus').disabled=view.z>=5;$('#minus').disabled=view.z<=0;
}
function zoom(delta,x=view.w/2,y=view.h/2){
 clearTimeout(fitTimer);clearPeek();
 view=Atlas.zoom(view,view.z+delta,x,y);clampView();
}
function clampView(){
 for(const k of ['x','y'])view[k]=Math.max(0,Math.min(1024,view[k]));
 queue();
}
function focusPoint(p,z){view={...view,x:p.x,y:p.y,z};queue()}
$('#plus').onclick=()=>zoom(1);$('#minus').onclick=()=>zoom(-1);
function fitRows(rows){
 if(!rows.length)return;
 const areas=new Set(rows.map(p=>p.region));
 overview=areas.size>1;
 if(!overview)region=rows[0].region||'other';
 highlight();
 if(rows.length===1)return focusPoint(rows[0],4);
 const bounds=k=>[Math.min(...rows.map(p=>p[k])),Math.max(...rows.map(p=>p[k]))];
 const [l,r]=bounds('x'),[t,b]=bounds('y');
 const z=Math.floor(Math.log2(Math.min(Math.max(50,canvas.clientWidth-156)/(r-l||1),Math.max(55,canvas.clientHeight-200)/(b-t||1))));
 focusPoint({x:(l+r)/2,y:(t+b)/2},Math.max(0,Math.min(5,z)));
}
$('#fit').onclick=()=>{
 clearTimeout(fitTimer);restore();q.blur();
 if(mobile.matches)explorer.dataset.size='mid';
 fitRows(resultRows());
};
$('#locate').onclick=()=>{
 if(selected)return focusPoint(selected,Math.max(view.z,4));
 const rows=resultRows();
 if(!rows.length){if(!places[region])return;const [x,y,z]=preset(region);return focusPoint({x,y},z)}
 $('#fit').click();
};
$('#warning button').onclick=()=>{
 for(const [url,item] of cache)if(item.state==="error")cache.delete(url);
 queue();
};
window.addEventListener('online',()=>$('#warning button').click());
window.addEventListener('offline',queue);
markers.onclick=e=>{
 if(drag&&e.detail)return;
 const el=e.target.closest('[data-group]');if(!el)return;
 const {rows}=groups[+el.dataset.group];
 const z=splitLevel(rows);
 if(rows.length===1||rows[0]===selected)choose(rows[0]);
 else if(z>5)inspect(rows,rows[0]);
 else{
  clearTimeout(fitTimer);
  const center=k=>rows.reduce((total,a)=>total+a[k],0)/rows.length;
  focusPoint({x:center('x'),y:center('y')},z);
 }
};
const card=$('#hoverCard');
function clearPeek(){
 card.hidden=true;
 for(const el of $$('.peek,.linked'))el.classList.remove('peek','linked');
}
function previewGroup(i,only){
 clearPeek();
 const group=groups[i];
 if(!group||mobile.matches||drag||selected)return;
 const {x,y,rows}=group;
 const preview=only?[only]:rows;
 const ids=new Set(preview.map(p=>p.id));
 for(const row of $$('#list .row'))if(ids.has(row.dataset.id))row.classList.add('linked');
 markers.children[i].classList.add('peek');
 const more=preview.length>3?'另有 '+(preview.length-3)+' 处 · ':'';
 const action=only?'点击查看详情':splitLevel(rows)>5?'点击选择地点':'点击放大';
 card.innerHTML=preview.slice(0,3).map(p=>`<div style="${palette(p.kind)}">${icon(p.kind)} ${esc(p.zh)}</div>`).join('')+
  (rows.length>1?`<small>${more}${action}</small>`:'');
 card.hidden=false;
 card.style.left=Math.max(8,Math.min(view.w-card.offsetWidth-8,x-card.offsetWidth/2))+'px';
 const above=y-card.offsetHeight-(rows.length>1?32:53);
 card.style.top=Math.max(6,Math.min(view.h-card.offsetHeight-26,above<78?y+33:above))+'px';
}
for(const node of [markers,list]){
 for(const event of ['mouseover','focusin'])node.addEventListener(event,e=>{
  const el=e.target.closest('button');
  if(!el||e.relatedTarget instanceof Node&&el.contains(e.relatedTarget))return;
  const p=idMap.get(el.dataset.id);
  previewGroup(p?groups.findIndex(g=>g.rows.includes(p)):+el.dataset.group,p);
 });
 for(const event of ['mouseout','focusout'])node.addEventListener(event,e=>{
  if(!(e.relatedTarget instanceof Node)||!e.target.closest('button')?.contains(e.relatedTarget))clearPeek();
 });
}
const mapArea=$('#map');
mapArea.addEventListener('wheel',e=>{
 e.preventDefault();if(e.timeStamp-lastWheel<110)return;
 lastWheel=e.timeStamp;const b=canvas.getBoundingClientRect();
 zoom(e.deltaY<0?1:-1,e.clientX-b.left,e.clientY-b.top);
},{passive:false});
function pinch(){
 const [a,b]=pointers.values();
 return Math.hypot(a.x-b.x,a.y-b.y);
}
mapArea.onpointerdown=e=>{
 const target=e.target.closest('canvas,.pin');if(!target||e.button!==0)return;
 clearTimeout(fitTimer);clearPeek();
 target.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=pointers.size>1;
 if(pointers.size===2)distance=pinch();
};
mapArea.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return;
 const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
 if(!drag&&Math.hypot(dx,dy)<4)return;
 drag=true;clearPeek();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){
  const now=pinch();
  if(now>distance*1.45||now<distance/1.45){
   const [a,b]=pointers.values(),box=canvas.getBoundingClientRect();
   zoom(now>distance?1:-1,(a.x+b.x)/2-box.left,(a.y+b.y)/2-box.top);distance=now;
  }
 }else{
  view.x-=dx/2**view.z;view.y-=dy/2**view.z;clampView();
 }
};
mapArea.onpointercancel=mapArea.onpointerup=mapArea.onlostpointercapture=e=>{
 pointers.delete(e.pointerId);
 if(!pointers.size)setTimeout(()=>{if(!pointers.size)drag=false},0);
};
canvas.onkeydown=e=>{
 const steps={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 if(e.key==='+'||e.key==='=')zoom(1);
 if(e.key==='-')zoom(-1);
 if(steps[e.key]){
  e.preventDefault();const [dx,dy]=steps[e.key];
  view.x+=dx*70/2**view.z;view.y+=dy*70/2**view.z;clampView();
 }
};
new ResizeObserver(queue).observe(canvas);
mobile.onchange=()=>{setFilters(!mobile.matches);viewport();layout()};
change();layout();

