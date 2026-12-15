import assert from 'node:assert/strict';
import {ParkourRoom} from '../parkour-room.js';
import {createGame,step} from '../dist/games/block-parkour/engine.js';
import worker from '../worker.js';
class Sock{handlers={};sent=[];accept(){}send(msg){this.sent.push(JSON.parse(msg))}addEventListener(type,fn){this.handlers[type]=fn}emit(type,event={}){this.handlers[type]?.(event)}}
globalThis.WebSocketPair=class{constructor(){this[0]=new Sock();this[1]=new Sock()}};
const OriginalResponse=globalThis.Response;globalThis.Response=class{constructor(body,options={}){this.body=body;Object.assign(this,options)}};
try{
 const room=new ParkourRoom(),request={headers:{get:()=> 'websocket'}};
 room.fetch(request);room.fetch(request);clearInterval(room.timer);const [a,b]=[...room.players.values()];assert.equal(room.players.size,2);assert.notEqual(a.slot,b.slot);assert.equal(a.socket.sent[0].type,'joined');
 a.socket.emit('message',{data:JSON.stringify({type:'state',x:2,y:1,z:-20,yaw:1,active:true,finished:false})});room.snapshot();let snap=b.socket.sent.at(-1);assert.equal(snap.players.length,2);assert.equal(snap.players.find(p=>p.slot===a.slot).z,-20);assert(snap.elapsed>=0);
 a.socket.emit('message',{data:JSON.stringify({type:'state',x:2,y:1,z:-20,yaw:1,level:2,active:true})});room.snapshot();snap=b.socket.sent.at(-1);assert.equal(snap.players.find(p=>p.slot===a.slot).level,2,'room tells friends which level each player is on');
 a.socket.emit('message',{data:JSON.stringify({type:'state',x:2,y:1,z:-20,yaw:1,level:99,active:true})});assert.equal(a.level,1,'invalid levels are normalized');
 a.socket.emit('message',{data:JSON.stringify({type:'state',x:2,y:1,z:-20,yaw:1,level:13,active:true})});room.snapshot();assert.equal(b.socket.sent.at(-1).players.find(p=>p.slot===a.slot).level,13,'new levels work in multiplayer');
 a.socket.emit('message',{data:'bad json'});a.socket.emit('message',{data:JSON.stringify({type:'state',x:null,y:1,z:2,yaw:0})});assert.equal(a.z,-20,'invalid positions ignored');
 a.socket.emit('message',{data:JSON.stringify({type:'state',x:999,y:-999,z:-999,yaw:0,active:true,finished:true})});assert.deepEqual([a.x,a.y,a.z,a.finished],[12,-10,-85,true]);
 b.socket.emit('close');assert.equal(room.players.size,1);assert.equal(a.socket.sent.at(-1).players.length,1,'leaving updates peers');for(let i=0;i<7;i++)room.fetch(request);assert.equal(room.players.size,8);assert.equal(room.fetch(request).status,403,'room has eight player limit');for(const p of [...room.players.values()])p.socket.emit('close');assert.equal(room.timer,null,'last player ends room timer');
 const x=createGame(13),y=createGame(13);x.time=20;x.platformTimeOffset=30;y.time=10;y.platformTimeOffset=40;step(x,0,0,.016);step(y,0,0,.016);assert(x.platforms[4].range>0,'final level platform moves');assert.equal(x.platforms[4].x,y.platforms[4].x,'moving platform phase matches across players');
 const env={PARKOUR_ROOMS:{idFromName:name=>name,get:id=>({fetch:()=>`room:${id}`})},ASSETS:{fetch:()=> 'assets'}};assert.equal(await worker.fetch({url:'https://example.test/api/parkour/ABC234'},env),'room:ABC234');assert.equal(await worker.fetch({url:'https://example.test/games/block-parkour/'},env),'assets');
 console.log('Parkour rooms: joins, snapshots, bounds, leave, limit, synchronized platforms and Worker routing verified');
}finally{globalThis.Response=OriginalResponse}
