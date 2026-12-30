// Open GTA 6 Map · https://github.com/fbritoferreira/gta6 · CC BY 4.0
// 2026-12-30 data/locations.json   保留英文名、坐标和图片索引状态，增补测试用中文名
const sampleRows=[
["landmark-011","Vice City International Airport",444.8,534.8,1,"罪恶都市国际机场"],
["landmark-033","El Gabeto Center",476.6,513.2,0,"埃尔加贝托中心"],
["weapon-spawn-026","Sniper Rifle",400.3,639.8,0,"狙击步枪"],
["weapon-spawn-037","Cockroach Xtreme 556 Assault Rifle",482.375,541.15625,1,"蟑螂 556 突击步枪"],
["standout-vehicle-062","Imponte Bloodbath Phoenix",467.5,553.9,1,"血浴凤凰"],
["standout-vehicle-054","Dundreary Cherry Bomb Chino",468.7,507,1,"樱桃炸弹奇诺"],
["safe-031","Safe - Slator Towing Inc",467.3,553.8,1,"拖车公司保险箱"],
["safe-029","Office Safe - Saber Shipping Facility",467.3,506.4,0,"货运站办公室保险箱"],
["ev-charger-051","Electric Vehicle Charger",445.7,533.4,0,"电动车充电桩"],
["atm-137","ATM",443.1,535.7,1,"取款机"],
["landmark-002","Brian's Boat Works & Marina",432.1,695.2,1,"布赖恩船厂与码头"],
["city-town-006","Key Lento",437,700.4375,1,"伦托岛"],
["weapon-spawn-001","Sniper Rifle",372.8,728.6,1,"狙击步枪"],
["weapon-spawn-005","Sniper SM69 - Early game",429.5,700.7,1,"早期狙击枪 SM69"],
["standout-vehicle-093","Squalo \"Street Art\"",429.7,697,1,"街头艺术快艇"],
["standout-vehicle-092","Karin Futo '85 (collector condition)",433.1,700.8,1,"卡林福多 85"],
["safe-040","Safe - Exotic Animal Front",435.1,699.1,1,"异宠店保险箱"],
["safe-046","Safe - Canoes and Kayaks",439.3,691.2,1,"皮划艇店保险箱"],
["ev-charger-085","Electric Vehicle Charger",431.7,692.1,1,"电动车充电桩"],
["footwear-001","Flip Flop House",436.4,696.1,1,"人字拖店"],
["landmark-004","Gellhorn International Raceway",301,440.2,1,"盖尔霍恩国际赛车场"],
["landmark-039","Gellhorn Roadhouse Sign",315.5,389.4,1,"盖尔霍恩路边餐馆招牌"],
["weapon-spawn-029","Grenade Launcher",313.8,426.9,1,"榴弹发射器"],
["weapon-spawn-023","Molotov Cocktails",301.3,389.3,1,"燃烧瓶"],
["vehicle-request-009","Annis '95 Hellion (Moses' request)",308.8,422.9,1,"安尼斯地狱使者 95"],
["vehicle-spawn-005","R33 Skyline-style Sports Car",309.4,422,0,"R33 风格跑车"],
["safe-015","Office Safe - Kingpin Bowling",313,411.2,1,"保龄球馆办公室保险箱"],
["safe-014","Locked Safe - Backroom Weed Front",313.9,409.5,1,"后屋上锁保险箱"],
["ev-charger-009","Electric Vehicle Charger",304.4,429.2,0,"电动车充电桩"],
["vehicle-mod-shop-004","Whisler Motorsport",311.3,430.6,1,"惠斯勒改装店"]
];
const samples=sampleRows.map(([id,name,x,y,image,zh],i)=>({id,name,x,y,image,zh,
  region:['vice','keys','gellhorn'][Math.floor(i/10)],
  kind:['building','weapon','vehicle','safe','shop'][Math.floor(i%10/2)]}));
if(typeof module!=='undefined')module.exports=samples;
