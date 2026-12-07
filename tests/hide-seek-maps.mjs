import assert from 'node:assert/strict';
import {HideSeekRoom} from '../hide-seek-room.js';
import {mapIds,getMap,clearPosition,nearestHidingSpot,chooseMap} from '../dist/games/hide-and-seek/map.js';
class Sock{handlers={};sent=[];accept(){}send(s){this.sent.push(JSON.parse(s))}addEventListener(k,f){this.handlers[k]=f}emit(k,v){this.handlers[k]?.(v)}}
globalThis.WebSocketPair=class{constructor(){this[0]=new Sock();this[1]=new Sock()}};globalThis.Response=class{};
const req={headers:{get:()=> 'websocket'}};
assert.deepEqual(mapIds,['village','toys','study','library']);
for(const id of mapIds){
 const room=new HideSeekRoom();room.selectMap=()=>id;room.fetch(req);clearInterval(room.timer);const human=[...room.players.values()][0];room.startSolo();assert.equal(room.mapId,id);assert.equal(human.socket.sent.at(-1).mapId,id,'everyone receives the chosen map');
 for(const p of room.participants().values())assert(clearPosition(p.x,p.z,.7,id),`${id} spawns in open space`);
 const map=getMap(id),obstacle=map.obstacles.find(o=>o.kind!=='tree');assert(!clearPosition(obstacle.x,obstacle.z,.7,id)||obstacle.kind==='house',`${id} obstacles have matching collisions`);
 const spot=map.hidingSpots[0];Object.assign(human,{x:spot.x,z:spot.z,y:0,role:'hider',hiding:null,climbing:null});room.interact(human,'hide');assert.equal(human.hiding,spot.id,`${id} has usable hiding places`);assert.equal(nearestHidingSpot(spot.x,spot.z,id).id,spot.id);
 const extra=map.hidingSpots[2],searcher=room.bots.get('bot-1');room.bots=new Map([['bot-1',searcher]]);room.remaining=300;room.seeker='bot-1';Object.assign(human,{x:extra.x,z:extra.z,y:0,role:'hider',hiding:null,climbing:null,totem:false});Object.assign(searcher,{x:extra.x,z:extra.z+.5,y:0,role:'seeker',hiding:null,climbing:null,think:0});room.interact(human,'hide');assert.equal(human.hiding,extra.id);for(let i=0;i<2;i++){room.last=Date.now()-100;room.tick()}assert.notEqual(room.seeker,'bot-1',`${id} seeker can search a new hiding spot`);
 if(id!=='village'){
  const bot=room.bots.get('bot-1');room.bots=new Map([['bot-1',bot]]);room.remaining=300;room.seeker='bot-1';room.tagCooldown=0;
  Object.assign(bot,{x:obstacle.x-obstacle.w/2-3,z:obstacle.z,y:0,role:'seeker',climbing:null,hiding:null,think:0});
  Object.assign(human,{x:obstacle.x+obstacle.w/2+3,z:obstacle.z,y:0,role:'hider',climbing:null,hiding:null,totem:false});
  for(let i=0;i<350&&room.seeker==='bot-1';i++){room.last=Date.now()-100;room.tick();assert(clearPosition(bot.x,bot.z,.7,id),`${id} bot respects furniture`)}
  assert.notEqual(room.seeker,'bot-1',`${id} bot can navigate around furniture`);
 }
 human.socket.emit('close');
}
// Each new multiplayer round broadcasts one server-selected map to every player.
const multiplayer=new HideSeekRoom();multiplayer.fetch(req);multiplayer.fetch(req);clearInterval(multiplayer.timer);const peers=[...multiplayer.players.values()];for(const id of mapIds){multiplayer.selectMap=()=>id;multiplayer.status='lobby';multiplayer.start();for(const p of peers)assert.equal(p.socket.sent.at(-1).mapId,id,'players see the same map');for(const p of peers)assert(clearPosition(p.x,p.z,.7,id),'new round uses the new map for spawns')}for(const p of peers)p.socket.emit('close');
// Every new place is reachable and has its own identity, so two bushes are not the same hideout.
for(const id of mapIds){const map=getMap(id);assert(map.hidingSpots.length>=10,`${id} has extra hiding places`);assert.equal(new Set(map.hidingSpots.map(s=>s.id)).size,map.hidingSpots.length);for(const spot of map.hidingSpots){assert(clearPosition(spot.x,spot.z,.7,id),`${id}/${spot.id} can be entered`);for(const [dx,dz] of [[spot.r,0],[-spot.r,0],[0,spot.r],[0,-spot.r]])assert(clearPosition(spot.x+dx,spot.z+dz,.7,id),`${id}/${spot.id} has clear approaches`);assert.equal(nearestHidingSpot(spot.x,spot.z,id)?.id,spot.id)}}
const choices=Array.from({length:300},(_,i)=>chooseMap(i));assert.equal(choices.filter(id=>id==='village').length,201,'village has 67% of choices');for(const id of ['toys','study','library'])assert.equal(choices.filter(choice=>choice===id).length,33,`${id} has 11% of choices`);
const selector=new HideSeekRoom();for(let i=0;i<20;i++)assert(mapIds.includes(selector.selectMap()),'random choice is a valid map');
console.log('All random maps synchronize, have safe spawns and hiding spots, and bots navigate furniture');
// Each indoor room has a distinct layout, and every hideout can be reached through open aisles.
const indoorMaps=['toys','study','library'].map(getMap);
assert.equal(new Set(indoorMaps.map(map=>JSON.stringify(map.obstacles.map(({x,z,w,d})=>[x,z,w,d])))).size,3,'indoor floor plans differ');
assert(indoorMaps[0].obstacles.some(o=>o.kind==='teddy')&&indoorMaps[0].obstacles.some(o=>o.kind==='castle'),'toy room contains large toys');
assert(indoorMaps[1].obstacles.some(o=>o.kind==='desk')&&indoorMaps[1].obstacles.some(o=>o.kind==='sofa'),'study contains desks and sofas');
assert(indoorMaps[2].obstacles.filter(o=>o.kind==='bookshelf'&&o.d>=20).length>=10,'library has long bookcase aisles');
for(const map of indoorMaps){
 const key=(x,z)=>`${x},${z}`,queue=[[0,0]],visited=new Set([key(0,0)]);
 for(let head=0;head<queue.length;head++){
  const [x,z]=queue[head];for(const [dx,dz] of [[3,0],[-3,0],[0,3],[0,-3]]){
   const nx=x+dx,nz=z+dz,k=key(nx,nz);if(visited.has(k)||!clearPosition(nx,nz,.7,map.id)||!clearPosition(x+dx/2,z+dz/2,.7,map.id))continue;visited.add(k);queue.push([nx,nz]);
  }
 }
 for(const spot of map.hidingSpots)assert(visited.has(key(spot.x,spot.z)),`${map.id}: ${spot.id} is reachable through the room`);
}
console.log('Distinct indoor layouts and accessible hiding spots verified');
