const key='meadowridgey-parkour-unlocked-v1';
export function readUnlocked(storage,max){try{const value=Number(storage.getItem(key));return Number.isInteger(value)?Math.max(1,Math.min(max,value)):1}catch{return 1}}
export function saveUnlocked(storage,level){try{storage.setItem(key,String(level));return true}catch{return false}}
