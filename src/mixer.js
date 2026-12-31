
// One transport for the supplied score, with two decks for fades and loop points.
// All automation uses AudioContext time, including the two-second loop splice.
const musicLibrary={
 "trial": {
  "title": "Opening act",
  "length": 32.51,
  "loop": null,
  "gain": 0.708
 },
 "fall": {
  "title": "Omega",
  "length": 93,
  "loop": [
   29.5,
   88
  ],
  "gain": 0.62
 },
 "jailer": {
  "title": "Resonance",
  "length": 244.98,
  "loop": [
   104.98,
   239.38
  ],
  "gain": 0.47
 },
 "vorgath": {
  "title": "Song Of The Forge",
  "length": 165.72,
  "loop": [
   75.39,
   160.12
  ],
  "gain": 0.483
 },
 "ilveth": {
  "title": "A Dragon’s Lullaby (2023 Remaster)",
  "length": 146.4,
  "loop": [
   55.9,
   140.8
  ],
  "gain": 0.468
 },
 "malkor": {
  "title": "Venom",
  "length": 61.79,
  "loop": [
   24.19,
   56.19
  ],
  "gain": 0.489
 },
 "host": {
  "title": "Fate and Fortune",
  "length": 70.9,
  "loop": [
   19.57,
   65.3
  ],
  "gain": 0.471
 },
 "auriel": {
  "title": "Uprising",
  "length": 112.57,
  "loop": [
   24.7,
   106.97
  ],
  "gain": 0.477
 },
 "accord": {
  "title": "Eyes In The Void",
  "length": 217.83,
  "loop": [
   77.92,
   212.23
  ],
  "gain": 0.45
 },
 "unbound": {
  "title": "Ignis",
  "length": 79.92,
  "loop": [
   20.4,
   74.32
  ],
  "gain": 0.57
 },
 "rest": {
  "title": "And Then We Rest",
  "length": 280.14,
  "loop": null,
  "gain": 0.707
 },
 "hearth": {
  "title": "Opening act",
  "length": 78,
  "loop": [
   4.3,
   73
  ],
  "gain": 0.52
 },
 "vale": {
  "title": "Opening act",
  "length": 103,
  "loop": [
   10.42,
   97
  ],
  "gain": 0.57
 },
 "spire": {
  "title": "Uprising",
  "length": 67,
  "loop": [
   4.7,
   62
  ],
  "gain": 0.52
 },
 "march": {
  "title": "Omega",
  "length": 98,
  "loop": [
   6.25,
   93
  ],
  "gain": 0.46
 }
};
const entrances=['jailer','vorgath','ilveth','malkor','host','auriel','accord'];
const musicURL=id=>'audio/'+id+'.mp3';
// A single music director owns the three media elements. A new recording
// takes over only once playing. The third element keeps the next cue warm.
let ctx,master,sceneBus,musicBus,effectsBus,roomBus,ambienceBus,bankReady=false;
let bed='',currentDeck=null,decks=[],voices=[],held=false,silenced=false,transportFault=false;
let warnUntil=0,rage=false,holdTimer=0,quietReason='',hotSpeech=-1;
const returnPoints={},streamsReady=new Set(),loops={},layers=new Map();
const fightScore=['fall','march','jailer','vorgath','march','spire','host'];
const travelScore=['hearth','spire','vale','hearth','spire','vale','hearth'];
const specialScore=['trial','rest'];
// Seek past quiet leader before bringing up the fader. These offsets
// apply to first play only. Loop points remain in source time.
// Enter on the rising phrase for the Court and the fuller passage before
// the garden. Keep the same recording rolling into the fight and credits.
const cueIn={accord:39.35,rest:65.36,fall:1.19,jailer:1.16,trial:.65,host:.18,vorgath:1.37};
let preloadTask=null,shortBank,reflections=[];
function meter(value){
 overture.progress(value);
 const bar=$('progress');bar.value=cl(value);bar.style.setProperty('--fill',100*cl(value)+'%')
}
function bytesOf(encoded){
 let raw=atob(encoded),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return bytes
}
function weldRoom(buffer,decoder){
 // Overlap the tail with the beginning before repeating the loop at a
 // precise frame boundary. Never play the MP3 encoder padding in a loop.
 let sr=buffer.sampleRate,skip=Math.round(sr*.24),n=buffer.length-2*skip,k=Math.round(sr*1.36);
 let out=decoder.createBuffer(2,n-k,sr);
 for(let c=0;c<2;c++){
  let src=buffer.getChannelData(c),dest=out.getChannelData(c);
  dest.set(src.subarray(skip+k,skip+n));
  for(let i=0;i<k;i++){
   let w=i*PI/(2*k),j=dest.length-k+i;
   dest[j]=dest[j]*cos(w)+src[skip+i]*sin(w)
  }
 }
 return out
}
async function prepareBank(){
 let C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 const decoder=new C(2,128,32000);
 let pcm=new Int16Array(bytesOf(recordings.pcm).buffer);recordings.pcm=null;
 shortBank=decoder.createBuffer(1,pcm.length,32000);let data=shortBank.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=pcm[i]/32768;
 await Promise.all(Object.entries(recordings.loops).map(async ([k,a])=>{
   let buf=await decoder.decodeAudioData(bytesOf(a).buffer);
   loops[k]=weldRoom(buf,decoder);delete recordings.loops[k]
 }));
 bankReady=true
}
async function preloadAudio(){
 const queue=Object.keys(musicLibrary),total=queue.length+Object.keys(recordings.loops).length;let done=0;
 const bump=n=>{done+=n;if(overture.covered)meter(.25+.75*done/total)};
 preloadTask=prepareBank().then(()=>bump(Object.keys(loops).length)).catch(e=>console.error('Sound bank',e));
 // In the portable build each music file is embedded in the document.
 const local=!!document.getElementById('music-hearth');
 async function worker(){
  while(queue.length){
   const id=queue.shift();
   try{
    if(local){musicURL(id);await new Promise(r=>setTimeout(r,0))}
    else{
     const res=await fetch(musicURL(id),{headers:{Range:'bytes=0-16383'}});
     if(!res.ok)throw Error('HTTP '+res.status);
     if(res.status===206)await res.arrayBuffer();else await res.body?.cancel()
    }
    streamsReady.add(id)
   }catch(e){console.warn('Music header',id,e.message)}
   bump(1)
  }
 }
 await Promise.all([preloadTask,worker(),worker(),worker()])
}
function easeGain(param,to,seconds=.045){
 if(param._goal===to)return;param._goal=to;
 param.setTargetAtTime(to,ctx.currentTime,seconds)
}
function fadeGain(param,to,sec){
 const now=ctx.currentTime,from=param.value;param._goal=undefined;
 param.cancelScheduledValues(now);param.setValueAtTime(from,now);
 if(!sec){param.setValueAtTime(to,now);return}
 for(let i=1;i<=24;i++){
  let f=i/24,a=to>from?sin(PI*f*.5):1-cos(PI*f*.5);
  param.linearRampToValueAtTime(mix(from,to,a),now+f*sec)
 }
}
function bus(node,gain=1){
 const g=ctx.createGain();g.gain.value=gain;g.connect(node);return g
}
function audioStart(){
 if(!ctx){
  let Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return;
  ctx=new Engine({latencyHint:'interactive'});
  const limit=ctx.createDynamicsCompressor(),ceiling=ctx.createWaveShaper();
  limit.threshold.value=-6;limit.knee.value=4;limit.ratio.value=17;limit.attack.value=.002;limit.release.value=.13;
  ceiling.curve=Float32Array.from({length:8193},(_,i)=>{
   let x=i/4096-1,a=abs(x);
   return a<=.7?x:Math.sign(x)*(.7+.17*Math.tanh((a-.7)/.17))
  });
  ceiling.oversample='2x';limit.connect(ceiling).connect(ctx.destination);
  master=bus(limit,opts.sound*.009);sceneBus=bus(master,1);
  musicBus=bus(sceneBus,opts.music*.01);effectsBus=bus(sceneBus,opts.sfx*.01);
  ambienceBus=bus(effectsBus,1);
  roomBus=ctx.createGain();roomBus.gain.value=.15;
  for(let i=0;i<3;i++){
   let echo=ctx.createDelay(1),tone=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),feedback=ctx.createGain();
   tone.type='lowpass';tone.frequency.value=3300;pan.pan.value=[-.74,.66,.02][i];
   feedback.gain.value=.24;echo.delayTime.value=.05+i*.026;
   roomBus.connect(echo);echo.connect(tone);tone.connect(pan).connect(effectsBus);
   tone.connect(feedback).connect(echo);reflections.push({echo,tone,feedback})
  }
  decks=[0,1,2].map(i=>{
   let el=new Audio(),level=bus(musicBus,0);el.preload='auto';el.playsInline=true;el.setAttribute('playsinline','');
   ctx.createMediaElementSource(el).connect(level);
   return {el,level,id:'',serial:0,until:0,ready:false,playing:false}
  });
  if(/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1){
   for(let d of decks){d.el.src=musicURL('hearth');d.el.play().catch(()=>{});d.el.pause()}
  }
  setInterval(pumpMusic,55);
  if(opts.sound)$('soundlabel').textContent='Sound on';
 }
 if(!held&&ctx.state!=='running')ctx.resume().catch(()=>{});
 if(!held&&mode==='menu')syncSound()
}
function applyMix(){
 if(!ctx)return;
 easeGain(master.gain,opts.sound*.009,.012);easeGain(effectsBus.gain,opts.sfx*.01,.024);
 const caption=mode==='ending'?+$('last').style.opacity>.03:judgment()?!!verses[cinema.verse]?.[2]:dialog?.t>0&&!cinema;
 const warn=ctx.currentTime<warnUntil,shout=ctx.currentTime<hotSpeech;
 let db=(mode==='dead'?-6:mode==='menu'?-1.1:mode==='credits'?0:cinema||mode==='ending'?-1.2:stage===0?-.7:0);
 db+=caption?-2.7:0;db+=warn?-3.6:shout?-2.4:0;db+=selector?-4:0;db+=rage?1.28:0;
 if(mode==='ending'&&bed==='rest')db+=1.9;
 if(level===6&&bed==='accord'&&cinema?.type==='lord')db+=2.25;
 let amount=opts.music*.0145*10**(db/20);
 easeGain(musicBus.gain,amount,amount<musicBus.gain.value?.037:.32);
 easeGain(ambienceBus.gain,shout||warn?.34:stage===2&&!cinema?.41:cinema?.49:.6,.19)
}
function stopDeck(d){
 d.serial++;d.el.onplaying=d.el.onended=d.el.onerror=null;d.el.pause();d.until=0;d.playing=d.ready=false;
 fadeGain(d.level.gain,0,0)
}
function prepare(d,id,time=0){
 if(d.id!==id){d.id=id;d.el.src=musicURL(id);d.el.preload='auto'}
 if(Math.abs(d.el.currentTime-time)>.012)d.el.currentTime=time
}
function fadeOut(d,sec){
 if(!d?.playing)return;
 fadeGain(d.level.gain,0,sec);d.until=ctx.currentTime+sec
}
function runDeck(d){
 const stamp=d.serial;
 d.el.play().catch(err=>{
  if(stamp!==d.serial||held||!d.playing||err.name==='AbortError')return;
  transportFault=true;
  if(err.name==='NotAllowedError'){
   const retry=()=>{if(stamp===d.serial&&d.playing&&!held)runDeck(d)};
   document.addEventListener('pointerdown',retry,{once:true})
  }else console.warn('Music stream',d.id,err.message)
 })
}
function rememberCue(d){
 if(!d?.ready||!musicLibrary[d.id].loop)return;
 const [a,b]=musicLibrary[d.id].loop;
 returnPoints[d.id]=d.el.currentTime>=b-.75?a:d.el.currentTime
}
function spareDeck(id){
 return decks.find(d=>!d.playing&&d.id===id)||decks.find(d=>!d.playing)||
  decks.filter(d=>d!==currentDeck).sort((a,b)=>a.level.gain.value-b.level.gain.value)[0]
}
function stream(id,sec,offset=0,splice=false){
 const d=spareDeck(id);
 if(!splice)rememberCue(currentDeck);
 if(currentDeck&&!currentDeck.ready)stopDeck(currentDeck);
 stopDeck(d);prepare(d,id,offset);currentDeck=d;bed=id;
 d.playing=true;d.started=ctx.currentTime;d.retried=false;
 const serial=d.serial;
 d.el.onplaying=()=>{
  if(d.serial!==serial||currentDeck!==d||!d.playing||d.ready)return;
  d.ready=true;transportFault=false;
  for(let old of decks)if(old!==d&&old.playing&&(!old.until||old.until>ctx.currentTime+sec))fadeOut(old,sec);
  fadeGain(d.level.gain,musicLibrary[id].gain,sec)
 };
 d.el.onerror=()=>{if(d.serial===serial&&d.playing)transportFault=true};
 runDeck(d)
}
function selectMusic(id){
 if(id===bed&&currentDeck?.playing)return;
 let prev=bed;
 if(!id){
  rememberCue(currentDeck);
  for(let d of decks)if(d.playing)fadeOut(d,.47);
  currentDeck=null;bed='';return
 }
 const revived=decks.find(d=>d.id===id&&d.playing&&d.ready&&d.until&&!d.el.ended);
 if(revived&&!specialScore.includes(id)&&!judgment()){
  rememberCue(currentDeck);
  for(let d of decks)if(d!==revived&&d.playing)fadeOut(d,.74);
  revived.until=0;currentDeck=revived;bed=id;fadeGain(revived.level.gain,musicLibrary[id].gain,.84);return
 }
 let fromStart=specialScore.includes(id)||id==='fall'&&judgment();
 const pos=(!fromStart&&returnPoints[id])||cueIn[id]||0;
 let fadeTime=!prev?1.04:id==='unbound'?1.32:directing()?1.52:1.94;
 stream(id,fadeTime,pos)
}
function pumpMusic(){
 if(!ctx||held||ctx.state!=='running')return;
 for(let d of decks)if(d.until&&ctx.currentTime>=d.until)stopDeck(d);
 const d=currentDeck;
 if(!d||silenced||d.until)return;
 if(d.el.error||!d.ready&&ctx.currentTime-d.started>4){
  if(!d.retried){
   d.retried=true;d.started=ctx.currentTime;let p=d.el.currentTime;
   d.el.load();if(p>0)d.el.currentTime=p;runDeck(d)
  }
  return
 }
 const loop=musicLibrary[d.id].loop;
 if(!loop)return;
 let delta=d.el.currentTime-loop[1];
 if(delta>=-5){
  let spare=spareDeck(d.id);
  if(!spare.playing&&spare.id!==d.id)prepare(spare,d.id,loop[0])
 }
 if(delta>=0||d.el.ended)stream(d.id,2.1,loop[0]+cl(delta,0,1.2),true)
}
function freezeSound(on){
 if(!ctx||held===on)return;
 held=on;clearTimeout(holdTimer);
 if(on){
  fadeGain(sceneBus.gain,0,.062);
  const sleep=()=>{if(!held)return;for(let d of decks)if(d.playing)d.el.pause();ctx.suspend().catch(()=>{})};
  if(document.hidden)sleep();else holdTimer=setTimeout(sleep,77)
 }else{
  ctx.resume().catch(()=>{});
  for(let d of decks)if(d.playing&&d.el.paused)runDeck(d);
  fadeGain(sceneBus.gain,silenced?0:1,.12)
 }
}
function cleanSound(){
 if(!ctx)return;
 freezeSound(false);warnUntil=0;hotSpeech=-1;rage=false;
 if(!silenced)fadeGain(sceneBus.gain,1,.14);
 for(let v of voices.slice())retire(v)
}
function scoreFor(){
 if(mode==='menu')return 'hearth';
 if(mode==='credits')return 'rest';
 if(mode==='ending')return ending>=shockAt?'rest':bed||'accord';
 if(judgment())return cinema.t<29.1?'trial':'fall';
 if(cinema?.type==='fall')return 'fall';
 if(forge||vale)return 'vale';
 if(explore)return travelScore[level];
 if(cinema?.type==='lord'&&level===6)return 'accord';
 if(cinema?.type==='lord'&&cinema.t<cinema.reveal)return bed||fightScore[level];
 if(stage===1||stage===2)return level===6&&foes.some(e=>e.lastGod)?'unbound':entrances[level];
 if(stage===4)return bed||'unbound';
 if(stage===3||stage===6)return level>=4?'spire':'hearth';
 return fightScore[level]
}
function syncSound(){
 if(!ctx)return;
 if(document.hidden||mode==='pause'){freezeSound(true);return}
 if(mode==='loading')return;
 freezeSound(false);
 const trial=judgment();
 const hush=trial&&cinema.t>=29.10&&cinema.t<32.35?'sentence':'';
 if(trial&&cinema.t>28.33&&cinema.t<29.1&&!cinema.quiet){
  cinema.quiet=true;fadeGain(sceneBus.gain,0,29.10-cinema.t)
 }
 if(hush!==quietReason){
  quietReason=hush;silenced=!!hush;
  if(silenced){
   fadeGain(sceneBus.gain,0,.012);selectMusic('');
   for(let v of voices.slice())retire(v)
  }else fadeGain(sceneBus.gain,1,.45)
 }
 if(mode!=='dead'&&!silenced){
  const id=scoreFor();selectMusic(id);
  rage=level!==6&&stage===2&&mode==='play'&&foes.some(e=>e.boss&&e.fury)
 }
 let next=cinema?.type==='lord'?entrances[level]:trial&&cinema.t>=21&&cinema.t<32.35?'fall':
   level===6&&mode==='play'&&stage===2?(bed==='unbound'?'rest':bed==='accord'&&foes.filter(e=>e.boss).length<=2?'unbound':''):
   mode==='ending'&&ending<shockAt?'rest':'';
 if(next&&bed!==next){
  const spare=spareDeck(next);
  if(!spare.playing&&spare.id!==next)prepare(spare,next,cueIn[next]||0)
 }
 roomMix();applyMix();
 for(let v of voices)if(v.at)spatial(v)
}

// Five stereo fields, combined differently at each location. A source outlives
// a cut only for its fade. Footsteps and attacks use the separate mono bank.
const spaces={
 menu:[.052,.23,.105,3700,{cave:.39,flame:.21}],
 prison:[.038,.3,.16,3550,{cave:.44,flame:.12}],
 foundry:[.082,.48,.19,5900,{works:.41,flame:.36,cave:.11}],
 garden:[.089,.2,.07,3100,{wind:.27,trees:.16,cave:.11}],
 throne:[.134,.52,.17,4000,{cave:.29,flame:.42,wind:.15}],
 climb:[.115,.18,.06,4900,{wind:.55,cave:.14}],
 city:[.127,.27,.108,6000,{wind:.25,trees:.09,cave:.17}],
 court:[.177,.38,.129,5650,{cave:.26,wind:.19}],
 forge:[.055,.25,.12,4100,{flame:.48,works:.19}],
 vale:[.076,.15,.047,5100,{trees:.43,wind:.074}],
 ruin:[.135,.34,.15,3700,{flame:.48,wind:.34,cave:.27}]
};
let activeRoom='';
const realms=['prison','foundry','garden','throne','climb','city','court'];
function roomFor(){
 if(mode==='menu')return 'menu';
 if(mode==='credits')return 'vale';
 if(mode==='ending')return inGarden?'vale':ending>=shockAt?'ruin':'court';
 if(judgment())return cinema.t<19.12?'vale':'court';
 return forge?'forge':vale?'vale':realms[level]
}
function roomMix(){
 if(!bankReady||!ctx||mode==='loading')return;
 const name=roomFor();
 if(name===activeRoom)return;
 activeRoom=name;
 const [delay,fb,wet,hz,levels]=spaces[name];
 easeGain(roomBus.gain,wet,.19);
 reflections.forEach(({echo,feedback,tone},i)=>{
  easeGain(feedback.gain,fb*[1,.85,.72][i],.18);
  easeGain(echo.delayTime,delay*[.72,1.136,1.583][i],.34);
  easeGain(tone.frequency,hz,.19)
 })
 for(const [k,b] of Object.entries(loops)){
  // Take the edge off continuous wind without changing the score or combat cues.
  const trim=k==='wind'?.66:k==='cave'?.75:k==='trees'?.82:1;
  const amount=(levels[k]||0)*trim;
  let a=layers.get(k);
  if(!a&&amount>0){
   const src=ctx.createBufferSource(),g=bus(ambienceBus,0);
   src.buffer=b;src.loop=true;src.connect(g);src.start(0,(ctx.currentTime*.77)%b.duration);
   a={src,g};layers.set(k,a)
  }
  if(!a)continue;
  if(a.amt===amount)continue;
  a.amt=amount;clearTimeout(a.cut);
  fadeGain(a.g.gain,amount,1.82);
  if(amount===0)a.cut=setTimeout(()=>{if(a.amt===0){a.src.stop();a.g.disconnect();layers.delete(k)}},1920)
 }
}
const familyLast={},lastSlice={};
const fxVol={rifle:.46,maw:.74,blade:.46,chain:.42,stone:.22,wood:.2,metal:.2,grass:.275,grit:.17,water:.22,steel:.3,body:.54,voice:.34,growl:.39,cry:.38,wound:.36,dragon:.59,roar:.64,wing:.32,quake:.39,thunder:.53};
const fxGroup={voice:'throat',wound:'throat',growl:'throat',cry:'throat',dragon:'boss',roar:'boss',rifle:'guns',maw:'guns',stone:'feet',metal:'feet',grit:'feet',water:'feet',grass:'feet',wood:'feet',body:'hit',steel:'hit'};
function spatial(v,instant=false){
 if(!cam?.eye||!v.at)return;
 const q=v.at.p||v.at,d=sub(q,cam.eye),r=len(d),side=dot(d,cam.b[0])/max(.32,r);
 const near=v.priority?14:v.boss?9.5:6.7,att=1/(1+(r/near)**1.55);
 let cut=mix(14800,1020,cl((r-1.9)/25)**.64);
 let blocked=r>2.5&&v.at.p&&ctx.currentTime>v.checkAt;
 if(blocked){v.hidden=!clear(cam.eye,add(q,U,1));v.checkAt=ctx.currentTime+.17}
 function write(p,val){if(instant)p.value=val;else easeGain(p,val,.041)}
 write(v.pan.pan,cl(side*.86,-.91,.91));write(v.low.frequency,v.hidden?min(2200,cut):cut);
 write(v.volume.gain,v.amp*(v.priority?.37+.63*att:att)*(v.hidden?.57:1))
}
function retire(v){
 const i=voices.indexOf(v);if(i<0)return;voices.splice(i,1);
 fadeGain(v.volume.gain,0,.016);v.src.stop(ctx.currentTime+.019)
}
function sample(key,where=null,weight=1,rate=1,options={}){
 if(!ctx||held||!shortBank||!opts.sfx||!opts.sound||silenced||mode==='menu'||mode==='credits'||mode==='loading')return;
 if(key==='water'&&!(mode==='play'&&vale&&explore&&!cinema&&!where))return;
 const picks=recordings.slices[key],t=ctx.currentTime;
 if(!picks)return;
 const group=options.group||fxGroup[key]||key,cap=({throat:3,feet:3,hit:4,boss:2,guns:5})[group]||3;
 const gap=options.gap??({throat:.21,hit:.047,feet:.063,boss:.42,quake:.19})[group]??.028;
 const tag=options.tag||group;
 if(t-(familyLast[tag]??-10)<gap)return;
 if(voices.length>=26&&!options.priority)return;
 familyLast[tag]=t;
 let index=options.take??floor(Math.random()*picks.length);
 if(options.take==null&&index===lastSlice[key])index=(index+1)%picks.length;
 index%=picks.length;lastSlice[key]=index;
 let same=voices.filter(v=>v.group===group);
 if(same.length>=cap)retire(same.find(v=>!v.priority)||same[0]);
 const src=ctx.createBufferSource(),g=ctx.createGain(),amount=fxVol[key]*weight*(.951+.085*Math.random());
 let v={src,key,group,at:where,amp:amount,volume:g,checkAt:-1,boss:!!where?.boss,priority:!!options.priority};
 if(v.priority)hotSpeech=max(hotSpeech,t+min(2.3,picks[index][1]));
 src.buffer=shortBank;src.playbackRate.value=rate*2**((Math.random()-.5)*.082);
 let end=src.connect(g);g.gain.value=amount;
 if(where){
  v.low=ctx.createBiquadFilter();v.low.Q.value=.63;v.pan=ctx.createStereoPanner();
  end=end.connect(v.low).connect(v.pan);spatial(v,true)
 }else if(options.pan){
  const pan=ctx.createStereoPanner();pan.pan.value=options.pan;end=end.connect(pan)
 }
 end.connect(effectsBus);end.connect(roomBus);
 const [offset,dur]=picks[index];
 voices.push(v);
 src.onended=()=>{let i=voices.indexOf(v);if(i>=0)voices.splice(i,1);src.disconnect();end.disconnect()};
 src.start(t,offset,dur);
 return v
}
function sound(k,source=null,weight=1,role=''){
 if(!ctx||mode!=='play'||cinema)return;
 let key=k==='gun'?(gun===1?'rifle':'maw'):k;
 sample(key,source,weight*(source?.91:1),source?.89:1,{gap:k==='gun'?0:.04,tag:source?'hostile'+k:k})
}
function footContact(q,sprint,impact=0){
 if(!ctx||cinema)return;
 const material=contactType(q);
 const [key,gain,rate]=({marble:['stone',1,1.11],stone:['stone',1,.91],grate:['metal',1.13,.86],grass:['grass',.87,1],cloth:['grass',.51,.81],timber:['wood',1.13,.91],gravel:['grit',.94,1],scree:['grit',.87,.85],water:['water',1.11,.91]})[material]||['stone',1,1];
 sample(key,null,gain*(impact?1.54:sprint?1.13:.85),rate*(impact?.79:sprint?1.07:1),{pan:floor(player.walk/PI)%2?.072:-.072});
 if(impact>0)sample('body',null,.43,.77,{tag:'landing'})
}
function enemyPain(e,d,force){
 if(!ctx||cinema||!d)return;
 const dies=e.hp<=0,weight=(e.boss?1.14:1)*cl(d/160+.45,.48,1.35);
 sample(e.shield||e.holy?'steel':'body',e,weight,force>3?.79:1);
 if(e.boss&&dies){
  if(level!==6||foes.some(f=>f!==e&&f.alive&&f.boss))bossVoice(e,'death');
  sample('quake',e,1.25,.89,{tag:'falling'});
  return
 }
 if(e.boss||!dies&&d<38&&force<3)return;
 const t=ctx.currentTime;
 if(t<(e.nextCry||0)&&!dies)return;e.nextCry=t+1.24;
 sample(e.holy?'voice':'wound',e,dies?1.3:.78,e.holy?.91:dies?.79:.94);
 if(dies&&e.holy)sample('wing',e,.66,1.35)
}
function bossVoice(e,event){
 if(!ctx)return;
 const c=event==='reveal'||event==='change',p=c?null:e;
 const [key,pitch]=[['roar',.87],['dragon',.69],['cry',.93],['roar',.64],['voice',.78],['voice',.91],['dragon',.77]][level];
 const v=event==='death'?.78:event==='change'?.91:event==='warn'?1.15:1;
 if(event==='warn'){
  if(ctx.currentTime<(e.voiceTime||0))return;e.voiceTime=ctx.currentTime+4.25;
  sample(level===2?'cry':e.holy?'voice':'growl',p,.99,v*.83,{group:'bossWarn',tag:'bossWarn',priority:true});return
 }
 sample(key,p,(c?.82:1.1)*(key==='voice'?1.39:1),pitch*v,{priority:true,group:'boss',take:key==='roar'?(event==='change'?1:event==='death'?2:0):key==='voice'?(level===4?5:4):0});
 if(level>=4)sample('wing',p,c?1.13:.74,.76)
}
function announceCast(e){
 if(!ctx)return;
 if(e.round%2===0||e.fury)bossVoice(e,'warn');
 else sample(e.holy?'wing':level===0?'chain':'growl',e,1.1,.93,{priority:true})
}
function resolveCast(e,type,target){
 if(!ctx)return;
 if(type==='hook'||type==='slash')return;
 if(['wave','sundering','rain','roots'].includes(type))sample('quake',type==='rain'?target:e,1.2,type==='sundering'?.79:1.17);
 else sample(e.holy?'wing':'blade',e,1.12,type==='rush'?.8:1.23)
}
function cueFilm(c,prev){
 if(!ctx)return;
 let crossed=t=>prev<t&&c.t>=t;
 if(c.type==='trial'){
  if(crossed(19.12))sample('wing',null,.61,.87);
  if(crossed(28.62))sample('blade',null,.66,1.24);
  if(crossed(32.35))sample('voice',null,1.02,.79,{take:5,priority:true});
  if(crossed(36.72))sample('chain',null,.88,.79);
  if(crossed(38.12)||crossed(39.37))sample('wing',null,1.07,.68);
  if(crossed(42.03))sample('stone',null,.84,.67);
  return
 }
 if(c.type==='fall'){if(crossed(2.32))sample('quake',null,.91,1.04);return}
 if(c.type==='ascend'){
  if(crossed(.26))sample('thunder',null,.68,.89);
  if(crossed(1.74))bossVoice(null,'change');return
 }
 if(level===0&&(crossed(.38)||crossed(1.19)||crossed(2.86)))sample('chain',null,.96,.69);
 if(level===0&&(crossed(2.23)||crossed(3.32)))sample('stone',null,1.66,.53);
 if(level===3&&crossed(1.21))sample('quake',null,.71,.83);
 if(crossed(c.reveal)){
  if(level===1||level===3)sample('quake',null,.91,level===1?.92:.73);
  if(level===4||level===6)sample('thunder',null,.73,1.09);
  if(level===5)sample('steel',null,.93,.87)
 }
 if(crossed([2.38,3.17,3.26,4.66,2.28,3.4,18.21][level]))bossVoice(null,'reveal')
}
function cueRuin(prev){
 if(!ctx)return;
 const crossed=t=>prev<t&&ending>=t;
 if(crossed(.68))sample('thunder',null,.85,.86);
 if(crossed(shockAt))sample('quake',null,1.02,.72);
 if(crossed(4.73))sample('stone',null,.83,.85);
 if(crossed(5.64))sample('steel',null,.69,.87);
 if(crossed(6.01))sample('body',null,.98,.74);
 if(crossed(7.07))sample('stone',null,1.16,.78);
 if(crossed(8.75))sample('body',null,.71,.66);
 if(crossed(18.83))sample('wing',null,.61,.81)
}


