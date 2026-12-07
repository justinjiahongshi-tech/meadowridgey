export const MAP_LIMIT=75;
export const obstacles=[];
for(const x of [-54,-27,0,27,54])for(const z of [-54,-27,0,27,54]){
 if(x===0&&z===0)continue;
 obstacles.push({x,z,w:9,d:9,kind:'house',color:['#f3b1a9','#d3b7ef','#a4d9cf','#f7cf88'][((x+54)/27+(z+54)/27)%4]});
 const tx=x+11,tz=z+11;if(Math.abs(tx)<70&&Math.abs(tz)<70)obstacles.push({x:tx,z:tz,w:3,d:3,kind:'tree'});
}
// The pond and shrubs share their positions with the server, so hiding is fair in multiplayer.
export const hidingSpots=[{id:'pond',kind:'pond',x:9,z:0,r:3.5},{id:'bush',kind:'bush',x:-9,z:0,r:2.5},
 ...[[-48,-24],[48,-24],[-48,24],[48,24],[-24,-48],[24,-48],[-24,48],[24,48]].map(([x,z],i)=>({id:`bush-${i+1}`,kind:'bush',x,z,r:2.5}))];
export const nearestHidingSpot=(x,z,mapId='village')=>getMap(mapId).hidingSpots.find(s=>Math.hypot(x-s.x,z-s.z)<s.r)||null;
export function clearPosition(x,z,padding=.7,mapId='village',ignoredObstacle=null){
 if(Math.abs(x)>MAP_LIMIT-.8||Math.abs(z)>MAP_LIMIT-.8)return false;
 const hit=(cx,cz,w,d)=>Math.abs(x-cx)<w/2+padding&&Math.abs(z-cz)<d/2+padding;
 for(const o of getMap(mapId).obstacles){if(o===ignoredObstacle)continue;if(o.kind!=='house'){if(hit(o.x,o.z,o.w,o.d))return false;continue}
  // Four thin walls with a wide opening in the front wall.
  if(hit(o.x-4.5,o.z,.35,9)||hit(o.x+4.5,o.z,.35,9)||hit(o.x,o.z-4.5,9,.35)||hit(o.x-3.15,o.z+4.5,2.7,.35)||hit(o.x+3.15,o.z+4.5,2.7,.35))return false;
 }
 return true;
}

// The server and client share these layouts so walls and hiding places match.
// Different furniture layouts are shared with the server's collision and bot logic.
function indoor(kind){
 const items=[];
 if(kind==='toys'){
  const positions=[[-52,-52],[0,-50],[52,-52],[-52,0],[52,0],[-52,52],[0,50],[52,52],[-20,-20],[20,-20],[-20,20],[20,20],[0,-25],[0,25]];
  positions.forEach(([x,z],i)=>items.push({x,z,w:i%3===0?8:6,d:i%3===0?7:6,kind:i%3===0?'teddy':i%3===1?'toy':'castle',variant:i%3}));
 }else if(kind==='study'){
  for(const x of [-52,-20,20,52])for(const z of [-50,-20,20,50]){const variant=([-52,-20,20,52].indexOf(x)+[-50,-20,20,50].indexOf(z))%3;items.push({x,z,w:7,d:5,kind:variant===0?'sofa':variant===1?'bookshelf':'desk',variant})}
 }else{
  // Long parallel shelves form aisles; gaps between shelf sections are passages.
  for(const x of [-56,-28,28,56])for(const z of [-50,-18,18,50])items.push({x,z,w:3,d:20,kind:'bookshelf',variant:0});
 }
 items.push({x:65,z:65,w:3,d:3,kind:'tree'});return items;
}
function indoorSpots(){return [{id:'gift',kind:'gift',x:9,z:0,r:3.5},{id:'fort',kind:'fort',x:-9,z:0,r:2.5},
 ...[[-36,-36],[36,-36],[-36,36],[36,36],[-36,-12],[36,-12],[-12,36],[12,36]].map(([x,z],i)=>({id:`${i%2?'fort':'gift'}-${i+1}`,kind:i%2?'fort':'gift',x,z,r:2.5}))]}
export const MAPS={
 village:{id:'village',name:'Christmas Village',obstacles,hidingSpots},
 toys:{id:'toys',name:'Toy Room',obstacles:indoor('toys'),hidingSpots:indoorSpots()},
 study:{id:'study',name:'Study',obstacles:indoor('study'),hidingSpots:indoorSpots()},
 library:{id:'library',name:'Library',obstacles:indoor('library'),hidingSpots:indoorSpots()}
};
export const mapIds=Object.keys(MAPS);
// 201 of 300 choices select the original village; the other maps get 33 each.
export function chooseMap(value){const choice=value%300;return choice<201?'village':choice<234?'toys':choice<267?'study':'library'}
export const getMap=id=>MAPS[id]||MAPS.village;
