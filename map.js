'use strict';
const $=s=>document.querySelector(s), canvas=$('canvas'),ctx=canvas.getContext('2d'),q=$('#q'),kind=$('#kind'),results=$('#results'),detail=$('#detail');
const base={version:'内置样本',rows:samples};
let db,warning='';
try{db=Atlas.store(localStorage,base)}catch{
 warning='本地缓存不可用 · ';db=Atlas.store({getItem:()=>null,setItem(){}},base);
}
const images=new Map(),touches=new Map();
let view={x:444.8,y:534.8,z:2},saved,selected,candidates,hits=[],groups=[],drag=false,frame=0,info='后台检查中',ready=0;
for(const [k,title] of Object.entries(Atlas.kinds))kind.add(new Option(title,k));
function draw(){
 frame=0;
 const {w,h,x,y,z}=view,scale=2**z,dx=w/2-x*scale,dy=h/2-y*scale;
 ctx.fillStyle='#dbe8e8';ctx.fillRect(0,0,w,h);
 let missing=0,loaded=0,errors=0;
 for(let i=Math.max(0,Math.floor(-dx/256));i<Math.min(4*scale,(w-dx)/256);i++)
 for(let j=Math.max(0,Math.floor(-dy/256));j<Math.min(4*scale,(h-dy)/256);j++){
  const {url}=Atlas.tile({x:i*256/scale,y:j*256/scale},z);
  if(!images.has(url)){
   const img=new Image();img.referrerPolicy='no-referrer';img.onload=img.onerror=queue;img.src=url;images.set(url,img);
  }
  const img=images.get(url);images.delete(url);images.set(url,img);
  if(img.complete&&img.naturalWidth){ctx.drawImage(img,Math.round(dx)+256*i,Math.round(dy)+256*j,256,256);loaded++}
  else if(img.complete)errors++;else missing++;
 }
 while(images.size>64)images.delete(images.keys().next().value);
 groups=Atlas.clusters(hits,view);
 for(const g of groups){
  const focus=g.points.some(p=>p.id===selected);
  ctx.beginPath();ctx.arc(g.x,g.y,g.points.length>1?16:10,0,Math.PI*2);
  ctx.fillStyle=focus?'#b33816':'#074f52';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 14px system-ui';
  ctx.fillText(g.points.length>1?g.points.length:'·',g.x,g.y+5)
 }
 if(!ready&&loaded&&!missing&&!errors)ready=Math.round(performance.now());
 $('output').textContent='Z'+z+' · 已载入 '+loaded+' 块'+(missing?' · 等待 '+missing:'')+(errors?' · 失败 '+errors:'')+(ready?' · 首次完整 '+ready+' ms':'');
}
function queue(){if(!frame)frame=requestAnimationFrame(draw)}
function button(label,fn){const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=fn;return el}
function closeDetail(){
 if(saved)view={...view,...saved};saved=selected=candidates=null;detail.hidden=true;refresh()
}
function choose(p){
 if(!saved)saved={x:view.x,y:view.y,z:view.z};
 selected=p.id;view={...view,x:p.x,y:p.y,z:Math.max(view.z,3)};
 showDetail(p);refresh()
}
function showDetail(p){
 detail.hidden=false;detail.replaceChildren(button('返回地图',closeDetail),document.createTextNode(' '+p.zh+' · '+p.id+' · '+p.x+', '+p.y+' · '+(p.image?'有图片索引，未加载':'无图片索引')))
}
function refresh(){
 hits=Atlas.search(db.active,q.value,kind.value);
 const list=candidates?hits.filter(p=>candidates.includes(p.id)):hits;
 $('#note').textContent=warning+(db.repairing?'缓存损坏，正在恢复 · ':'')+db.active.version+' · '+info+' · '+list.length+' 个结果';
 results.replaceChildren();
 if(candidates)results.append(button('重叠地点 · 返回全部结果',closeDetail));
 if(!list.length)results.append(button('没有结果，清空条件',()=>$('#form').reset()));
 for(const p of list){
  const el=button(p.zh+' · '+Atlas.regions[p.region],()=>choose(p)),sub=document.createElement('small');
  sub.textContent=p.name+' / '+p.id;el.append(document.createElement('br'),sub);if(p.id===selected)el.className='on';results.append(el);
 }
 queue()
}
function resize(){
 const d=Math.min(devicePixelRatio||1,2);view.w=canvas.clientWidth;view.h=canvas.clientHeight;
 canvas.width=view.w*d;canvas.height=view.h*d;ctx.setTransform(d,0,0,d,0,0);queue()
}
new ResizeObserver(resize).observe(canvas);
function magnify(delta,x=view.w/2,y=view.h/2){view=Atlas.zoom(view,view.z+delta,x,y);queue()}
$('#plus').onclick=()=>magnify(1);$('#minus').onclick=()=>magnify(-1);
canvas.onwheel=e=>{e.preventDefault();magnify(-Math.sign(e.deltaY),e.offsetX,e.offsetY)};
let gap=0;
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.offsetX,e.offsetY]);drag=touches.size>1;gap=0
};
canvas.onpointermove=e=>{
 const prev=touches.get(e.pointerId);if(!prev)return;
 const x=e.offsetX,y=e.offsetY,dx=x-prev[0],dy=y-prev[1];
 if(!drag&&Math.hypot(dx,dy)<4)return;
 drag=true;touches.set(e.pointerId,[x,y]);
 if(touches.size===1){view.x=Math.max(0,Math.min(1024,view.x-dx/2**view.z));view.y=Math.max(0,Math.min(1024,view.y-dy/2**view.z));queue()}
 else{
  const [a,b]=touches.values(),n=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(gap&&Math.abs(n-gap)>36){magnify(Math.sign(n-gap),(a[0]+b[0])/2,(a[1]+b[1])/2);gap=n}
  if(!gap)gap=n;
 }
};
canvas.onpointercancel=e=>touches.delete(e.pointerId);
canvas.onpointerup=e=>{
 touches.delete(e.pointerId);if(drag)return;
 const g=groups.find(t=>Math.hypot(e.offsetX-t.x,e.offsetY-t.y)<18);if(!g)return;
 if(g.points.length===1)choose(g.points[0]);else{candidates=g.points.map(p=>p.id);refresh()}
};
q.oninput=kind.onchange=closeDetail;
$('#form').onreset=e=>{
 e.preventDefault();
 q.value='';kind.value='';
 closeDetail()
};
$('#form').onsubmit=e=>{e.preventDefault();if(hits.length===1)choose(hits[0]);else results.querySelector('button')?.focus()};
document.onkeydown=e=>{if(e.key==='Escape')closeDetail()};
async function check(){
 try{
  const state=await db.check(()=>Atlas.readLive(samples)); info=state==='相同'?'无更新':'已核对';
  if(selected&&state==='更新')showDetail(db.active.resolve(selected));
  for(const [url,img] of images)if(img.complete&&!img.naturalWidth)images.delete(url);
 }catch(e){info='沿用旧版 · '+e.message+(db.saved?' · 上次成功 '+db.saved:'')}
 refresh()
}
resize();refresh();check();setInterval(check,15*60*1000);

