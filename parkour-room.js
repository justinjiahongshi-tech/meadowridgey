import {LEVELS} from './dist/games/block-parkour/engine.js';
// A private-by-code room for independent parkour runs. No chat or personal data.
const MAX_PLAYERS=8,clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export class ParkourRoom{
 constructor(){this.players=new Map();this.timer=null;this.started=Date.now()}
 snapshot(){const message=JSON.stringify({type:'snapshot',elapsed:(Date.now()-this.started)/1000,players:[...this.players].map(([id,p])=>({id,slot:p.slot,x:p.x,y:p.y,z:p.z,yaw:p.yaw,level:p.level,active:p.active,finished:p.finished}))});for(const p of this.players.values())try{p.socket.send(message)}catch{}}
 fetch(request){
  if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});
  if(this.players.size>=MAX_PLAYERS)return new Response('Room is full',{status:403});
  const pair=new WebSocketPair(),socket=pair[1],id=crypto.randomUUID(),used=new Set([...this.players.values()].map(p=>p.slot)),slot=Array.from({length:MAX_PLAYERS},(_,i)=>i+1).find(n=>!used.has(n));
  socket.accept();this.players.set(id,{socket,slot,x:0,y:0,z:0,yaw:0,level:1,active:false,finished:false});socket.send(JSON.stringify({type:'joined',id,slot}));this.snapshot();
  socket.addEventListener('message',event=>{try{if(typeof event.data!=='string'||event.data.length>512)return;const data=JSON.parse(event.data),p=this.players.get(id);if(!p||data.type!=='state'||![data.x,data.y,data.z,data.yaw].every(Number.isFinite))return;p.x=clamp(data.x,-12,12);p.y=clamp(data.y,-10,12);p.z=clamp(data.z,-85,5);p.yaw=Math.atan2(Math.sin(data.yaw),Math.cos(data.yaw));p.level=Number.isInteger(data.level)&&data.level>=1&&data.level<=LEVELS.length?data.level:1;p.active=data.active===true;p.finished=data.finished===true}catch{}});
  let closed=false;const close=()=>{if(closed)return;closed=true;this.players.delete(id);if(!this.players.size){clearInterval(this.timer);this.timer=null;this.started=Date.now()}else this.snapshot()};socket.addEventListener('close',close);socket.addEventListener('error',close);
  if(!this.timer)this.timer=setInterval(()=>this.snapshot(),100);
  return new Response(null,{status:101,webSocket:pair[0]});
 }
}
