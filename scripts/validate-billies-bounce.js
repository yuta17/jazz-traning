const assert=require("node:assert/strict");
const {countBeats,soloLines,soloNotes,makePlan,detectCount,chord}=require("../billies-bounce/session.js");
for(let p=2;p<=24;p++)for(let b=1;b<p;b++)for(const trade of [2,4,6]){
 const bars=makePlan(p,b,trade,"root");
 assert.equal(bars.length,12*(2+p+b+trade+1));
 assert.equal(bars.filter(x=>x.role==="bass").length,12*b);
 assert.equal(bars[12*(2+p+b)-1].resolve,true);
 assert.ok(bars.slice(0,24).every((x,i)=>x.role==="head" && x.bar===i%12));
 assert.equal(bars[24].role,"piano");
 assert.equal(bars[12*(2+p)].role,"bass");
 const trades=bars.slice(12*(2+p+b),12*(2+p+b+trade));
 trades.forEach((x,i)=>assert.equal(x.role,Math.floor(i/4)%2?"drumTrade":"pianoTrade"));
 assert.equal(bars.at(-1).resolve,true);
}
assert.deepEqual(countBeats,[0,2,4,5,6,7]);
for(const line of soloLines){
 const notes=Array.from({length:8},(_,i)=>soloNotes(line,Math.floor(i/4),i%4,2/3)).flat();
 assert.equal(notes.length,line.length);
 assert.ok(notes.some(n=>n.offset>0));
 assert.ok(notes.some(n=>n.length>1));
}
assert.throws(()=>makePlan(2,2,2,"root"));
assert.throws(()=>makePlan(2,0,2,"root"));
assert.equal(chord(11,3,true)[0],"F7");
assert.equal(chord(11,3,false)[0],"C7");
assert.equal(detectCount([0,1,2,2.5,3,3.5]).downbeat,4);
assert.equal(detectCount([0,1,2,2.5,3,3.5]).bpm,120);
assert.equal(detectCount([0,.5,1,1.5,2,2.5]),null);
assert.equal(detectCount([0,1,2,2.5]),null);
console.log("Billie's Bounce session checks passed");
