const assert=require("node:assert/strict");
const {themeWalk,beatCount,headFeel,headBeat,bassSoloBeat,countBeats,soloLines,soloNotes,makePlan,detectCount,chord}=require("../billies-bounce/session.js");
for(let p=2;p<=24;p++)for(let b=1;b<p;b++)for(const trade of [2,4,6]){
 const bars=makePlan(p,b,trade,"root");
 assert.equal(bars.length,12*(2+p+b+trade+2));
 assert.equal(bars.filter(x=>x.role==="bass").length,12*b);
 assert.equal(bars[12*(2+p+b)-1].resolve,true);
 assert.ok(bars.slice(0,24).every((x,i)=>x.role==="head" && x.bar===i%12));
 assert.equal(bars[24].role,"piano");
 assert.equal(bars[12*(2+p)].role,"bass");
 const trades=bars.slice(12*(2+p+b),12*(2+p+b+trade));
 trades.forEach((x,i)=>assert.equal(x.role,Math.floor(i/4)%2?"drumTrade":"pianoTrade"));
 assert.equal(bars.at(-25).role,"drumTrade");
 bars.slice(-24).forEach((x,i)=>{
   assert.equal(x.role,"out");
   assert.equal(x.bar,i%12);
   assert.equal(x.chorus,1+Math.floor(i/12));
   assert.equal(x.total,2);
   assert.equal(x.finalBeat,i===23?2:undefined);
 });
}
for(const total of [2,3,4,24]){
 const counts={};
 for(let i=0;i<100;i++){
   const solo=makePlan(total,1,2,"root",()=>(i+.5)/100).filter(b=>b.role==="piano");
   const start=solo.findIndex(b=>b.walking);
   counts[start]=(counts[start]||0)+1;
   assert.ok(solo.slice(start).every(b=>b.walking));
 }
 assert.deepEqual(counts,total===2 ? {4:10,8:20,10:10,12:40,16:10,20:10}
   : {4:10,8:20,10:10,12:35,16:10,20:10,24:5});
}
for(const [total,roll,from] of [[2,.99,12],[3,.95,24],[4,0,4],[4,.1,8],[4,.3,10],[4,.4,12],[4,.75,16],[2,.85,20]])
for(const bar of makePlan(total,1,2,"root",()=>roll)){
 const theme=bar.role==="head" || bar.role==="out";
 const expected=theme ? 4 : bar.role==="piano" ? ((bar.chorus-1)*12+bar.bar<from?2:4) : 0;
 assert.equal(beatCount(bar),expected);
 if(!expected)continue;
 for(let pattern=0;pattern<4;pattern++){
   const feel=headFeel(bar,()=>pattern/4);
   const starts=[0,1,2,3].flatMap(i=>headBeat(feel,i,.58).map(n=>i+n.offset));
   assert.deepEqual(starts.filter(Number.isInteger),expected===2?[0,2]:[0,1,2,3]);
   if(expected===2)assert.equal(starts.length,2);
 }
}
for(let bar=0;bar<12;bar++)for(let walk=0;walk<3;walk++){
 const notes=[0,1,2,3].flatMap(beat=>themeWalk({bar},{walk,skipAt:bar%2*4+3},beat,.58));
 assert.equal(notes[0].pitch,chord(bar,0)[1]);
 assert.equal(notes.filter(n=>!n.offset).length,4);
 assert.ok(notes.every(n=>n.pitch>=36 && n.pitch<=65 && n.offset+n.length<=1));
}
assert.deepEqual(countBeats,[0,2,4,5,6,7]);
for(const swing of [.58,2/3])for(const line of soloLines){
 const notes=Array.from({length:48},(_,i)=>
   bassSoloBeat({bar:Math.floor(i/4),chorus:1,total:2},i%4,line,swing,"quarters")
    .map(n=>({...n,start:i+n.offset}))).flat();
 assert.equal(notes.length,72);
 assert.ok(notes.some(n=>n.start<4 && n.start+n.length>4));
 assert.ok(notes.filter(n=>n.offset>0).length>=30);
 notes.forEach((n,i)=>{
   assert.ok(Number.isFinite(n.pitch) && n.length>0);
   assert.ok(n.start+n.length<=(notes[i+1]?.start??48));
 });
}
for(const ending of ["root","quarters"]){
 const tail=Array.from({length:8},(_,i)=>bassSoloBeat(
   {bar:10+Math.floor(i/4),chorus:2,total:2},i%4,soloLines[0],.58,ending)).flat();
 assert.equal(tail.length,ending==="root"?5:8);
 assert.ok(tail.every(n=>n.offset===0));
 assert.equal(tail.at(-1).pitch%12,5);
}
assert.throws(()=>makePlan(2,2,2,"root"));
assert.throws(()=>makePlan(2,0,2,"root"));
for(let beat=0;beat<4;beat++){
 assert.equal(chord(3,beat)[0],"F7");
 assert.equal(chord(7,beat)[0].split(" / ")[0],beat<2?"Am7♭5":"D7");
}
for(let walk=0;walk<3;walk++){
 assert.equal(themeWalk({bar:7},{walk},2,.58)[0].pitch%12,2);
}
assert.equal(chord(11,3,true)[0],"F7");
assert.equal(chord(11,3,false)[0],"C7");
assert.equal(detectCount([0,1,2,2.5,3,3.5]).downbeat,4);
assert.equal(detectCount([0,1,2,2.5,3,3.5]).bpm,120);
assert.equal(detectCount([0,.5,1,1.5,2,2.5]),null);
assert.equal(detectCount([0,1,2,2.5]),null);
const {quote,trade}=require("../billies-bounce/band.js");
for(const swing of [.58,2/3]){
 const heard=quote([1,10.01,10.5+swing*.5,11.02,11.03,13.5,19],10,.5,swing);
 assert.deepEqual(heard,[0,3,4,14]);
 for(let i=0;i<4;i++){
   const response=trade(heard,i,swing);
   assert.deepEqual(response.filter(e=>e.beat<8).map(e=>e.beat*2+Number(e.offset>0)),heard);
   assert.ok(response.some(e=>e.beat===15));
   assert.ok(trade([],i,swing).every(e=>e.beat+e.offset<16));
 }
}
console.log("Billie's Bounce session checks passed");

const jam=require("../billies-bounce/session.js").forTune(require("../c-jam-blues/tune.js"));
const chart="C7 F7 C7 C7 F7 F7 C7 Em7♭5/A7 Dm7 G7 C7 Dm7/G7".split(" ");
for(let bar=0;bar<12;bar++){
 for(let beat=0;beat<4;beat++){
   const parts=chart[bar].split("/");
   assert.equal(jam.chord(bar,beat)[0].split(" / ")[0],parts[beat<2?0:parts.length-1]);
   for(let walk=0;walk<3;walk++){
     const notes=jam.themeWalk({bar},{walk,skipAt:7},beat,.58);
     if(!beat || (beat===2 && parts.length===2)){
       const [,root,tones]=jam.chord(bar,beat);
       const degree=(notes[0].pitch-root+12)%12;
       if(bar===0 || chart[bar]!==chart[bar-1])assert.equal(degree,0);
       else assert.ok(tones.includes(degree));
     }
     assert.ok(notes.every(n=>n.pitch>=35 && n.pitch<=66));
   }
 }
}
for(const ending of ["root","quarters"]){
 const notes=[0,1,2,3].flatMap(beat=>jam.bassSoloBeat({bar:11,chorus:1,total:1},beat,soloLines[0],.58,ending));
 assert.equal(notes.at(-1).pitch%12,0);
}
assert.equal(jam.chord(11,3,true)[0],"C7");
console.log("C Jam Blues checks passed");

for(const role of ["head","out","piano","bass"]){
 const theme=role==="head" || role==="out";
 for(const beat of [0,1]){
   const [name,,tones]=chord(7,beat,false,role);
   assert.equal(name,theme?"Am7 / D7":"Am7♭5 / D7");
   assert.equal(tones[2],theme?7:6);
   assert.equal(jam.chord(7,beat,false,role)[0],"Em7♭5 / A7");
 }
 for(const beat of [2,3])assert.equal(chord(7,beat,false,role)[0],"D7");
}
for(let walk=0;walk<3;walk++)assert.notEqual(themeWalk({bar:7},{walk},1,.58)[0].pitch%12,3);

for(const song of [require("../billies-bounce/session.js"),jam]){
 for(const [total,roll] of [[2,.99],[4,0],[4,.4],[4,.99],[24,.5]]){
   const walking=song.makePlan(total,1,2,"root",()=>roll).filter(b=>b.walking);
   assert.equal(walking[0].energy,0);
   assert.equal(walking.at(-2).energy,1);
   const counts=[walking[0],walking[Math.floor(walking.length/2)],walking.at(-2),walking.at(-1)].map(bar=>{
     const hits=[0,0];
     for(let i=0;i<100;i++){
       const feel=song.soloBacking(bar,song.headFeel(bar),()=>i/100);
       const notes=[0,1,2,3].flatMap(beat=>song.headBeat(feel,beat,.58));
       assert.equal(notes.filter(n=>!n.offset).length,4);
       hits[0]+=notes.length-4;
       hits[1]+=Number(feel.snareAt>=0)+Number(feel.kickAt>=0);
     }
     return hits;
   });
   for(const part of [0,1]){
     assert.ok(counts[0][part]<counts[1][part] && counts[1][part]<counts[2][part]);
     assert.equal(counts[3][part],0);
   }
 }
}

for(const song of [require("../billies-bounce/session.js"),jam]){
 for(const [roll,rounds] of [[0,1],[.5,2],[.99,3]]){
   const bars=song.makePlan(4,1,"listen","root",()=>roll);
   const cues=bars.filter(b=>b.cue && b.bar===11);
   assert.equal(cues.length,rounds);
   cues.forEach((b,i)=>{
     assert.equal(b.chorus,2*(i+1));
     const next=bars[bars.indexOf(b)+1];
     assert.equal(next.bar,0);
     assert.equal(next.role,b.cue==="return"?"out":"pianoTrade");
   });
 }
}
for(let variant=0;variant<4;variant++){
 const last=cue=>Math.max(...trade([],variant,.58,cue).map(x=>x.beat+x.offset));
 assert.equal(last("return"),12);
 assert.ok(last("continue")>15.5);
}

for(const song of [require("../billies-bounce/session.js"),jam]){
 for(const mode of [2,"listen"]){
   const rolls=mode==="listen"?[0,.5,.1,.5,.9]:[.5,.1,.5,.9];
   const bars=song.makePlan(4,1,mode,"root",()=>rolls.shift());
   const turns=bars.filter(b=>b.role==="pianoTrade");
   assert.deepEqual(turns.map(b=>b.backing),["band","hat","silent"].flatMap(x=>Array(4).fill(x)));
   assert.ok(bars.every(b=>b.role==="pianoTrade" || b.backing===undefined));
 }
}

const practice=require("../billies-bounce/practice.js");
const band=require("../billies-bounce/band.js");
for(let variant=0;variant<band.patterns;variant++){
 for(const cue of ["continue","return",undefined]){
   const hits=band.trade([],variant,.58,cue);
   assert.ok(hits.every(h=>h.beat>=0 && h.beat+h.offset<16 && h.voice));
   const last=Math.max(...hits.map(h=>h.beat+h.offset));
   if(cue==="return"){
     assert.equal(last,12);
     assert.deepEqual(hits.filter(h=>h.beat===12).map(h=>h.voice).sort(),["kick","ride"]);
   }
   if(cue==="continue")assert.ok(last>15.5);
 }
}
for(const base of [1,.5,60/220]){
 const times=Array.from({length:16},(_,i)=>practice.seconds(base,i,true));
 assert.ok(Math.abs(times.reduce((a,b)=>a+b)-base*16)<1e-9);
 assert.ok(Math.min(...times)<base && Math.max(...times)<=base*1.0091);
 assert.equal(practice.seconds(base,-3,true),base);
}
assert.equal(practice.comp(chord(7,2)),"D7　F♯・C");
assert.equal(practice.comp(jam.chord(7,2)),"A7　C♯・G");
assert.equal(practice.react({},2,{bar:1}).snareAt,2);
assert.equal(practice.react({},8,{bar:1}).snareAt,-1);
for(const song of [require("../billies-bounce/session.js"),jam]){
 for(const mode of ["break","stop","mix"]){
   const bars=song.makePlan(4,2,2,"root");
   practice.arrange(bars,mode);
   const spaces=bars.filter(b=>b.space);
   assert.equal(spaces.length,8);
   assert.ok(spaces.every(b=>b.role==="piano" && [4,5,8,9].includes(b.bar)));
 }
 for(const line of song.soloLines)for(let kind=0;kind<4;kind++){
   const notes=Array.from({length:48},(_,i)=>practice.phrase(kind,song.soloNotes(line,Math.floor(i/4),i%4,.58))
     .map(n=>({...n,start:i+n.offset}))).flat();
   notes.forEach((n,i)=>{
     assert.ok(n.pitch>=36 && n.pitch<=66);
     assert.ok(n.start+n.length<=(notes[i+1]?.start??48)+1e-8);
   });
 }
}
console.log("Practice variations passed");

const cLast=jam.makePlan(4,1,2,"root").at(-1);
assert.equal(cLast.bar,10);
assert.equal(cLast.finalBeat,0);
