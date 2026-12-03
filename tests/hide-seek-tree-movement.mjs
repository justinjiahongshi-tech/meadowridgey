import assert from 'node:assert/strict';
import {HideSeekRoom} from '../hide-seek-room.js';
import {getMap,clearPosition} from '../dist/games/hide-and-seek/map.js';
class Sock{handlers={};sent=[];accept(){}send(s){this.sent.push(JSON.parse(s))}addEventListener(k,f){this.handlers[k]=f}emit(k,v){this.handlers[k]?.(v)}}
globalThis.WebSocketPair=class{constructor(){this[0]=new Sock();this[1]=new Sock()}};globalThis.Response=class{};
const request={headers:{get:()=> 'websocket'}};
for(const id of ['village','toys','study','library']){
 const room=new HideSeekRoom();room.selectMap=()=>id;room.fetch(request);clearInterval(room.timer);const player=[...room.players.values()][0];room.startSolo();room.bots.clear();const tree=getMap(id).obstacles.find(o=>o.kind==='tree');
 Object.assign(player,{x:tree.x+2.6,z:tree.z,y:0,vy:0,climbing:null,hiding:null,role:'hider',dx:0,dz:0});room.interact(player,'climb');assert.equal(player.climbing,0,`${id}: can climb`);assert.equal(player.y,3);
 player.dx=-1;for(let i=0;i<8;i++){room.last=Date.now()-100;room.tick()}assert(player.x<tree.x+1,`${id}: player moves across the tree`);assert.equal(player.y,3);assert.equal(player.climbing,0);
 for(let i=0;i<40;i++){room.last=Date.now()-100;room.tick()}assert(Math.hypot(player.x-tree.x,player.z-tree.z)<=3.00001,`${id}: stays on tree`);
 const snapshot=player.socket.sent.at(-1),me=snapshot.players.find(p=>!p.bot);assert.equal(me.x,player.x);assert.equal(me.climbing,0,'movement is visible to other players');
 room.interact(player,'climb');assert.equal(player.climbing,null);assert.equal(player.y,0);assert(clearPosition(player.x,player.z,.7,id),`${id}: climbs down into open space`);player.socket.emit('close');
}
// A seeker bot can follow a moving player across the same tree and tag them.
const room=new HideSeekRoom();room.selectMap=()=> 'village';room.fetch(request);clearInterval(room.timer);const hider=[...room.players.values()][0];room.startSolo();const seeker=room.bots.get('bot-1'),tree=getMap('village').obstacles.find(o=>o.kind==='tree');room.bots=new Map([['bot-1',seeker]]);room.remaining=300;room.seeker='bot-1';Object.assign(hider,{x:tree.x-2,z:tree.z,y:3,climbing:0,hiding:null,role:'hider',totem:false,dx:0,dz:0});Object.assign(seeker,{x:tree.x+2,z:tree.z,y:3,climbing:0,hiding:null,role:'seeker',think:0,dx:0,dz:0});for(let i=0;i<30&&room.seeker==='bot-1';i++){room.last=Date.now()-100;room.tick()}assert.notEqual(room.seeker,'bot-1','seeker follows and can tag in the tree');hider.socket.emit('close');
console.log('Tree movement, safe descent, room synchronization and seeker pursuit verified across all maps');
