import assert from 'node:assert/strict';
import {readUnlocked,saveUnlocked} from '../dist/games/block-parkour/level-progress.js';
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
assert.equal(readUnlocked(storage,13),1);assert(saveUnlocked(storage,8));assert.equal(readUnlocked(storage,13),8);assert.equal(readUnlocked(storage,4),4);assert(saveUnlocked(storage,-1));assert.equal(readUnlocked(storage,13),1);
const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};assert.equal(readUnlocked(blocked,13),1);assert.equal(saveUnlocked(blocked,2),false);
console.log('Unlocked levels persist and unavailable storage does not block play');
