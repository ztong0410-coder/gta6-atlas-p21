const Atlas=(()=>{
const source='https://gta6.fbritoferreira.com/';
function project(p,v){
 return [v.w/2+(p.x-v.x)*2**v.z,v.h/2+(p.y-v.y)*2**v.z];
}
function zoom(v,z,x,y){
 z=Math.max(0,Math.min(5,z));const k=2**(-v.z)-2**(-z);
 return {...v,x:v.x+(x-v.w/2)*k,y:v.y+(y-v.h/2)*k,z};
}
function tile(p,z){
 const x=p.x*2**z,y=p.y*2**z,col=Math.floor(x/256),row=Math.floor(y/256);
 return {col,row,u:x/256-col,v:y/256-row,url:source+'tiles/day/'+z+'/'+[z,row,col].join(',')+'.webp'};
}
return {source,project,zoom,tile};
})();
if(typeof module!=='undefined')module.exports=Atlas;

