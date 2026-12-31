'use strict';
const Catalog=(()=>{
const cn=typeof module!=='undefined'?require('./zh-cn.js'):Chinese;
const notes={
 'landmark-011':['罪恶都市的机场，原型为迈阿密国际机场。','机场','VCIA'],
 'landmark-033':['位于罪恶都市小古巴区的一栋建筑。','小古巴中心'],
 'weapon-spawn-026':['','狙击枪','狙'],
 'weapon-spawn-037':['这把独特武器在车库后方。','蟑螂','556'],
 'standout-vehicle-062':['“Ripped & Shredded”系列。1977 款 Imponte Phoenix，位于索尔顿的非法拆车厂，带定制涂装和机械增压器。','凤凰'],
 'standout-vehicle-054':['“Ripped & Shredded”系列。1965 款 Dundreary Chino，采用现代肌肉车改装，停在小古巴区的船厂。','奇诺'],
 'safe-029':['社区成员提供了密码，尚未独立核实。','8046'],
 'landmark-002':['布赖恩和妻子洛丽在群岛经营的船厂。','布莱恩码头'],
 'city-town-006':['群岛上的小镇，可能取材自基拉戈。杰森的高脚屋在这里。','基伦托'],
 'weapon-spawn-001':['登上塔顶可以找到这把狙击步枪。','狙击枪','狙'],
 'standout-vehicle-093':['“Fine Art”系列。涂鸦风格的定制快艇，停在伦托岛一处住宅外。','快艇'],
 'standout-vehicle-092':['收藏级车况的丰田 AE 86。','AE86'],
 'safe-046':['保险箱藏在皮划艇租赁店内。资料提及的 1,000 美元是金额。'],
 'footwear-001':['出售凉鞋、运动鞋和配饰的平价鞋店。','鞋店'],
 'landmark-004':['盖尔霍恩港附近的赛道，可能参考了赛百灵国际赛车场。','赛道'],
 'landmark-039':['盖尔霍恩港的路边餐馆招牌。'],
 'weapon-spawn-029':['在商店后面的小巷里拾取。','榴弹炮'],
 'weapon-spawn-023':['','汽油弹'],
 'vehicle-request-009':['第 2 章解锁，与摩西的委托相关。','地狱使者'],
 'vehicle-spawn-005':['藏在车库和灌木丛旁。','R33'],
 'safe-015':['在东北角的小办公室内。','0300'],
 'vehicle-mod-shop-004':['提供定制零件和赛道风格外观改装，专长为赛车改装。','改车行']
};
const kinds={
 weapon:'武器',vehicle:'车辆',safe:'保险箱',store:'抢劫商店',mod:'改装店',shop:'商店与设施',building:'建筑与地标',
 flamingo:'火烈鸟',card:'收藏卡',scoop:'SCOOP 容器',waink:'WAiNK 扫描',magazine:'杂志与漫画',meditation:'冥想点',
 underwater:'水下发现',playlist:'独特歌单',hoop:'篮球架',bret:'布雷特靶场',stunt:'特技跳跃',race:'竞速',
 drone:'无人机竞速',range:'射击场',arcade:'街机与休闲游戏',gang:'帮派行动',bank:'银行与金库',smash:'砸抢',
 fence:'销赃与喷漆店',kittylab:'Kitty Litter 实验室',loot:'黄色物资箱',doubloon:'金币',watch:'名表',
 clothing:'服装拾取',easteregg:'彩蛋与秘密',other:'其他',package:'隐藏包裹',meteorite:'陨石',treasure:'宝藏',
 bottle:'漂流瓶',bookswap:'图书交换',mural:'1010 壁画',streetart:'Ahol 街头艺术',bridge:'穿桥飞行',knife:'侧飞挑战',
 basejump:'跳伞',fishing:'钓鱼点',hunting:'狩猎',event:'随机事件',towatm:'可拖走的取款机',payday:'短期贷款',
 safehouse:'安全屋',food:'餐饮与夜店',hotel:'酒店',transport:'交通',civic:'警局、医院与政府',leisure:'运动休闲',nature:'自然景观'
};
const regions={vice:'罪恶城',keys:'雷奥奈达礁岛群',gellhorn:'盖尔霍恩港',hamlet:'哈姆雷特',ambrosia:'安柏西亚',kalaga:'卡拉加山',
 grassrivers:'大草泽',watson:'沃森',mariana:'马里亚纳',capri:'卡普里',redhill:'红山',lummox:'拉莫克斯',kelly:'凯利',leonard:'伦纳德'};
const regionAliases={vice:'罪恶都市 Vice City',keys:'群岛 Leonida Keys',gellhorn:'Port Gellhorn',ambrosia:'安布罗西亚 Ambrosia',grassrivers:'草河 Grassrivers',kalaga:'Mount Kalaga'};
const terms={'Baseball Bat':'棒球棍','Hammer':'锤子','Wrench':'扳手','Shovel':'铲子','Sticky Bombs':'黏弹','Sniper Rifle':'狙击步枪',
 'Molotov Cocktails':'燃烧瓶','Rocket Launcher':'火箭发射器','Golf Club':'高尔夫球杆','Crowbar':'撬棍','Machete':'砍刀',
 'Frag Grenades':'破片手榴弹','Flare Gun':'信号枪','Sledgehammer':'大锤','Pipe Wrench':'管钳','Jerry Can':'油桶',
 ATM:'取款机','Clothes shop':'服装店','Shoe shop':'鞋店','Tattoo parlour':'纹身店','Hair salon':'理发店','Gas station':'加油站',
 'Vehicle rental':'租车行','Car wash':'洗车店','EV charger':'电动车充电桩','Police station':'警察局','Fire station':'消防局',
 'Parking Garage':'停车楼',Garage:'车库',Cinema:'电影院',Hospital:'医院',Marina:'码头',Airport:'机场','Bus stop':'公交站',
 'Convenience store':'便利店','Liquor store':'酒铺','Unique Weapon':'独特武器','Weapon pickup':'武器拾取','Ammu-Nation':'武器店',
 'Vehicle request':'车辆委托','Vehicle spawn':'车辆刷新点','Standout vehicle':'特色车辆','Safe':'保险箱','Landmark':'地标'};
Object.assign(terms,{
 'Yellow Loot Box':'黄色物资箱','Meteorite Fragment':'陨石碎片','SCOOP Container':'SCOOP 容器','Towable ATM':'可拖走的取款机',
 'Electric Vehicle Charger':'电动车充电桩','Gold Doubloon':'金币','Street Food Vendor':'街头小吃摊','Cocaine Flamingo':'可卡因火烈鸟',
 'Scuba Gear':'潜水装备',Bar:'酒吧',Mailbox:'邮箱',Cafe:'咖啡馆','SCOOP Crate':'SCOOP 箱子',Meteorite:'陨石',
 'Albino American Alligator':'白化美洲短吻鳄','Cigarette Trick':'香烟戏法','Skunk Ape Effigy':'臭鼬猿雕像',
 'Homeless Woman Car Theft':'流浪女子偷车','Blue Axanthic Iguana':'蓝色缺黄素鬣蜥','Knife Flight':'侧飞挑战',
 'Hidden Package':'隐藏包裹','Sniper Rifle':'狙击步枪','Assault Rifle':'突击步枪','Shotgun':'霰弹枪','Pistol':'手枪',
 'Stunt Jump':'特技跳跃','Parachute':'降落伞','Street Food':'街头小吃','Parking Garage':'停车楼','Helipad':'直升机停机坪',
 'Gas Can':'汽油桶','Pool Cue':'台球杆','Brass Knuckles':'指虎','Bus Stop':'公交站','Hotel':'酒店','Safehouse':'安全屋',
 'Assassin Pistol':'刺客手枪','Legendary Shotgun':'传奇霰弹枪','Car Thief':'偷车贼','Changing Bag':'换装包'
});
const hints={'roof':'屋顶','rooftop':'屋顶','phone box':'电话亭','garage':'车库','dock':'码头','billboard':'广告牌','radio tower':'无线电塔','gas station roof':'加油站屋顶','swimwear':'泳装','behind the counter':'柜台后方','bank office':'银行办公室','crate':'箱内','back room':'后屋','office':'办公室'};
function translated(name){
 if(Object.hasOwn(terms,name))return terms[name];
 const match=name.match(/^(.+?) \(([^()]+)\)$/);
 if(match&&Object.hasOwn(terms,match[1]))return terms[match[1]]+'（'+(Object.hasOwn(hints,match[2].toLowerCase())?hints[match[2].toLowerCase()]:match[2])+'）';
 return name.replace(/ (Sniper Rifle|Assault Rifle|Shotgun|Pistol)$/,(_,type)=>' '+terms[type]);
}
const quick=['weapon','vehicle','safe','store','mod'];
const norm=s=>(s||'').toLowerCase().trim().replace(/\s+/g,' ');
const valid=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,125}$/.test(id)&&!Object.hasOwn(Object.prototype,id);
function contract(t){
 if(t?.tileSize!==256||t.minZoom!==0||t.maxZoom!==5||!t.styles.includes('day')||
 t.crs!=='Leaflet CRS.Simple, 1024 units square at zoom 0, latitude = -y'||t.url!=='tiles/{style}/{z}/{z},{y},{x}.webp')throw Error('图块坐标约定变化');
}
function index(raw,base,old,extra=()=>({})){
 contract(raw.tiles);
 const {locations,places,categories,removed,distinct}=raw;
 for(const key of ['locations','places'])if(!Array.isArray(raw[key])||raw[key].length<.8*Math.max(old?.raw[key].length||0,base.raw[key].length))throw Error(key+' 数量异常');
 const defs=new Map(),byId=new Map(),merged=new Map(),counts=new Map(),sourceIDs=new Set();
 for(const c of categories.kinds){
  if(!valid(c.key)||c.key==='mod'||defs.has(c.key)||!categories.groups.includes(c.group)||typeof c.name!=='string'||!c.name)throw Error('分类定义异常');
  defs.set(c.key,c);
 }
 const labels=Object.fromEntries([...defs].map(([k,c])=>[k,kinds[k]||c.name]));
 labels.mod=kinds.mod;
 const rows=[],skipped=[];
 function prepare(p){
  if(!valid(p.id)||sourceIDs.has(p.id))throw Error('主键异常 '+String(p.id).slice(0,40));
  sourceIDs.add(p.id);
  if(!defs.has(p.kind)||typeof p.name!=='string'||!p.name.trim())throw Error('名称或分类异常 '+p.id);
  if(![p.x,p.y].every(v=>Number.isFinite(v)&&v>=0&&v<1024))throw Error('坐标异常 '+p.id);
  for(const k of ['area','region','type','description','service','screenshot'])if(p[k]!=null&&typeof p[k]!=='string')throw Error('字段异常 '+p.id);
  if(p.region&&!valid(p.region))throw Error('地区异常 '+p.id);
  const screenshot=/^screenshots\/[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg)$/i.test(p.screenshot)?p.screenshot:'';
  if(!screenshot&&p.screenshot)skipped.push(p.id);
  const trial=base.trialLabels[p.id],same=trial&&trial[1]===p.name&&trial[2]===p.kind;
  const [legacy,...aliases]=same&&trial[3]===p.description&&notes[p.id]||[''];
  const kind=p.kind==='shop'&&p.type==='Mod shop'?'mod':p.kind;
  // A changed name or category invalidates both fields. A changed description
  // invalidates just the translation of that text, even on an unchanged ID.
  const revision=cn.revisions[p.id];
  const pair=revision&&revision[0]===p.kind&&revision[1]===p.name&&revision[3]===p.description?revision:cn.byId[p.id];
  const matches=pair&&pair[0]===p.kind&&pair[1]===p.name;
  const previous=same?trial[0]:translated(p.name);
  const zh=matches?pair[2]:previous;
  const note=matches&&pair[3]===(p.description||'')?pair[4]:legacy;
  if(previous!==zh&&previous!==p.name)aliases.push(previous);
  if(zh.includes('罪恶城'))aliases.push(zh.replaceAll('罪恶城','罪恶都市'));
  const facts=extra(p);
  const row={...p,description:p.description||'',kind,sourceKind:p.kind,screenshot,zh,note,aliases:aliases.slice(),region:p.region||'',facts};
  return row;
 }
 for(const p of locations){const a=prepare(p);byId.set(a.id,a);rows.push(a)}
 for(const [id,x,y] of [['landmark-011',444.8,534.8],['landmark-002',432.1,695.2],['landmark-004',301,440.2]]){
  const p=byId.get(id);
  if(!p||p.kind!=='building'||Math.hypot(p.x-x,p.y-y)>.5)throw Error('基准地标变化 '+id);
 }
 const separate=new Set();
 for(const {ids} of distinct){
  if(!Array.isArray(ids)||ids.length<2||ids.length>100||!ids.every(valid))throw Error('独立点清单异常');
  ids.forEach((a,i)=>ids.slice(i+1).forEach(b=>separate.add([a,b].sort().join(':'))));
 }
 for(const place of places){
  const a=prepare(place),link=base.links[a.id],target=byId.get(place.same_as||link?.[0]);
  const reviewed=link&&target&&a.name===link[1]&&target.name===link[2]&&a.sourceKind===link[3]&&target.sourceKind===link[4]&&Math.hypot(a.x-target.x,a.y-target.y)<1;
  if(place.same_as&&(!valid(place.same_as)||!target))throw Error('合并引用无效 '+place.id);
  if((place.same_as||reviewed)&&!separate.has([a.id,target.id].sort().join(':'))){
   merged.set(a.id,target.id);target.aliases.push(a.name,a.id,a.zh);
   target.area=a.area||target.area;target.service ||= a.service;
  }else{byId.set(a.id,a);rows.push(a)}
 }
 const linkCount=merged.size;
 const retired=new Map();
 for(const item of removed){
  if(!valid(item.id)||sourceIDs.has(item.id)||retired.has(item.id)||typeof item.reason!=='string')throw Error('移除记录异常');
  retired.set(item.id,item.reason.match(/^Duplicate of ([\w-]+)/i)?.[1]);
 }
 for(const [id,dest] of retired){
  let target=dest;
  const seen=new Set([id]);
  while(retired.has(target)&&!seen.has(target)){seen.add(target);target=retired.get(target)}
  target=merged.get(target)||target;
  if(byId.has(target)){merged.set(id,target);byId.get(target).aliases.push(id)}
 }
 for(const p of rows){
  counts.set(p.kind,(counts.get(p.kind)||0)+1);
  p.areaZh=cn.areas[p.area]||p.area||'';
  p.typeZh=cn.types[p.type]||terms[p.type]||p.type||'';
  p.serviceZh=cn.types[p.service]||p.service||'';
  p.location=regions[p.region]||p.areaZh||p.region||'地区未标注';
  p.names=[p.zh,p.name,p.id,...p.aliases.filter(a=>!/^\d{4,6}$/.test(a))].map(norm);
  p.tags=norm([labels[p.kind],defs.get(p.kind)?.name,p.kind,p.type,p.typeZh,terms[p.type],p.location,p.area,p.areaZh,p.region,regionAliases[p.region],p.service,p.serviceZh].join(' '));
  p.body=norm(p.note+' '+p.description);
 }
 return {raw,rows,byId,merged,labels,defs,counts,linkCount,skipped,resolve:id=>byId.get(merged.get(id)||id)};
}
function query(db,word,enabled,region,allow=()=>true,hidden=()=>false){
 const term=norm(word),xy=term.match(/^(\d+(?:\.\d+)?)\s*[,， ]\s*(\d+(?:\.\d+)?)$/);
 const buckets=Array.from({length:10},()=>[]);
 let blocked=0;
 for(const p of db.rows){
  let score=0;
  if(xy){if(p.x!==+xy[1]||p.y!==+xy[2])continue}
  else if(term&&!p.names.includes(term)){
   if(p.names.some(n=>n.startsWith(term)))score=1;
   else if(p.names.some(n=>n.includes(term)))score=2;
   else if(p.tags.includes(term))score=3;
   else if(!hidden(p)&&p.facts.safe?.codes.includes(term))score=0;
   else if(!hidden(p)&&p.body.includes(term))score=4;
   else continue;
  }
  if(!enabled.has(p.kind)||!allow(p)){blocked++;continue}
  buckets[score*2+Number(p.region!==region)].push(p);
 }
 return {hits:[].concat(...buckets.slice(0,8)),described:buckets[8].concat(buckets[9]),blocked};
}
return {index,query,norm,contract,quick,regions,terms};
})();
if(typeof module!=='undefined')module.exports=Catalog;
