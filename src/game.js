
let touchMove=null,drag=null,screenName='menu',previous='menu',pending=null,hold=false,lastT=0,muteKeep=60,cacheHud={},lastChapter=0;
const coarse=matchMedia('(pointer:coarse)').matches;
if(coarse||innerWidth<550)$('skip').textContent='Tap to skip';
const by=(id,v)=>{if(cacheHud[id]!==v){cacheHud[id]=v;$(id).innerHTML=v}};
function showChapter(){if(vale){by('chapter','<small>FREE EXPLORATION</small>Nyra’s Vale');$('chapter').style.opacity=1;return}by('chapter','<small>'+ (forge?'SANCTUARY':'CHAPTER  '+roman[level])+'</small>'+(forge?'The Ashen Forge':chapters[level]));$('chapter').style.opacity=1}
function updateHud(){
 let p=player,visible=opts.hud&&!selector;arenaUI(opts.hud);for(let name of ['region','life','weapon','guide','skills','cross','boss','mark'])$(name).hidden=!visible;
 let m=stage===0?'Defeat the hunters  ·  '+foes.length+' left':stage===1?'Face the lord':stage===2?'Defeat '+lords[level]:stage===3?'Enter the burning ring':'';
 if(explore)m="Explore freely  ·  N for next chapter";
 if(challenge)m='Boss duel';
 if(forge)m=(armor<archive*10?'Temper armour at the anvil':'Rest or continue through the ring');
 if(stage===0&&!forge&&!explore&&!challenge)m=level===0&&available<2?(available?'Take another soul for the Cinder Maw':'Kill a hunter and collect its soul'):'Wave '+waveNo+' / 2   ·   '+foes.length+' remaining';
 if(vale)m=seedCount()+' / 7   ·   '+(awakened===127?'Return to the arch':'Restore with E');
 if(flow.rest>0)m=waveNo===1?'Reinforcements approaching':'Arena cleared';
 by('zone',vale?'NYRA’S VALE':forge?'ASHEN FORGE':roman[level]+'  /  '+chapters[level]);by('mission',m);
 by('score',Math.ceil(p.hp)+' HP   '+(flow.guard&&!forge?'+'+flow.guard+' Guard   ':'')+'·   '+essence+' Essence');$('hp').style.width=100*p.hp/healthCap()+'%';$('st').style.width=p.str+'%';
 
 by('weaponName',forge?'Memories':armory[gun]);by('stock',forge?archive+'  /  7':firearmHeld()?countText(gun)+(stores[gun].clip===0&&!stores[gun].spare?'  ·  EMPTY':''):gun===3?'Returning ring':gun===0?'Broken shackle':'Black steel');
 $('boss').hidden=!(stage===1||stage===2)||!visible;
 if(stage===1||stage===2){
  by('lord',lords[level]);by('tell',duelLabel());
  $('bosslife').style.width=(stage===1?100:100*foes.reduce((a,e)=>a+(e.boss?max(0,e.hp):0),0)/max(1,duelHP))+'%';
  let casting=foes.find(e=>e.cast);
  $('timer').hidden=!casting;
  if(casting)$('timer').firstChild.style.transform='scaleX('+(1-casting.cast.left/casting.cast.time)+')'
 }
 $('chapter').style.opacity=flow.score||flow.award?0:cl((3.47-sceneTime)*1.4);
 for(let id of ['chapter','notice','action'])$(id).hidden=!visible||id==='chapter'&&(stage!==0||prizeTime>0||titleTime>0);
 $('mark').style.opacity=cl(impact*10);
 $('action').classList.toggle('finish',prompt==='Finish');
 if(flow.award||flow.rest){
  $('notice').hidden=true;
  if(prizeTime>0&&prizeTime<1.1)$('prize').hidden=true
 }
 if(flow.award)$('chapter').hidden=true;
 $('notice').style.opacity=cl(titleTime*2);by('action',prompt?((coarse||matchMedia('(pointer:coarse)').matches)?'Use  ·  ':'[ E ]   ')+prompt:'');
 let words=dialog&&dialog.t>0&&!selector; $('caption').hidden=!words||explore&&!visible;
 if(words){by('caption','<small>'+dialog.who+'</small>“'+dialog.line+'”');$('caption').style.opacity=cl(dialog.t*2)}
 let guide=(!document.pointerLockElement&&!coarse?'Drag to look  ·  Z to attack  ·  P pause':sceneTime<10&&level===0&&!forge?'WASD move  ·  Click strike  ·  C dodge  ·  Esc pause':'');
 if((explore||challenge)&&sceneTime>5)guide='';
 if(!coarse&&!forge&&!vale&&available&&sceneTime<13)guide='Tab  ·  Weapon wheel     /     1-5  ·  Equip';
 if(firearmHeld()&&!vale&&sceneTime<16)guide='Right click to zoom   ·   R to reload   ·   X for alternate fire';
 if(forge)guide='E  ·  Interact';
 if(!document.pointerLockElement&&!coarse&&!forge&&!explore&&sceneTime>13)guide='Drag to look   ·   Z to fire   ·   B to zoom   ·   P pause';
 if(vale)guide=bookOpen?'WASD to walk   ·   Drag to look   ·   [  ] to turn pages':'L for lore   ·   Hold Space to glide   ·   H hides HUD';
 if(stage===4||stage===6||stage===3&&!forge||prompt||flow.award)guide='';
 by('guide',guide);
 let abilities=[];for(let [n,key,cool,desc] of [[1,'Q',p.pull,'Pull'],[2,'F',p.cinder,'Fire'],[3,'C',p.dodge,'Dash'],[4,'Space',0,'Wings'],[6,'G',p.heal,'Light']])if(unlocked(n))abilities.push(key+' '+(cool>0?cool.toFixed(1):desc));
 by('skills',guide||forge?'':abilities.join('  '));
 $('book').hidden=!vale||!visible;
 if(vale&&bookOpen)for(let id of ['life','weapon','rack','skills','region','chapter'])$(id).hidden=true;
 reticle(visible)
}
function settingsSave(){try{localStorage.setItem('ash_opts_3',JSON.stringify(opts))}catch{}
 $('volume').style.display=opts.sound?'':'none';$('soundlabel').textContent=opts.sound?(ctx?'Sound on':'Start audio'):'Muted';applyMix();if(screenName==='settings'){let f=$('sheet').querySelector('[data-master]');if(f){f.value=opts.sound;f.nextElementSibling.textContent=opts.sound}}}
function button(text,fn,parent,className=''){
 let el=document.createElement('button');el.type='button';el.textContent=text;el.className=className;el.onclick=fn;parent.append(el);return el
}
function panel(name){
 screenName=name;let home=name==='menu',el=$('sheet'),outer=$('over');
 outer.hidden=false;outer.classList.toggle('panel',!home);$('home').hidden=!home;el.hidden=home;$('hud').hidden=true;el.replaceChildren();el.scrollTop=0;
 let back=()=>panel(previous),backbtn=()=>button('Back',back,el,'link'),header=(a,b)=>el.innerHTML='<h2>'+a+'</h2><h1>'+b+'</h1>';
 if(home){
 cleanSound();
 bookOpen=false;resetFilm();resetBreak();closeWheel(false);resetDuel();challenge=false;vale=false;mode='menu';previous='menu';raw=true;fade=hurt=0;mask=0;stage=0;forge=false;level=0;player={p:ground(0,15)};foes=[];particles=[];drops=[];shots=[];rings=[];waves=[];bolts=[];flash=[0,0,0,0];if(variantLast!==0){place();variantLast=0}
 let n=$('mainnav');n.replaceChildren();let data=readSave();
 if(data)button('Continue',()=>resumeSave(data),n);
 button(data?'New game':'Begin descent',()=>data?panel('intro'):newRun(0),n);
 button('Arena duels',()=>panel('duels'),n);button('Chapters',()=>panel('chapters'),n);button('Wander the Vale',()=>newRun(7,true),n);
 button('Controls',()=>panel('controls'),n);button('Settings',()=>panel('settings'),n);button('Credits',()=>startCredits(false),n);
 }else if(name==='intro'){
 header('Prologue   ·   The Ashen Accord','The fall of Seraveth');
 el.innerHTML+='<p>Start again with Seraveth and Nyra in the ember gardens. This replaces your campaign checkpoint. The opening depicts violence and loss. Press Space to skip it.</p>';
 let n=document.createElement('nav');el.append(n);button('Begin descent',()=>newRun(0),n);button('Back',back,n)
 }else if(name==='pause'||name==='dead'){
 previous=name;header(vale?'Nyra’s Vale':forge?'The Ashen Forge':chapters[level],name==='dead'?'You have fallen':'Paused');
 let n=document.createElement('nav');el.append(n);
 if(name==='pause'){
  button('Resume',play,n);
  if(!challenge&&!explore)button('Gifts & secrets',()=>panel('gifts'),n)
 }
 button(challenge?'Retry duel':vale?'Return to the trail':'Restart chapter',()=>{audioStart();lock();transition(vale?7:level,false)},n);
 if(name==='pause'){button('Controls',()=>panel('controls'),n);button('Settings',()=>panel('settings'),n)}
 button('Main menu',()=>panel('menu'),n)
 }else if(name==='won'){
 previous='menu';header(lords[level],'Victory');
 let n=document.createElement('nav');el.append(n);
 if(level<6)button('Next duel',()=>newRun(level+1,false,true),n);
 button('Fight again',()=>newRun(level,false,true),n);
 button('Chapters',()=>panel('chapters'),n);button('Main menu',()=>panel('menu'),n)
 }else if(name==='duels'){
 header('All weapons unlocked','Arena duels');lords.forEach((lord,i)=>button(lord,()=>newRun(i,false,true),el,'row'));backbtn()
 }else if(name==='chapters'){
 header('The road through Hell and Heaven','Chapters');
 button('Prologue   /   The sentence',previewTrial,el,'row');
 chapters.forEach((a,i)=>{let b=button('',()=>{pending=i;panel('visit')},el,'row');b.innerHTML='<em>'+roman[i]+'</em><div style="flex:1">'+a+'</div><span>'+armory[grant[i]]+'</span>'});
 button('Epilogue   /   The last ember',previewEnd,el,'row');backbtn()
 }else if(name==='visit'){
 header('Chapter '+roman[pending],chapters[pending]);el.innerHTML+='<p>Campaign chapters replace your checkpoint. Duels and free exploration give you every weapon and leave your checkpoint intact.</p>';let n=document.createElement('nav');el.append(n);button('Start chapter',()=>newRun(pending),n);button('Boss duel',()=>newRun(pending,false,true),n);button('Explore without combat',()=>newRun(pending,true),n);button('Back',()=>panel('chapters'),n)
 }else if(name==='controls'){
 header('The Unnamed','Controls');
 let rows=[['Move  /  Sprint','W A S D  /  Shift'],['Look','Mouse or arrow keys'],['Fire  /  Zoom','Left  /  Hold right   ·   Z  /  B'],['Reload  /  Heavy attack','R  /  X'],['Vale lore  /  Turn pages','L  /  [  ]'],['Change weapon','1-5   /   Scroll'],['Weapon wheel','Hold Tab + move mouse'],['Last weapon','V'],['Skip cinematic','Space'],['Dodge  /  Ember dash','C'],['Jump  /  Spread wings','Space  /  Hold Space'],['Finish  /  Remember  /  Use gate','E'],['Chain pull  /  Fire shot','Q  /  F'],['Restore with stolen light','G'],['Hide HUD  /  Pause','H  /  Esc or P']];
 for(let [a,b] of rows)el.innerHTML+='<div class="row">'+a+'<span>'+b+'</span></div>';
 el.innerHTML+='<p class="muted">Collect glowing essence for health, strength and ammunition. The first two souls unlock both guns. Each gun has a separate magazine and reserve. Press R to top up early. X fires a piercing round from the Repeater or a wide, high-recoil blast from the Maw. Press E near a marked hunter to finish them with any weapon equipped. Chain and sword strikes can also execute. Switch weapons, interrupt attacks and dodge just before impact for style. Clear a wave to gain a lasting gift or a guard that scales with your rank. Find a hidden ember lily in each arena to recover strength faster. Watch the ground during a wind-up. Step out of marked lanes, jump expanding rings and counter when a lord is exposed. The blue well restores health and ammo. The red well doubles damage. Use glowing floor vents to burn groups of enemies. Find the ember on the left to restore a memory and temper armour at the Forge.</p>';backbtn()
 }else if(name==='gifts'){
 previous='pause';header(petalCount()+' / 7   ·   Ember lilies','Gifts & secrets');
 el.innerHTML+='<p class="muted">Find the flowers growing along the outer paths. Each restores strength 10% faster. Clear the first wave of each chapter to keep its gift.</p>';
 for(let i=0;i<7;i++)el.innerHTML+='<div class="row gift">'+roman[i]+' &nbsp; '+(hasGift(i)?boons[i][0]:'Sealed')+'<span>'+(hasGift(i)?boons[i][1]:'')+(petals&(1<<i)?' &nbsp; ✧':'')+'</span></div>';backbtn()
 }else if(name==='settings'){
 header(hdr?'Linear HDR   ·   WebGL 2':'Standard range   ·   WebGL 2','Settings');
 let q=button('',()=>{opts.quality=(opts.quality+1)%4;settingsSave();label();render()},el,'row'),label=()=>q.innerHTML='Rendering quality <span>'+['Light','Balanced','High','Ultra'][opts.quality]+'</span>';label();
 for(let [key,title,lo,hi] of [['fov','Field of view',55,101],['exposure','Exposure',50,160],['gi','Indirect light',0,175],['rays','God rays',0,150],['clouds','Cloud cover',0,100],['motion','Camera motion',0,100],['sense','Look speed',25,205],['sound','Master',0,100],['music','Music',0,100],['sfx','SFX',0,100]]){
 let label=document.createElement('label');label.className='row';label.innerHTML='<strong>'+title+'</strong><input type="range" min="'+lo+'" max="'+hi+'" value="'+opts[key]+'"><span>'+opts[key]+'</span>';let slider=label.querySelector('input');if(key==='sound')slider.dataset.master='';slider.oninput=()=>{opts[key]=Number(slider.value);label.lastChild.textContent=slider.value;settingsSave();if(!raw)render()};el.append(label)}
 let h=button('',()=>{opts.hud=+!opts.hud;settingsSave();hudlabel()},el,'row'),hudlabel=()=>h.innerHTML='Show interface <span>'+(opts.hud?'On':'Off')+'</span>';hudlabel();
 let note=document.createElement('p');note.className='muted';note.textContent='Balanced and higher add water reflections and contact shadows. Music follows the story and boss fights. SFX controls blades, chains and gunfire.';el.append(note);backbtn()
 }}
function lock(){
 if(!bookOpen&&!coarse&&cv.requestPointerLock&&!document.pointerLockElement)try{cv.requestPointerLock()?.catch(()=>{})}catch{}
}
function unlock(){closeWheel(false);queuedStrike=null;keys={};mouse={};drag=null;touchMove=null;hold=false;if(document.pointerLockElement)document.exitPointerLock()}
function play(){mode='play';syncSound();raw=false;$('film').hidden=!cinema;$('over').hidden=true;$('hud').hidden=!!cinema;audioStart();lock();lastT=performance.now();updateHud()}
function pause(){if(mode!=='play')return;mode='pause';freezeSound(true);$('film').hidden=true;unlock();panel('pause')}
function transition(n,forgeNext,from=false){
 if(mode==='dead'||mode==='pause'){
  // Preserve a duel's musical position across retries, even after leaving the boss room.
  cleanSound(true);
 }
 if(ctx)rage=false;
 freezeSound(false);meter(.27);

 mode='loading';$('film').hidden=true;$('hud').hidden=$('over').hidden=true;$('loading').hidden=false;$('loading').style.opacity=1;
 keys={};mouse={};touchMove=null;
 setTimeout(()=>{resetFilm();setLevel(n,forgeNext,from);raw=false;mode='play';syncSound();meter(1);$('hud').hidden=!!cinema;render();$('loading').style.opacity=0;lastT=performance.now()},66)
}
function previewTrial(){
  $('loading').style.opacity=0;
  audioStart();mode='loading';$('over').hidden=true;raw=false;
  challenge=false;explore=true;setLevel(0);beginFilm('trial');
  mode='play';syncSound();render();lastT=performance.now()
 }
 function newRun(n,walking=false,duel=false){challenge=duel;explore=walking;gifts=petals=0;armor=archive=essence=mask=journey=seen=0;
 if(duel){armor=10*n;archive=n;mask=(1<<n)-1}audioStart();if(n!==7)lock();transition(n,false)}
function resumeSave(s){gifts=s.gifts||0;petals=s.petals||0;explore=challenge=false;({armor,archive,essence,gun,seen,journey}=s);mask=s.mask||0;available=s.available??grant[s.level];audioStart();lock();transition(s.level,s.forge,true)}
function look(x,y){if(mode!=='play'||cinema)return;if(selector){sweepWheel(x,y);return}let a=.00215*opts.sense*.01*(1-.12*sight);player.yaw+=x*a;player.pitch=cl(player.pitch-y*a,-1.532,1.49);player.sway=cl(player.sway+x*.004,-1,1)}
function press(k){
 if(mode==='credits'){leaveCredits();return}
 if(mode==='ending'){if(k==='Space'||k==='Escape')finishStory();return}
 if(mode==='play'&&cinema){if(k==='Space')skipFilm();else if(k==='KeyP'||k==='Escape')pause();return}
 if(k==='Escape'||k==='KeyP'){if(mode==='play')pause();else if(mode==='void')panel('menu');else if(mode==='pause'&&screenName==='pause')play();else if(screenName!=='menu'&&mode!=='ending'&&mode!=='loading')panel(previous);return}
 if(mode!=='play')return;
 if(flow.flourish&& !['KeyH','KeyX','KeyZ','KeyV','next'].includes(k)&&!k.startsWith('Digit'))return;
 if(k==='KeyX'||k==='KeyZ'){strike(k==='KeyX');return}
 if(vale&&k==='KeyL'){if(!opts.hud)opts.hud=1;toggleBook();updateHud();return}
 if(bookOpen&&k==='BracketLeft')readPage(bookIndex-1);
 if(bookOpen&&k==='BracketRight')readPage(bookIndex+1);
 if(bookOpen&&k==='KeyH')toggleBook(false);
 if(bookOpen&&['KeyQ','KeyF','KeyX','Tab','KeyV','KeyN'].includes(k))return;
 if(k==='Tab'){openWheel();return}if(selector&&!k.startsWith('Digit'))return;
 if(k==='KeyV')equip(previousGun);
 if(k==='KeyN'&&explore&&!vale)transition((level+1)%7,false);if(k==='KeyC')dodge();if(k==='KeyQ')pull();if(k==='KeyF')fireShot();if(k==='KeyR')reload();if(k==='KeyG')heal();if(k==='KeyE')interact();if(k==='Space')jump();if(k.startsWith('Digit'))equip(+k.slice(-1)-1);
 if(k==='next')equip(((swap?.next??swap?.to??gun)+1)%(available+1));
 if(k==='KeyH'){opts.hud=+!opts.hud;settingsSave();updateHud()}
}
for(let event of ['pointerdown','keydown','touchend'])addEventListener(event,e=>{if(!$('mute').contains(e.target))audioStart()},{capture:true,once:true});
addEventListener('keydown',e=>{if(mode==='play'||mode==='ending'||mode==='credits')e.preventDefault();const film=!!cinema||mode==='ending'||mode==='credits';if(!e.repeat)press(e.code);if(!film)keys[e.code]=true});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab'&&mode==='play')closeWheel(true)});
addEventListener('blur',()=>{keys={};mouse={};if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();freezeSound(true)}else{lastT=performance.now();syncSound()}});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===cv)hold=true;else if(hold&&mode==='play')pause()});
document.addEventListener('contextmenu',e=>e.preventDefault());
// Pointer events report only the first press and last release of a mouse
// chord. Mouse events report each button, including while pointer locked.
cv.addEventListener('mousedown',e=>{
 if(e.sourceCapabilities?.firesTouchEvents||mode!=='play'||cinema||bookOpen||e.button!==0&&e.button!==2)return;
 if(!document.pointerLockElement)lock();
 if(e.button===2)mouse.right=true;
 else if(!mouse.left){mouse.left=true;strike()}
});
addEventListener('mouseup',e=>{
 if(e.button===0)mouse.left=false;
 if(e.button===2)mouse.right=false
});
cv.addEventListener('pointerdown',e=>{
 if(mode==='credits'){e.preventDefault();leaveCredits();return}
 if(mode==='ending'){e.preventDefault();finishStory();return}
 if(mode!=='play')return;
 if(cinema){e.preventDefault();skipFilm();return}
 if(!document.pointerLockElement){drag=[e.clientX,e.clientY,e.pointerId];if(e.pointerType!=='mouse')cv.setPointerCapture?.(e.pointerId)}
});
addEventListener('pointerup',e=>{if(drag&&drag[2]===e.pointerId)drag=null});
addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')mouse={};drag=null});
addEventListener('mousemove',e=>{if((document.pointerLockElement===cv||selector&&!drag)&&abs(e.movementX)<700&&abs(e.movementY)<700)look(e.movementX,e.movementY)});
cv.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag[2]&&!document.pointerLockElement){let x=e.clientX-drag[0],y=e.clientY-drag[1];look(x*2.2,y*2.2);drag=[e.clientX,e.clientY,e.pointerId,true]}});
addEventListener('wheel',e=>{if(mode==='play'&&!cinema&&!bookOpen){e.preventDefault();let n=available+1;if(selector){selector.i=(selector.i+n+Math.sign(e.deltaY))%n;showWheel();return}equip(((swap?.next??swap?.to??gun)+Math.sign(e.deltaY)+n)%n)}},{passive:false});
for(let btn of document.querySelectorAll('[data-k]')){
 let k=btn.dataset.k;
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys[k]=true;press(k)};
 btn.onpointerup=btn.onpointercancel=()=>keys[k]=false
}
$('pad').onpointerdown=e=>{$('pad').setPointerCapture(e.pointerId);touchMove={x:0,y:0}};
$('pad').onpointermove=e=>{if(!touchMove)return;let q=$('pad').getBoundingClientRect(),x=cl((e.clientX-q.left-50)/32,-1,1),y=cl((e.clientY-q.top-50)/32,-1,1);touchMove={x,y};$('pad').firstChild.style.transform='translate('+x*30+'px,'+y*30+'px)'};
$('pad').onpointerup=$('pad').onpointercancel=()=>{touchMove=null;$('pad').firstChild.style.transform=''};
$('mute').onclick=()=>{if(!ctx&&opts.sound){audioStart();settingsSave();return}if(opts.sound){muteKeep=opts.sound;opts.sound=0}else opts.sound=muteKeep;audioStart();settingsSave()};
$('screen').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{$('screen').textContent='Use F11'}};
cv.onwebglcontextlost=e=>{e.preventDefault();$('error').style.display='grid';$('error').textContent='The browser paused the graphics device. Reload to resume from the chapter checkpoint.'};
let lastMenu=0;
// Keep the prologue clock with the music on slow devices. Still advance
// through every 16 ms simulation slice so an animation cue cannot be lost.
function filmStep(now,step){
 if(!currentDeck?.ready||held||silenced)return step;
 if(directing()){
  if(cinema.t<cinema.reveal||bed!==(cinema.type==='ascend'?'unbound':entrances[level]))return step;
  if(cinema.trackBase===undefined)cinema.trackBase=currentDeck.el.currentTime;
  let ahead=cinema.reveal+currentDeck.el.currentTime-(cinema.trackBase||0)-cinema.t;
  return ahead>.14?max(step,min(.25,ahead)):step
 }
 if(bed!=='trial'&&bed!=='fall')return step;
 let expected=judgment()?cinema.t-(bed==='fall'?32.35:0):cinema.t+17.35;
 let gap=currentDeck.el.currentTime-expected-(cueIn[bed]||0);
 if(gap>.125)return max(step,min(.33,gap));
 return step
}
function tick(now){
 let creditDelta=cl((now-lastT)*.001,0,.85);let dt=cl((now-lastT)*.001,.0001,.071);lastT=now;
 if(mode==='menu'&&!overture.covered&&!document.hidden&&now-lastMenu>31){let menuDt=cl((now-lastMenu)*.001,0,.08);clock+=menuDt;advect(menuDt);lastMenu=now;render()}
 else if(mode==='play'){
 if(cinema)dt=filmStep(now,min(.25,creditDelta));
 exitMatte=max(0,exitMatte-dt);if(selector)dt*=.135;else if(rupture>0)dt*=.48;clock+=dt;let t=dt;while(t>0&&mode==='play'){let delta=min(t,.0167);step(delta);t-=delta}render()
 }else if(mode==='ending'&&!document.hidden){dt=min(.25,creditDelta);clock+=dt;endFrame(dt)}
 else if(mode==='credits'&&!document.hidden){clock+=dt;creditsFrame(creditDelta)}
 syncSound();
 requestAnimationFrame(tick)
}
// The cinematic aperture is smaller than the canvas on phones.
$('credits').onclick=leaveCredits;

connectBook();settingsSave();meter(.08);mineral();cloudVolume();makeNeedles();place();panel('menu');render();meter(.25);
Promise.race([preloadAudio(),new Promise(done=>setTimeout(done,5200))]).then(()=>{
 if(mode!=='loading'){meter(1);$('loading').style.opacity=0;overture.ready()}
});
lastT=performance.now();requestAnimationFrame(tick);

