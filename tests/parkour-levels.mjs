import assert from 'node:assert/strict';
import {LEVELS,createGame,jump,step,respawn,reset} from '../dist/games/block-parkour/engine.js';
assert.equal(LEVELS.length,13);assert.notDeepEqual(LEVELS[0].course,LEVELS[1].course);assert.notDeepEqual(LEVELS[1].course,LEVELS[2].course);
for(let level=1;level<=LEVELS.length;level++){
 const game=createGame(level);assert.equal(game.level,level);
 for(let target=1;target<game.platforms.length;target++){
  assert(jump(game),`level ${level}: jump ${target}`);
  for(let frame=0;frame<110&&!game.player.grounded;frame++){
   const p=game.player,t=game.platforms[target],dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz),scale=d?Math.min(1,d/(5.4*.016))/d:0;step(game,dx*scale,dz*scale,.016);
  }
  assert.equal(game.player.support,target,`level ${level}: land on ${target}`);
 }
 assert(game.won,`level ${level} has a reachable finish`);assert.equal(game.checkpoint,18);respawn(game);assert.equal(game.player.support,18);
 reset(game);assert.equal(game.level,level);assert.equal(game.player.support,0);assert(!game.won);
}
const game=createGame();reset(game,2);assert.equal(game.level,2);reset(game,3);assert.equal(game.level,3);assert.equal(createGame(99).level,1);
console.log('All thirteen courses can be completed, with independent checkpoints and replay');
