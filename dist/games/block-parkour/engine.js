// Platform coordinates are the top surfaces. Later sections narrow and move.
export const COURSE=[
 {x:0,y:0,z:0,w:6,checkpoint:true},{x:0,y:0,z:-5,w:2.4},{x:2.7,y:.3,z:-8.1,w:2.2},{x:-.2,y:.6,z:-11.1,w:2.2},{x:-3.1,y:.6,z:-14.2,w:2.2,range:.5},{x:-.5,y:.9,z:-17.3,w:2.4},{x:2,y:1,z:-20.2,w:3,checkpoint:true},
 {x:4.7,y:1.4,z:-23.4,w:2},{x:1.8,y:1.2,z:-26.7,w:2.1,range:.5},{x:-1.2,y:1.6,z:-29.9,w:1.9},{x:-4,y:1.8,z:-33,w:2.1},{x:-1,y:1.9,z:-36.2,w:2},{x:1.5,y:2,z:-39.4,w:3,checkpoint:true},
 {x:4.3,y:2.3,z:-42.5,w:1.9,range:.45},{x:1.3,y:2.4,z:-45.8,w:2},{x:-1.6,y:2.6,z:-49,w:1.9},{x:-4.4,y:2.8,z:-52.2,w:2},{x:-1.5,y:2.8,z:-55.5,w:1.9,range:.45},{x:1.4,y:3,z:-58.8,w:3,checkpoint:true},
 {x:4.2,y:3.2,z:-62,w:1.8},{x:1.3,y:3.4,z:-65.3,w:1.8},{x:-1.5,y:3.4,z:-68.5,w:1.8,range:.4},{x:-4.2,y:3.5,z:-71.7,w:1.8},{x:-1.4,y:3.7,z:-75,w:1.8},{x:1.3,y:3.8,z:-78.2,w:3.6,finish:true}
];
// Each course has its own route, moving blocks and checkpoint positions.
export const LEVELS=[
 {name:'Grass Sky',sky:0x94c4ef,course:COURSE},
 {name:'Frozen Heights',sky:0xa6d9ed,course:COURSE.map((p,i)=>({...p,x:-p.x+(i===0?0:Math.sin(i*.9)*.3),z:p.z*.96,w:p.checkpoint||p.finish?p.w:Math.max(1.7,p.w-.08),range:p.range?0.6:(i>1&&i%5===0?.35:0)}))},
 {name:'Sunset Challenge',sky:0xe9a07f,course:COURSE.map((p,i)=>({...p,x:p.x+(i===0?0:Math.sin(i*1.4)*.36),z:p.z*.95,w:p.checkpoint||p.finish?p.w:Math.max(1.65,p.w-.12),range:p.range?0.65:(i>1&&i%4===0?.4:0)}))}
 ];
// Ten new courses use different winding paths, moving-block patterns and palettes.
const extraThemes=[
 ['Cherry Clouds',0xf4b6ca,'#d98ba6'],['Desert Ruins',0xe7bf83,'#caa05c'],
 ['Emerald Isles',0x92d9b0,'#4b9e69'],['Moonlit Sky',0x777fae,'#7c83bd'],
 ['Crystal Caverns',0x85c8d3,'#65b9bb'],['Autumn Ridge',0xe3ae79,'#b96c44'],
 ['Lavender Dream',0xb3a4d7,'#a081bf'],['Ocean Breeze',0x78b8d2,'#448da7'],
 ['Golden Horizon',0xe5c47e,'#c9a544'],['Starfall Summit',0x858cbb,'#656ab1']
];
for(const [index,[name,sky,tile]] of extraThemes.entries()){
 const difficulty=index+1;
 const course=COURSE.map((p,i)=>({...p,
  x:i<=1?0:Math.sin(i*(.82+(index%3)*.07)+index*.7)*3.15,
  z:i===0?0:-5-(i-1)*(3.08+(index%3)*.05),
  y:p.y+(i===0?0:Math.sin(i*.65+index)*.12),
  w:p.checkpoint||p.finish?p.w:Math.max(1.55,p.w-Math.min(.25,difficulty*.025)),
  range:!p.checkpoint&&!p.finish&&i>1&&(i+index)%3===0?.32+Math.min(.25,difficulty*.02):0
 }));
 LEVELS.push({name,sky,tile,course});
}
// Later courses use narrower platforms, longer jumps and more moving blocks.
// Checkpoints stay broad on every level so retries are fair.
const movingOrder=[2,5,8,11,14,17,20,23,3,7,10,13,16,19,22,4,9,15,21,1];
for(const [levelIndex,level] of LEVELS.entries()){
 const movingCount=levelIndex<3?0:Math.min(20,(levelIndex-2)*2);
 const moving=new Set(movingOrder.slice(0,movingCount));
 const gap=2.65+levelIndex*.06,width=2.9-levelIndex*.15,amplitude=1.3+levelIndex*.13;
 level.course=level.course.map((p,i)=>({...p,
  x:i<=1?0:Math.sin(i*.75+levelIndex*.38)*amplitude,
  z:i===0?0:-4.5-(i-1)*gap,
  w:i===0?6:p.checkpoint||p.finish?p.w:width,
  range:moving.has(i)?(.25+levelIndex*.045):0,
  motionSpeed:.9+levelIndex*.07
 }));
}
const SPEED=5.4,GRAVITY=19,JUMP=7.8,FOOT_RADIUS=.18,COYOTE_TIME=.10,JUMP_BUFFER=.12;
export function createGame(level=1){level=Number.isInteger(level)&&level>=1&&level<=LEVELS.length?level:1;return{level,platforms:LEVELS[level-1].course.map((p,i)=>({...p,id:i,baseX:p.x})),player:{x:0,y:0,z:0,vy:0,grounded:true,support:0},checkpoint:0,deaths:0,time:0,won:false,coyoteUntil:-1,jumpQueuedUntil:-1}}
function launch(game){const p=game.player;p.grounded=false;p.support=null;p.vy=JUMP;game.coyoteUntil=-1;game.jumpQueuedUntil=-1}
export function jump(game){if(game.won)return false;if(game.player.grounded||game.time<=game.coyoteUntil){launch(game);return true}game.jumpQueuedUntil=game.time+JUMP_BUFFER;return false}
export function respawn(game){const p=game.player,platform=game.platforms[game.checkpoint];game.coyoteUntil=-1;game.jumpQueuedUntil=-1;Object.assign(p,{x:platform.x,y:platform.y,z:platform.z,vy:0,grounded:true,support:platform.id})}
export function reset(game,level=game.level){const fresh=createGame(level);Object.assign(game,fresh)}
const inside=(x,z,p)=>Math.abs(x-p.x)<=p.w/2+FOOT_RADIUS&&Math.abs(z-p.z)<=(p.d??p.w)/2+FOOT_RADIUS;
export function step(game,dx,dz,dt,sneaking=false){if(game.won)return;dt=Math.max(0,Math.min(.04,dt));game.time+=dt;const p=game.player,oldXs=game.platforms.map(platform=>platform.x);for(const platform of game.platforms){const old=platform.x;platform.x=platform.baseX+(platform.range||0)*Math.sin((game.time+(game.platformTimeOffset||0))*(platform.motionSpeed||1.2)+platform.id);if(p.grounded&&p.support===platform.id)p.x+=platform.x-old}const oldX=p.x,oldZ=p.z;const len=Math.hypot(dx,dz);if(len>1){dx/=len;dz/=len}const speed=sneaking?SPEED*.36:SPEED;let nextX=p.x+dx*speed*dt,nextZ=p.z+dz*speed*dt;
 // Sneaking on a block keeps the player's feet over its edges.
 if(sneaking&&p.grounded&&p.support!==null){const block=game.platforms[p.support],half=block.w/2-.08,depth=(block.d??block.w)/2-.08;nextX=Math.max(block.x-half,Math.min(block.x+half,nextX));nextZ=Math.max(block.z-depth,Math.min(block.z+depth,nextZ))}p.x=nextX;p.z=nextZ;
 if(p.grounded){const platform=game.platforms[p.support];if(platform&&inside(p.x,p.z,platform))p.y=platform.y;else{p.grounded=false;p.support=null;p.vy=0;game.coyoteUntil=game.time+COYOTE_TIME}}
 if(!p.grounded){const oldY=p.y;p.y+=p.vy*dt-GRAVITY*dt*dt/2;p.vy-=GRAVITY*dt;if(p.vy<=0){let landing=null,landX=p.x,landZ=p.z;for(const platform of game.platforms){if(oldY<=platform.y||p.y>platform.y)continue;
 // Check the position at the instant the feet cross the platform top, including moving blocks.
 const fraction=(oldY-platform.y)/(oldY-p.y||1),x=oldX+(p.x-oldX)*fraction,z=oldZ+(p.z-oldZ)*fraction,blockX=oldXs[platform.id]+(platform.x-oldXs[platform.id])*fraction;
 if(inside(x,z,{...platform,x:blockX})&&(!landing||platform.y>landing.y)){landing=platform;landX=x+(platform.x-blockX);landZ=z}}
 if(landing){p.x=landX;p.z=landZ;p.y=landing.y;p.vy=0;p.grounded=true;p.support=landing.id;if(landing.checkpoint&&landing.id>game.checkpoint)game.checkpoint=landing.id;if(landing.finish)game.won=true;else if(game.time<=game.jumpQueuedUntil)launch(game)}}}
 if(p.y<-8){game.deaths++;respawn(game)}
}
