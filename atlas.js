const Atlas=(()=>{
const kinds={building:'地标',weapon:'武器',vehicle:'车辆',safe:'保险箱',shop:'商店与设施'};
const regions={vice:'罪恶都市',keys:'群岛',gellhorn:'盖尔霍恩'};
const source='https://gta6.fbritoferreira.com/';
function index(batch,old){
 const {rows,merged={},version}=batch;
 if(!version||!Array.isArray(rows)||!rows.length||rows.length<(old?.rows.length||0)*.8)throw Error('记录数异常');
 const byID=new Map(),counts=new Map();
 for(const p of rows){
  if(typeof p.id!=='string'||!p.id||byID.has(p.id))throw Error('主键无效');
  if(!Object.hasOwn(kinds,p.kind)||!Object.hasOwn(regions,p.region)||typeof p.name!=='string'||!p.name||typeof p.zh!=='string'||!p.zh)throw Error('字段无效');
  if(![p.x,p.y].every(x=>Number.isFinite(x)&&x>=0&&x<1024))throw Error('坐标越界');
  byID.set(p.id,p);counts.set(p.kind,(counts.get(p.kind)||0)+1);
 }
 for(const [from,to] of Object.entries(merged))if(byID.has(from)||!byID.has(to))throw Error('合并映射无效');
 return {rows,byID,counts,version,resolve:id=>byID.get(id)??byID.get(merged[id])};
}
function store(cache,base){
 const raw=cache.getItem('atlasP2');
 let pair={current:base},active=index(base),busy=false,repair=false;
 if(raw!==null){
  let stored;
  try{
   stored=JSON.parse(raw);
   active=index(stored.current,base);
   pair=stored;
  }catch{
   repair=true;
   if(stored?.previous){
    try{active=index(stored.previous,base);pair={current:stored.previous}}catch{}
   }
  }
 }
 return {get active(){return active},get previous(){return pair.previous},get saved(){return pair.saved},get repairing(){return repair},
 async check(read){
  if(busy)return '检查中';
  busy=true;
  try{
   const batch=structuredClone(await read());
   const next=index(batch,active);
   const same=JSON.stringify(batch)===JSON.stringify(pair.current);
   if(same&&!repair)return '相同';
   const change={current:batch,previous:same?undefined:pair.current,saved:new Date().toISOString()};
   cache.setItem('atlasP2',JSON.stringify(change));
   pair=change;active=next;repair=false;return same?'相同':'更新';
  }finally{busy=false}
 }};
}
function search(data,q='',kind=''){
 q=q.trim().toLowerCase();
 const xy=q.match(/^(\d+(?:\.\d+)?)\s*[,， ]\s*(\d+(?:\.\d+)?)$/);
 const hits=[];
 for(const p of data.rows){
  if(kind&&kind!==p.kind)continue;
  let score=0;
  if(xy){if(p.x!==+xy[1]||p.y!==+xy[2])continue}
  else if(q){
   const names=[p.name.toLowerCase(),p.id,p.zh.toLowerCase()];
   if(!names.includes(q)){
    if(names.some(s=>s.includes(q)))score=1;
    else if((kinds[p.kind]+regions[p.region]+p.region).includes(q))score=2;
    else continue;
   }
  }
  hits.push({p,score});
 }
 return hits.sort((a,b)=>a.score-b.score).map(h=>h.p);
}
function project(p,v){
 return [v.w/2+(p.x-v.x)*2**v.z,v.h/2+(p.y-v.y)*2**v.z];
}
function zoom(v,z,x,y){
 z=Math.max(0,Math.min(5,z));const k=2**(-v.z)-2**(-z);
 return {...v,x:v.x+(x-v.w/2)*k,y:v.y+(y-v.h/2)*k,z};
}
function clusters(rows,v){
 const groups=[];
 for(const p of rows){
  const [x,y]=project(p,v);
  if(x<0||y<0||x>v.w||y>v.h)continue;
  const g=groups.find(a=>Math.hypot(x-a.x,y-a.y)<34);
  if(g)g.points.push(p);else groups.push({x,y,points:[p]});
 }
 return groups;
}
function tile(p,z){
 const x=p.x*2**z,y=p.y*2**z,col=Math.floor(x/256),row=Math.floor(y/256);
 return {col,row,u:x/256-col,v:y/256-row,url:source+'tiles/day/'+z+'/'+[z,row,col].join(',')+'.webp'};
}
async function readLive(seed){
 const get=async path=>{
  const r=await fetch(source+path,{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error('HTTP '+r.status);return r.json()
 };
 const m=await get('assets.json');
 if(m.data.locations!=='data/locations.json'||m.tiles.tileSize!==256||m.tiles.maxZoom!==5||!m.tiles.styles.includes('day')||m.tiles.url!=='tiles/{style}/{z}/{z},{y},{x}.webp')throw Error('源站约定发生变化');
 const wanted=new Map(seed.map(p=>[p.id,p])),all=await get(m.data.locations),ids=new Set(),rows=[];
 for(const p of all){
  if(!p.id||ids.has(p.id))throw Error('上游主键异常');ids.add(p.id);
  const a=wanted.get(p.id);if(!a)continue;
  if(a.kind!==p.kind||a.region!==p.region||a.name!==p.name)throw Error('样本需重新核对 '+p.id);
  if(['landmark-011','landmark-002','landmark-004'].includes(p.id)&&Math.hypot(p.x-a.x,p.y-a.y)>.5)throw Error('地标移动 '+p.id);
  rows.push({...a,x:p.x,y:p.y,image:+!!p.screenshot});
 }
 if(rows.length!==seed.length)throw Error('样本缺失');
 return {version:'源站抽样',rows};
}
return {source,kinds,regions,store,index,search,project,zoom,clusters,tile,readLive};
})();
if(typeof module!=='undefined')module.exports=Atlas;

