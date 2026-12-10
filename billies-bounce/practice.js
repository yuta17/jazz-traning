(function(root){
"use strict";
// Move the whole band together. Each four-bar wave sums to zero drift.
function seconds(base,n,flex){
 if(!flex || n<0)return base;
 return base*(1+.009*Math.sin(2*Math.PI*n/16));
}
function arrange(bars,mode,random=Math.random){
 if(mode==="off")return;
 const candidates=bars.filter(b=>b.role==="piano" && b.bar===0);
 for(const b of candidates){
   const index=bars.indexOf(b);
   const at=random()<.5?4:8;
   const choice=mode==="mix"?(random()<.5?"stop":"break"):mode;
   for(let i=0;i<2;i++){
     const bar=bars[index+at+i];
     bar.space=choice;
     bar.firstHit=i===0;
   }
 }
}
function comp(chord){
 const [name,midi,tones]=chord;
 const names=["C","D♭","D","E♭","E","F","G♭","G","A♭","A","B♭","B"];
 const label=name.split(" / ")[0];
 const third=label==="D7"?"F♯":label==="A7"?"C♯":names[(midi+tones[1])%12];
 return label+"　"+[third,names[(midi+tones[3])%12]].join("・");
}
// React to the previous bar, never chase individual attacks or change tempo.
function react(feel,count,bar){
 if(!count || bar.bar===11)return feel;
 if(count>=6)return {...feel,snareAt:-1,kickAt:-1,pickup:-1};
 if(count<=3)return {...feel,snareAt:2,pickup:1};
 return feel;
}
// A four-bar question and answer shares a rhythmic motif but varies articulation.
function phrase(kind,notes){
 return notes.flatMap(note=>{
   const i=note.index;
   if(kind===1 && [1,4,8,11].includes(i))return [];
   if(kind===2 && [2,3,9].includes(i))return [];
   const pitch=note.pitch;
   if(kind===3 && i===0 && pitch>=48)return [{...note,pitch:pitch-12}];
   if(kind===2 && i===7 && pitch<=53)return [{...note,pitch:pitch+12}];
   if(kind===1 && i===7)return [{...note,length:Math.min(1.1,note.length+.32)}];
   return [{...note,length:note.length*(i%3===1 ? .72 : 1)}];
 });
}
const api={seconds,arrange,comp,react,phrase};
if(typeof module!=="undefined")module.exports=api;
else root.SessionPractice=api;
})(globalThis);
