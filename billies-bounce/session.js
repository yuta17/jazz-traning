/* Original jazz-blues practice accompaniment; no recorded tune or melody. */
(function session(root){
"use strict";
const tune=root.sessionTune;
const chords=tune?.chords ?? [
["F7",41,[0,4,7,10]],["Bb7",46,[0,4,7,10]],["F7",41,[0,4,7,10]],["F7",41,[0,4,7,10]],
["Bb7",46,[0,4,7,10]],["Bdim7",47,[0,3,6,9]],["F7",41,[0,4,7,10]],["Am7♭5 / D7",45,[0,3,6,10]],
["Gm7",43,[0,3,7,10]],["C7",48,[0,4,7,10]],["F7 / D7",41,[0,4,7,10]],["Gm7 / C7",43,[0,3,7,10]]];
const tonic=chords[0], rootNote=tonic[1];
const themeEight=["Am7 / D7",45,[0,3,7,10]];
function chord(bar,beat,resolve=false,role){
 if(!tune && bar===7 && beat<2 && (role==="head" || role==="out"))return themeEight;
 if(resolve&&bar===11)return tonic;
 if(beat>=2 && tune?.secondHalf?.[bar])return tune.secondHalf[bar];
 if(!tune && beat>=2){if(bar===7 || bar===10)return ["D7",50,[0,4,7,10]];if(bar===11)return ["C7",48,[0,4,7,10]];}
 return chords[bar];
}
function makePlan(piano,bass,trade,ending,random=Math.random){
 const byEar=trade==="listen";
 if(byEar)trade=2+2*Math.floor(random()*3);
 if(!Number.isInteger(piano)||piano<2||piano>24||!Number.isInteger(bass)||bass<1||bass>=piano||![2,4,6].includes(trade)||!["root","quarters"].includes(ending))throw Error("ソロの回数を確認してください（ベースはピアノより少なく）。");
 const bars=[];
 const add=(role,n)=>{for(let c=0;c<n;c++)for(let bar=0;bar<12;bar++)bars.push({role:role==="trade"?(Math.floor((c*12+bar)/4)%2?"drumTrade":"pianoTrade"):role,bar,chorus:c+1,total:n,resolve:role==="bass"&&c===n-1&&bar===11});};
 add("head",2);add("piano",piano);add("bass",bass);add("trade",trade);add("out",2);
 if(byEar){
   for(const b of bars){
     if(b.role!=="pianoTrade" && b.role!=="drumTrade")continue;
     b.byEar=true;
     if(b.role==="drumTrade" && b.bar>=8)b.cue=b.chorus===trade?"return":"continue";
   }
 }
 // C Jam ends on the swung upbeat of beat 2 in bar 11. Billie's last phrase continues through beat 3 of bar 12.
 if(tune)bars.pop();
 bars[bars.length-1].finalBeat=tune?1:2;
 // Cumulative probability and zero-based bar offset from the solo start.
 const roll=random();
 const starts=[[.10,4],[.30,8],[.40,10],[.75,12],[.85,16],[.95,20],[1,piano===2?12:24]];
 const walkingFrom=starts.find(([limit])=>roll<limit)[1];
 for(const b of bars)if(b.role==="piano"){
   const elapsed=(b.chorus-1)*12+b.bar-walkingFrom;
   b.walking=elapsed>=0;
   // Peak before the handoff, even if walking starts in the last chorus.
   b.energy=Math.max(0,Math.min(1,elapsed/(12*piano-walkingFrom-2)));
 }
 // Draw once per piano turn, independently of the drummer's cue.
 let backing;
 for(const b of bars)if(b.role==="pianoTrade"){
   if(b.bar%4===0)backing=["band","hat","silent"][Math.floor(random()*3)];
   b.backing=backing;
 }
 return bars;
}
function detectCount(times){
 if(times.length<6)return null;
 const t=times.slice(-6),d=t.slice(1).map((v,i)=>v-t[i]),fast=d.slice(2).sort((a,b)=>a-b)[1];
 if(fast<60/220||fast>1||!d.slice(2).every(v=>Math.abs(v-fast)<fast*.30)||!d.slice(0,2).every(v=>Math.abs(v-2*fast)<fast*.6))return null;
 return {bpm:60/fast,downbeat:t[5]+fast};
}
const countBeats = [0, 2, 4, 5, 6, 7];
// Two-bar phrases in F. Each pitch row follows the changes for that pair.
// Slots divide a beat into thirds. "s" marks a movable swung upbeat.
const soloLines = [
  [ '0s 1 1s 2 2s 3 3s 5 5s 6 6s 7', '0 0s 1 2 2+ 2s 3s 4s 5 5s 6 7s' ],
  [ '0 0s 1 1s 2s 3s 4s 5 5+ 5s 6 6s', '0s 1 1+ 1s 2 3 3s 5 5s 6 6s 7' ],
  [ '0s 1 1s 2s 3 3s 4s 5 5s 6 6+ 6s', '0 1 1+ 1s 2 2s 3s 5 5s 6 6s 7' ]
].flat().map(row=>row.split(" "));
const pitches = tune?.pitches ?? [
  [53,55,56,57,60,63,62,58,56,53,50,46],
  [45,48,51,53,55,57,60,57,53,51,48,45],
  [58,56,53,50,53,59,62,65,62,59,56,53],
  [53,57,60,63,60,57,57,60,63,62,60,54],
  [55,58,62,65,62,58,52,55,58,57,55,52],
  [53,57,60,63,62,57,55,58,62,60,58,52]
];
function soloNotes(line, bar, beat, swing) {
  const current = bar % 2 * 4 + beat;
  const time = slot => {
    const n = Number(slot[0]);
    if(slot[1]==="+") return n+1/3;
    if(slot[1]!=="s") return n;
    return n+(line.includes(n+"+") ? 2/3 : swing);
  };
  return line.flatMap((slot,i)=>{
    if(Number(slot[0])!==current) return [];
    const start=time(slot), gap=(line[i+1]?time(line[i+1]):8)-start;
    const length=gap>1.2 && current!==3 ? .48 : gap*.94;
    return [{offset:start-current, pitch:pitches[Math.floor(bar/2)][i], index:i, length}];
  });
}
function bassSoloBeat(b,beat,line,swing,ending){
  if(b.chorus===b.total && b.bar>=10){
    if(b.bar===11 && ending==="root")
      return beat===0 ? [{offset:0,pitch:rootNote+12,length:3.25}] : [];
    const walk=tune ? tune.soloEnding[b.bar-10] : b.bar===10 ? [53,48,50,52] : [53,48,45,41];
    return [{offset:0,pitch:walk[beat],length:.86}];
  }
  return soloNotes(line,b.bar,beat,swing);
}
function beatCount(bar){
 if(bar.role==="piano")return bar.walking ? 4 : 2;
 if(bar.role==="head" || bar.role==="out")return 4;
 return 0;
}
// Keep the pulse stable. Vary the line and the drummer independently.
function headFeel(bar, random=Math.random){
 return {two:beatCount(bar)===2, line:Math.floor(random()*4), drums:Math.floor(random()*4)};
}
function soloBacking(bar,feel,random=Math.random){
 const handoff=bar.chorus===bar.total && bar.bar===11;
 const e=handoff ? .15 : bar.energy;
 const pickup=!handoff && random()<.06+.78*e ? [1,2,3][Math.floor(random()*3)] : -1;
 const accent=[0,2,1,3][feel.drums];
 return {...feel,energy:e,pickup,
   snareAt:!handoff && random()<.18+.72*e ? accent : -1,
   kickAt:!handoff && random()<.05+.48*e ? (accent+2)%4 : -1,
   skipRide:random()<.35+.65*e};
}
function headBeat(feel,beat,swing){
 if(feel.two)return beat%2 ? [] : [{offset:0,length:[1.85,1.63,1.78,1.54][feel.line]}];
 if(feel.pickup===beat)
   return [{offset:0,length:swing*.87},{offset:swing,length:(1-swing)*.78}];
 return [{offset:0,length:.88}];
}
// Two-bar walks. Each pair leads to the next chord from above or below.
const walks=tune?.walks ?? [
 [[41,43,44,45,46,50,48,42],[41,45,48,47,46,44,43,40],[41,48,51,45,46,41,44,42]],
 [[41,45,48,40,41,43,44,45],[41,43,45,42,41,48,51,47],[41,48,45,40,41,45,48,47]],
 [[46,48,49,50,47,50,44,42],[46,41,44,46,47,44,41,40],[46,50,53,48,47,41,44,42]],
 [[41,43,45,44,45,48,50,42],[41,45,48,46,45,52,50,44],[41,48,45,44,45,43,50,42]],
 [[43,45,46,47,48,46,45,42],[43,46,50,49,48,43,45,40],[43,50,53,49,48,52,46,42]],
 [[41,45,50,44,43,46,48,40],[41,48,50,42,43,50,48,42],[41,45,38,42,43,46,40,42]]
];
function themeWalk(bar,feel,beat,swing){
 const pair=Math.floor(bar.bar/2);
 const line=walks[pair][feel.walk];
 const i=4*(bar.bar%2)+beat;
 const pitch=line[i];
 const main={pitch,offset:0,length:.91,amp:beat===0 ? .29 : .245};
 if(i!==feel.skipAt)return [main];
 const target=line[i+1] ?? chord((bar.bar+1)%12,0,bar.resolve)[1];
 const grace=target+(pitch<target?-1:1);
 main.length=swing*.83;
 if(feel.ghost)return [main,{pitch,offset:swing,length:.095,amp:.085}];
 return [main,{pitch:grace===pitch?target*2-pitch:grace,offset:swing,length:(1-swing)*.8,amp:.18}];
}
const api={soloBacking,themeWalk,beatCount,headFeel,headBeat,bassSoloBeat,countBeats,soloLines,soloNotes,makePlan,detectCount,chord,chords};
if(typeof module!=="undefined" && !tune)module.exports={...api,forTune:data=>session({sessionTune:data})};
if(!root.document)return api;
const band=root.SessionBand;
const practice=root.SessionPractice;
const styles={
 soft:{ride:.7,brush:true,fill:.25,space:.68},
 steady:{ride:1,brush:false,fill:.55,space:.86},
 push:{ride:1.15,brush:false,fill:.9,space:.98}
};
let style=styles.steady;
const $=id=>document.getElementById(id),rand=n=>Math.floor(Math.random()*n);
const labels={head:"THEME IN",piano:"YOUR SOLO",bass:"BASS SOLO",pianoTrade:"YOUR 4 BARS",drumTrade:"DRUM 4 BARS",out:"THEME OUT"};
let ctx,bassBus,drumBus,noise,stream,analyser,raf,timer,run=0,voices=new Set(),ui=[],active=false;
const cells=chords.map((c,i)=>{const x=document.createElement("div");x.innerHTML="<small>"+(i+1)+"</small><span>"+chord(i,0,false,"head")[0]+"</span>";$("chart").append(x);return x;});
let screenLock=null;
async function keepScreenOn(token,retry=true){
 const label=$("screenStatus");
 const unavailable="画面の自動ロックを防げません。画面が消えると演奏が止まります。";
 try{
   const lock=await navigator.wakeLock.request("screen");
   if(!active || token!==run){
     await lock.release();
     return;
   }
   if(lock.released)throw Error();
   screenLock=lock;
   label.textContent="演奏中は画面の自動ロックを防いでいます";
   label.hidden=false;
   lock.addEventListener("release",()=>{
     if(screenLock!==lock)return;
     screenLock=null;
     label.hidden=true;
     if(!active || token!==run || document.hidden)return;
     if(retry)keepScreenOn(token,false);
     else {label.textContent=unavailable;label.hidden=false;}
   },{once:true});
 }catch{
   if(active && token===run){
     label.textContent=unavailable;
     label.hidden=false;
   }
 }
}
function releaseScreen(){
 const lock=screenLock;
 screenLock=null;
 $("screenStatus").hidden=true;
 if(lock)lock.release().catch(()=>{});
}
function state(on){active=on;
 if(!on)releaseScreen();
 $("respond").disabled=on;$("flex").disabled=on;$("voice").disabled=on;$("manual").disabled=on;$("stop").disabled=!on;document.querySelectorAll(".controls input,.controls select").forEach(x=>x.disabled=on);}
function status(title,detail){$("phase").textContent=title;$("detail").textContent=detail;}
function micOff(){if(raf)cancelAnimationFrame(raf);raf=0;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;analyser=null;}
function stop(message="停止しました"){$("compGuide").hidden=true;run++;micOff();clearInterval(timer);timer=null;voices.forEach(s=>{try{s.stop();}catch{}});voices.clear();ui=[];state(false);cells.forEach((x,i)=>{x.classList.remove("on");x.querySelector("span").textContent=chord(i,0,false,"head")[0];});document.querySelectorAll(".beats span").forEach(x=>x.classList.remove("on"));status(message,"もう一度開始できます。");}
async function audio(){if(!ctx){const AC=root.AudioContext||root.webkitAudioContext;if(!AC)throw Error("Web Audio非対応のブラウザです。");ctx=new AC();bassBus=ctx.createGain();drumBus=ctx.createGain();const comp=ctx.createDynamicsCompressor();bassBus.connect(comp);drumBus.connect(comp);comp.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}await ctx.resume();volumes();}
function volumes(){if(ctx){bassBus.gain.setTargetAtTime(+$("bassVol").value/100,ctx.currentTime,.025);drumBus.gain.setTargetAtTime(+$("drumVol").value/100,ctx.currentTime,.025);}}
function track(s,t,d){voices.add(s);s.onended=()=>voices.delete(s);if(s.buffer)s.start(t,Math.random()*s.buffer.duration);else s.start(t);s.stop(t+d);}
function osc(t,d,f,amp,bus,type="sine",endFreq=f){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(endFreq,t+d*.8);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);track(o,t,d+.01);}
function hiss(t,d,f,amp,type="highpass",bus=drumBus){const s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;s.loop=true;filter.type=type;filter.frequency.value=f;s.connect(filter);filter.connect(g);g.connect(bus);g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);track(s,t,d+.01);}
function bassNote(t,m,d,amp=.27){
 const key=Math.max(36,Math.round(m/3)*3);
 if(band.sound(ctx,bassBus,voices,key,t,amp*1.35,d,2**((m-key)/12)))return;
 const f=440*2**((m-69)/12);
 const level=amp*(.93+Math.random()*.12);
 // A plucked string loses upper partials faster than its fundamental.
 [1,.65,.33,.17,.09,.045].forEach((weight,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain();
   const hz=f*(i+1)*(1+.00015*i*i);
   o.frequency.setValueAtTime(hz*1.015,t);
   o.frequency.exponentialRampToValueAtTime(hz,t+.04);
   g.gain.setValueAtTime(0,t);
   g.gain.linearRampToValueAtTime(level*weight,t+.008);
   g.gain.exponentialRampToValueAtTime(level*weight*Math.exp(-d*(2.4+i*2)),t+d);
   g.gain.exponentialRampToValueAtTime(.00001,t+d+.045);
   o.connect(g);g.connect(bassBus);track(o,t,d+.05);
 });
 hiss(t,.045,1150,level*.19,"bandpass",bassBus);
}
function ride(t,a=.07){
 a*=style.ride;
 if(band.sound(ctx,drumBus,voices,a>.1?"bell":"ride",t,a*1.45,0,.985+Math.random()*.03))return;

 const v=a*(.85+Math.random()*.3);
 hiss(t,.55,5700,v*.68);
 [2311,3431,4679,6193,8237].forEach((f,i)=>osc(t,.65-i*.08,f,v*.065,drumBus));
}
function hat(t,a=.08){
 if(band.sound(ctx,drumBus,voices,"hat",t,a*1.25,0,.985+Math.random()*.03))return;
 hiss(t,.055,7800,a);}
function snare(t,a=.10){
 if(band.sound(ctx,drumBus,voices,style.brush || a<.06?"soft":"snare",t,a*1.6,0,.985+Math.random()*.03))return;
 hiss(t,.22,2100,a,"bandpass");hiss(t,.13,4900,a*.55);osc(t,.09,185,a*.65,drumBus,"triangle");}
function kick(t,a=.065){
 if(band.sound(ctx,drumBus,voices,"kick",t,a*2,0,.985+Math.random()*.03))return;
 osc(t,.14,100,a,drumBus,"sine",45);}
function near(m,target){while(m-target>6)m-=12;while(target-m>6)m+=12;return Math.max(36,Math.min(64,m));}
function playHead(t,sec,b,beat,swing,feel,c,following,prev,nextBar){
 const jitter=()=>Math.min(.009,sec*.024)*(Math.random()*2-1);
 const down=b.bar===0 && beat===0;
 const turn=b.bar===11 && beat===3;
 const lift=beat===3 && feel.two && nextBar?.walking;
 const drop=turn && (nextBar?.role==="bass" || (b.role==="head" && nextBar?.role==="piano"));
 const fill=!drop && !b.resolve && b.bar%4===3 && beat===3 &&
   Math.random()<style.fill*(feel.two ? .3 : feel.energy===undefined ? 1 : .25+feel.energy);
 const pulse=down?t:t+jitter();
 if(beat%2)hat(pulse+jitter(),feel.two ? .072 : .09);
 if(feel.two){
   if(beat%2===0)ride(pulse,.047);
   if(beat===0 || (beat===2 && feel.drums===1))kick(pulse,.04);
   if([1,3,0,-1][feel.drums]===beat)snare(t+sec*swing,.032);
 }else if(b.role==="piano"){
   const e=feel.energy;
   ride(pulse,(beat%2 ? .075 : .062)+.024*e+(down ? .02 : 0));
   if(!drop && beat%2 && (beat===3 || feel.skipRide))ride(t+sec*swing+jitter(),.035+.024*e);
   if(beat===0)kick(pulse,.043+.016*e);
   if(!fill && beat===feel.snareAt)snare(t+sec*swing,.038+.042*e);
   if(!fill && beat===feel.kickAt)kick(t+sec*swing,.035+.03*e);
 }else{
   ride(pulse,down ? .115 : beat%2 ? .085 : .068);
   if(!drop && beat%2 && (feel.drums!==2 || beat===3))ride(t+sec*swing+jitter(),.052);
   if(beat===0 || (beat===2 && feel.drums===3))kick(pulse,.055);
   if([0,2,1,-1][feel.drums]===beat)snare(t+sec*swing,.06);
 }
 if(lift){
   snare(t+sec/3,.048);
   snare(t+sec*2/3,.095);
 }else if(fill){
   if(rand(2))snare(t+sec/3,.052);
   snare(t+sec*2/3,.085);
 }
 if(b.role==="head" || b.role==="out"){
   for(const note of themeWalk(b,feel,beat,swing)){
     const at=t+sec*note.offset+(down?0:jitter());
     bassNote(at,note.pitch,sec*note.length*style.space,note.amp);
     prev=note.pitch;
   }
   return prev;
 }
 for(const note of headBeat(feel,beat,swing)){
   let pitch=c[1];
   const change=beat===2 && chord(b.bar,0)[1]!==c[1];
   if(feel.two){
     if(beat===2 && !change)pitch+=c[2][[2,2,1,0][feel.line]];
   }else if(note.offset){
     // Lead into the next chord, or add a light octave skip inside a chord.
     pitch=following[1]!==c[1] ? following[1]+(prev<following[1]?-1:1)
       : prev+(prev<45?12:-12);
   }else if(beat===3 && feel.pickup!==3){
     pitch=following[1]+[1,-1,-1,1][feel.line];
   }else if(!change){
     const degrees=[[0,1,2,3],[0,2,1,0],[0,3,2,1],[0,1,2,2]];
     pitch+=c[2][degrees[feel.line][beat]];
   }
   if(note.offset && following[1]===c[1]){
     if(pitch<36)pitch=prev+12;
     bassNote(t+sec*note.offset+jitter(),pitch,sec*note.length,.15);
     continue;
   }
   prev=near(pitch,Math.max(42,prev));
   if(prev>52)prev-=12;
   const onset=down?t:t+sec*note.offset+jitter();
   bassNote(onset,prev,sec*note.length*(style.space+Math.random()*.045),note.offset ? .19 : beat===0 ? .29 : .245);
 }
 return prev;
}
function read(){
 const p=+$("piano").value;
 const b=$("bass").value==="random"?1+rand(Math.max(1,Math.min(3,p-1))):+$("bass").value;
 const trade=$("trade").value;
 const ending=$("ending").value==="random"?(rand(2)?"root":"quarters"):$("ending").value;
 const entry=$("entry").value;
 const direct=entry==="pianoTrade";
 const piano=entry==="bass"?Math.max(4,b+1):p;
 const plan=makePlan(direct?2:piano,direct?1:b,trade==="listen"?trade:+trade,ending);
 const bars=plan.slice(plan.findIndex(x=>x.role===entry));
 practice.arrange(bars,$("space").value);
 return {bars,ending,swing:+$("swing").value,flex:$("flex").checked};
}
function show(bar,beat,count){
 const guide=$("compGuide");
 guide.hidden=!$("guide").checked || $("hide").checked || bar?.role!=="bass";
 if(!guide.hidden){
   const harmony=chord(bar.bar,beat,bar.resolve,bar.role);
   guide.textContent=practice.comp(harmony)+(bar.bar%2===0?"　短く添える":"　余白を聴く");
 }
 const hidden=$("hide").checked;const closing=!hidden && bar?.role==="out" && bar.chorus===bar.total;cells.forEach((x,i)=>{x.classList.toggle("on",!hidden&&bar&&i===bar.bar);x.querySelector("span").textContent=closing && i>=10 ? (i===10 || !tune ? tonic[0]:"—") : chord(i,0,!hidden && bar?.resolve,hidden ? "head" : bar?.role ?? "head")[0];});document.querySelectorAll(".beats span").forEach((x,i)=>x.classList.toggle("on",!hidden&&i===beat));if(!bar){status("COUNT IN",String(count));return;}status(hidden?"SESSION":labels[bar.role],hidden?"耳でフォームを追う":beat===bar.finalBeat?"2/2 chorus · "+(bar.bar+1)+"小節目 "+(beat+1)+(tune?"拍目裏":"拍目")+" · "+tonic[0]:(beatCount(bar)?beatCount(bar)+"ビート · ":"")+(bar.byEar?"":bar.chorus+"/"+bar.total+" chorus · ")+(bar.bar+1)+"/12 bar · "+(beat+1)+" beat");$("stage").dataset.role=hidden?"session":bar.role==="drumTrade"?"drum":bar.role;}
const attacks=[];
function listenToPiano(token){
 const samples=new Float32Array(analyser.fftSize);
 let envelope=0,last=-1;
 attacks.length=0;
 function poll(){
   if(token!==run || !analyser)return;
   analyser.getFloatTimeDomainData(samples);
   let energy=0;
   for(const x of samples)energy+=x*x;
   const level=Math.sqrt(energy/samples.length), now=ctx.currentTime;
   if(level>Math.max(.003+.025*(1-$("sensitivity").value/100),envelope*1.65) && now-last>.085){
     attacks.push(now);
     if(attacks.length>128)attacks.shift();
     last=now;
   }
   envelope=Math.max(level,envelope*.86);
   raf=requestAnimationFrame(poll);
 }
 poll();
}
function play(config,bpm,start,countIn){let next=start,n=-countIn,prev=rootNote,phraseStart=0,feel,answer=[],variant=rand(band.patterns);const base=60/bpm,{bars,ending,swing}=config;const final=bars[bars.length-1];const end=(bars.length-1)*4+final.finalBeat;ui=[];let remaining=0;
 if(!countIn)status("READY","演奏開始");
 const firstWalks=[],beatTimes=[];
 let phraseKind=0;
 function tick(){
  if(countIn && ctx.currentTime<start){
    const seconds=Math.ceil(start-ctx.currentTime);
    if(seconds!==remaining){
      remaining=seconds;
      status("準備",seconds+"秒後にカウントイン");
    }
  }
  while(n<=end&&next<ctx.currentTime+.13){
   const t=next,sec=practice.seconds(base,n,config.flex);
   if(n>=0)beatTimes[n]=t;
   if(n<0){
     const i=countBeats.indexOf(n+countIn);
     if(i>=0){
       if(i<2)ride(t,.11);else hat(t,.11);
       ui.push({t,b:null,beat:countBeats[i]%4,count:["ワーン","ツー","ワン","ツー","スリー","フォー"][i]});
     }
   }
   else if(n===end){
     const hit=t+(tune ? swing*sec : 0);
     const sustain=tune ? sec*(1-swing) : sec*.85;
     bassNote(hit,rootNote,sustain);
     ride(hit,.14);
     kick(hit,.12);
     ui.push({t:hit,b:final,beat:final.finalBeat},{t:hit+3,done:true});
   }
   else {
    const index=Math.floor(n/4),b=bars[index],beat=n%4,c=chord(b.bar,beat,b.resolve,b.role),nbar=bars[index+1];
    const last=beat===3,following=last&&nbar?chord(nbar.bar,0,nbar.resolve,nbar.role):chord(b.bar,(beat+1)%4,b.resolve,b.role);
    if(tune && b===final){
      bassNote(t,rootNote,sec*1.35,.23);
      ride(t,.045);
    }else if(!tune && b.role==="out" && b.chorus===b.total && b.bar>=10){
      const line=b.bar===10 ? [41,45,48,45] : [41,48];
      bassNote(t,line[beat],sec*.75,.26);
      ride(t,.06);
      if(beat%2)hat(t,.065);
    }else if(b.space){
      if(beat===0 && (b.space==="stop" || b.firstHit)){
        bassNote(t,c[1],sec*.48,.32);kick(t,.09);ride(t,.11);
      }
    }else if(beatCount(b) || b.backing==="band"){
      if(beat===0 && b.bar%2===0){
        feel=headFeel(b);
        if(b.role==="head" || b.role==="out"){
          const pair=b.bar/2;
          if(b.chorus===1)firstWalks[pair]=rand(3);
          feel.walk=b.chorus===1 ? firstWalks[pair] : (firstWalks[pair]+1+rand(2))%3;
          feel.skipAt=Math.random()<(b.chorus===1 ? .46 : .75) ? [1,3,5,6,7][rand(5)] : -1;
          feel.ghost=rand(3)===0;
        }
      }
      if(beat===0 && b.walking){
        feel=soloBacking(b,feel);
        if($("respond").checked){
          const count=attacks.filter(at=>at>=beatTimes[n-4] && at<t).length;
          feel=practice.react(feel,count,b);
        }
      }
      prev=playHead(t,sec,b,beat,swing,feel,c,following,prev,nbar);
    }
    else if(b.role==="drumTrade"){
      const local=b.bar%4*4+beat;
      if(local===0){
        variant=(variant+1+rand(band.patterns-1))%band.patterns;
        const heard=$("respond").checked?band.quote(attacks,beatTimes[n-16],base,swing):[];
        answer=band.trade(heard,variant,swing,b.cue);
      }
      if(beat%2 && !(b.cue==="return" && local>=12))hat(t,.05);
      for(const hit of answer.filter(x=>x.beat===local)){
        const at=t+sec*hit.offset;
        if(!band.sound(ctx,drumBus,voices,hit.voice,at,hit.level,b.cue==="return" && local===12 ? sec*.78 : 0,.98+Math.random()*.04))
          (hit.voice==="kick"?kick:hit.voice==="ride"?ride:snare)(at,hit.level*.65);
      }
    }
    else if(b.backing==="hat" && beat%2)hat(t,.075);
    else if(b.role==="bass"){
      // Give the bass room, then bring the ride back for the handoff.
      const returning=b.chorus===b.total && b.bar>=10;
      if(beat%2)hat(t,.057);
      if(returning || beat%2===0)ride(t,returning ? .062 : .034);
      if(returning && beat%2 && !b.resolve)ride(t+sec*swing,.038);
    }

    if(b.role==="bass"){
     if(b.bar%4===0 && beat===0){
       phraseStart=rand(soloLines.length);
       phraseKind=rand(4);
     }
     const line=soloLines[phraseStart];
     const walking=b.chorus===b.total && b.bar>=10;
     const notes=bassSoloBeat(b,beat,line,swing,ending);
     const kind=(phraseKind+Math.floor(b.bar%4/2))%4;
     for(const note of walking?notes:practice.phrase(kind,notes)){
       const grace=!walking && note.length>.8 && rand(4)===0;
       const at=t+sec*note.offset;
       const lead=grace?Math.min(.075,sec*.14):0;
       if(grace)bassNote(at,note.pitch-1,lead*.75,.16);
       bassNote(at+lead,note.pitch,sec*note.length-lead,note.offset ? .27 : .32);
     }
    }
    ui.push({t,b,beat});
   }
   n++;next+=sec;
  }
  while(ui.length&&ui[0].t<=ctx.currentTime){const item=ui.shift();if(item.done){
    stop("SESSION COMPLETE");
    const rounds=bars.filter(x=>x.cue && x.bar===11);
    if(rounds.length)$("detail").textContent=rounds.map(x=>x.chorus+"周目："+(x.cue==="return"?"テーマへ":"続行")).join("　");
    return;
   }show(item.b,item.beat,item.count);}
 }
 timer=setInterval(tick,25);tick();
}
function startCountIn(config,bpm){
 play(config,bpm,ctx.currentTime+2,8);
}
async function begin(voice){if(active)return;let token=++run;state(true);try{const config=read();
 style=styles[$("style").value] || Object.values(styles)[rand(3)];let bpm=+$("bpm").value;if(!Number.isFinite(bpm)||bpm<60||bpm>220)throw Error("BPMは60〜220で設定してください。");status("準備中","伴奏を読み込んでいます");
 keepScreenOn(token);
 await audio();
 await Promise.race([band.load(ctx),new Promise(resolve=>setTimeout(resolve,3500))]);
 if(token!==run)return;
 const respond=$("respond").checked;
 if(!voice && !respond){startCountIn(config,bpm);return;}
 if(!navigator.mediaDevices?.getUserMedia)throw Error("マイクにはHTTPSまたはlocalhostが必要です。");
 status("LISTENING","マイクを許可してください。");
 const incoming=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false}});if(token!==run){incoming.getTracks().forEach(t=>t.stop());return;}stream=incoming;
 analyser=ctx.createAnalyser();analyser.fftSize=512;ctx.createMediaStreamSource(stream).connect(analyser);if(!voice){listenToPiano(token);startCountIn(config,bpm);return;}
 const data=new Float32Array(analyser.fftSize);let quietSince=null,times=[],last=-10,armed=true,base=.005;const waitStart=ctx.currentTime;
 function listen(){if(token!==run)return;const now=ctx.currentTime;if(now-waitStart>45){stop("掛け声の待機時間が終了しました");return;}
 analyser.getFloatTimeDomainData(data);let rms=0;for(const x of data)rms+=x*x;rms=Math.sqrt(rms/data.length);const threshold=Math.max(.009,base*3)*(.45+1.1*(1-(+$("sensitivity").value/100)));
 if(rms<threshold*.65){quietSince??=now;if(now-quietSince>.045)armed=true;base=base*.98+rms*.02;}else quietSince=null;
 if(armed&&rms>threshold&&now-last>.20){armed=false;if(now-last>2.3)times=[];last=now;times.push(now);times=times.slice(-6);const match=detectCount(times);
 if(match){if(respond)listenToPiano(token);else micOff();$("bpm").value=Math.round(match.bpm);play(config,match.bpm,Math.max(ctx.currentTime+.06,match.downbeat),0);return;}
 status("LISTENING","掛け声を検出："+times.length+" / 6（2拍・2拍・1拍・1拍・1拍）");}
 raf=requestAnimationFrame(listen);}
 listen();
 }catch(e){if(token===run)stop(e.message||"開始できませんでした");}}
$("space").onchange=()=>{$("spaceHelp").hidden=$("space").value==="off";};
$("space").onchange();
$("trade").onchange=()=>{$("cueHelp").hidden=$("trade").value!=="listen";};
$("trade").onchange();
$("voice").onclick=()=>begin(true);$("manual").onclick=()=>begin(false);$("stop").onclick=()=>stop();$("bassVol").oninput=volumes;$("drumVol").oninput=volumes;
document.addEventListener("visibilitychange",()=>{if(document.hidden&&active)stop("画面が非表示になったため停止");});
root.addEventListener("pagehide",()=>{if(active)stop();});
})(typeof window!=="undefined"?window:globalThis);