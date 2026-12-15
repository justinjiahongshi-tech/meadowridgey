import assert from 'node:assert/strict';
import {LEVELS,createGame,jump,step,respawn,reset} from '../dist/games/block-parkour/engine.js';
assert.equal(LEVELS.length,13);
let previousWidth=Infinity,previousGap=0,previousMoving=-1;
for(let level=1;level<=LEVELS.length;level++){
 const course=LEVELS[level-1].course,normal=course.filter(p=>!p.checkpoint&&!p.finish),width=normal[0].w,moving=normal.filter(p=>p.range>0).length,gap=Math.abs(course[3].z-course[2].z);
 assert(width<previousWidth,`level ${level} has narrower ordinary blocks`);assert(gap>previousGap,`level ${level} has longer jumps`);assert(moving>=previousMoving,`level ${level} does not reduce moving blocks`);previousWidth=width;previousGap=gap;previousMoving=moving;
 for(const phase of [0,3,11,37]){
  const game=createGame(level);game.platformTimeOffset=phase;assert.equal(game.level,level);
  for(let target=1;target<game.platforms.length;target++){
   assert(jump(game),`level ${level}, phase ${phase}: jump ${target}`);
   for(let frame=0;frame<110&&!game.player.grounded;frame++){
    const p=game.player,t=game.platforms[target],dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz),scale=d?Math.min(1,d/(5.4*.016))/d:0;step(game,dx*scale,dz*scale,.016);
   }
   assert.equal(game.player.support,target,`level ${level}, phase ${phase}: land on ${target}`);
  }
  assert(game.won,`level ${level} has a reachable finish`);assert.equal(game.checkpoint,18);respawn(game);assert.equal(game.player.support,18);reset(game);assert.equal(game.level,level);assert.equal(game.player.support,0);assert(!game.won);
 }
}
const final=LEVELS.at(-1).course;assert(final.filter(p=>!p.checkpoint&&!p.finish).every(p=>p.range>0),'every regular final-level platform moves');assert(final.filter(p=>p.checkpoint).every(p=>!p.range),'checkpoints stay still');assert.equal(createGame(99).level,1);
console.log('All 13 increasingly difficult courses are reachable across moving-platform phases; checkpoints and replay work');
