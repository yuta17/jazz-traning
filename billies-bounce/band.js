(function(root){
"use strict";
const soundPath=typeof document==="undefined" ? "" : new URL("sounds/",document.currentScript.src).href;
const names=["ride","bell","hat","kick","snare","soft","tom","floor"];
const buffers=new Map();
let loading;
async function load(ctx){
 if(loading)return loading;
 loading=Promise.allSettled([...names,...Array.from({length:11},(_,i)=>36+i*3)].map(async key=>{
   const response=await fetch(soundPath+key+(typeof key==="number"?".mp3":".wav"));
   if(!response.ok)throw Error("sample");
   const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
   const wave=buffer.getChannelData(0);
   let peak=0,start=0;
   for(const x of wave)peak=Math.max(peak,Math.abs(x));
   if(!peak)return;
   while(Math.abs(wave[start])<peak*.012)start++;
   buffers.set(key,{buffer,peak,offset:Math.max(0,start/buffer.sampleRate-.002)});
 }));
 return loading;
}
function sound(ctx,bus,voices,key,t,level,duration,rate=1){
 const sample=buffers.get(key);
 if(!sample)return false;
 const {buffer,peak,offset}=sample;
 const src=ctx.createBufferSource(), gain=ctx.createGain();
 src.buffer=buffer;
 src.playbackRate.value=rate;
 src.connect(gain);gain.connect(bus);
 gain.gain.setValueAtTime(level/peak,t);
 if(duration){
   gain.gain.setValueAtTime(level/peak,t+duration);
   gain.gain.exponentialRampToValueAtTime(.00001,t+duration+.055);
 }
 voices.add(src);src.onended=()=>voices.delete(src);
 src.start(t,offset);
 if(duration)src.stop(t+duration+.06);
 return true;
}
// Four bars of piano attacks become a two-bar rhythmic quote and a two-bar answer.
function quote(attacks,start,sec,swing){
 const slots=new Set();
 for(const t of attacks){
   const pos=(t-start)/sec;
   if(pos<-.12 || pos>=15.85)continue;
   const beat=Math.floor(pos), frac=pos-beat;
   const slot=2*beat+(frac<swing/2?0:frac<(1+swing)/2?1:2);
   if(slot>=0 && slot<32)slots.add(slot);
 }
 const first=[...slots].filter(x=>x<16);
 return first.length>=3?first:[...slots].filter(x=>x>=16).map(x=>x-16);
}
const calls=[
 [0,3,4,7,8,9,11,14],[1,2,3,5,6,10,11,13,15],
 [0,2,5,7,9,10,12,13],[0,1,3,6,7,8,11,12,15],
 [0,3,6,8,11,14],[1,3,4,6,9,11,12,14],[0,2,3,4,9,12,13,14],
 [0,1,4,7,8,10,13],[2,3,5,8,9,11,13,15],[0,3,5,6,8,11,13,14],
 [0,2,4,7,10,12,15],[1,4,6,7,9,12,14,15]
];
function trade(heard,variant,swing,cue){
 const pattern=variant%4;
 const phrase=heard.length>=3?heard:calls[variant];
 const events=[];
 function add(slot,voice,level){
   events.push({beat:Math.floor(slot/2),offset:slot%2?swing:0,voice,level});
 }
 phrase.forEach((slot,i)=>add(slot,["snare","soft","tom","snare","floor"][(i+variant)%5],slot%2 ? .16 : .22));
 // Preserve the two-bar quote, then either push forward or leave a breath.
 if(cue==="return"){
   const finish=[[16,19,20,23,24],[16,18,21,23,24],[17,19,22,24],[16,19,21,24]];
   finish[pattern].forEach((slot,i)=>add(slot,["snare","tom","floor"][i%3],.19-i*.02));
   // A descending tom cadence or a short unison tag can also signal the head.
   if(variant>=8){
     add(26,"floor",.16);add(28,"kick",.18);add(28,"ride",.20);
     return events;
   }
   if(variant>=4){
     add(25,"tom",.16);add(26,"floor",.15);add(26,"kick",.17);
     return events;
   }
   add(24,"ride",.21);
   add(24,"kick",.18);
   return events;
 }
 const answer=variant>=8 ? phrase : calls[(variant+1)%calls.length];
 answer.filter(n=>n<12).forEach((n,i)=>add(16+n,["tom","snare","floor","kick"][(i+variant)%4],.2));
 // Two-beat endings with different amounts of space before the reply.
 const endings=[
   ["snare","soft","tom","floor","kick","ride"],
   ["tom",null,"snare","kick",null,null],
   ["kick",null,"floor",null,null,"snare"],
   ["snare","tom","floor","ride",null,null]
 ];
 if(cue==="continue"){
   if(variant>=4){
     const pickup=variant>=8?[28,29,31]:[29,30,31];
     pickup.forEach((slot,i)=>add(slot,["floor","snare","kick"][i],.13+i*.05));
     return events;
   }
   for(let i=0;i<6;i++){
     const voice=["snare","tom","soft","snare","floor","kick"][(i+variant)%6];
     events.push({beat:14+Math.floor(i/3),offset:i%3/3,voice,level:.14+i*.02});
   }
   return events;
 }
 endings[pattern].forEach((voice,i)=>{
   if(voice)events.push({beat:14+Math.floor(i/3),offset:i%3/3,voice,level:.13+i*.018});
 });
 return events;
}
const api={load,sound,quote,trade,buffers,patterns:calls.length};
if(typeof module!=="undefined")module.exports=api;
else root.SessionBand=api;
})(globalThis);
