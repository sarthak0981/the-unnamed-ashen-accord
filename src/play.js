
const chapters=['The Pit of Arrival','The Bone Foundry','The Dead Gardens','The Black Throne','The Climb','The White City','The Court of White Silence'];
const roman=['I','II','III','IV','V','VI','VII'];
const lords=['The Jailer','Vorgath, the Smelter','Ilveth, Sister of Nyra','Malkor, King of Hell','The Host of Heaven','Auriel, the First Student','The Gods of the Accord'];
const awards=['Chain pull','Fire shot','Dash of embers','Black wings','Hellforged plate','Stolen light','Silence'];
const armory=['Chain of Exile','Spine Repeater','Cinder Maw','Halo Splitter','The Dawnblade'];
const memories=[
 'Heaven kept the light. Hell kept the fire. The gods forbade us to love across the Threshold.',
 'I was Seraveth, the Dawnblade. I stood guard on the bridge until a voice asked me who I was.',
 'Nyra grew flowers where nothing could live. She saved a seed for the world above.',
 'They brought us to the Court. I tried to scream when the blade fell. The gods kept my voice.',
 'Wings first. Then my face, my light, my name. Somewhere in the fall I heard her breathing.',
 'Auriel learned this guard from me. An open hand over the heart. An invitation to yield.',
 'Their invasion orders carry a date. The gods signed them before they ever put us on trial.'
];
const calls=[
 'Heaven took my wings. Hell sent its hunters. All I have left is the chain.',
 'This is where they forged our chains. Now I carry their furnace.',
 'Every tree here grew from her hands.',
 'A king with no throne left to lose. We have that in common.',
 'The Threshold. I used to guard this bridge.',
 'They knew me once. I taught them how to fight.',
 'No sound carries here without a god’s permission. This time, I decide.'
];
const challenges=['Both realms want you in chains. I only need one.','The marrow in that gun belongs to me.','You brought a blade to our garden, Seraveth. She was my sister.','Your gods promised me peace if I killed you. They were afraid of what you knew.','Close the Threshold. Let nothing cross.','Brother, please. You taught me to protect this city.','We needed war to claim Hell. Your love gave us the excuse. Her death broke the Accord.'];
const whispers=['I remember the first time you crossed the bridge without orders.','My garden is just beyond the furnaces. Is any of it left?','She was grieving, just like you.','You have wings again. You could fly anywhere.','You can still turn back.','Please, Seraveth. There will be nothing left to remember us.'];
let player,foes=[],drops=[],bolts=[],rings=[],waves=[],shots=[],keys={},mouse={},gun=0,armor=0,essence=0,archive=0,seen=0,stage=0,waitBoss=0,powerEarned=false,skillAnim=0,lash=null,attackTime=0,attackLen=1,freeze=0,shake=0,impact=0,warp=0,prompt='',dialog=null,titleTime=0,combat=0,finished=false,chapterStart=0,flashTime=0,shock=0,journey=0;
let explore=false,challenge=false,available=0;
const grant=[2,2,2,2,3,3,4];
function healthCap(){return 100+armor+(level>=5||level===4&&powerEarned?20:0)}
function save(){if(explore||challenge)return;try{localStorage.setItem('ash_run_5',JSON.stringify({level,gifts,petals,archive,essence,armor,forge,gun,seen,journey,mask,available}))}catch{}}
function readSave(){try{return JSON.parse(localStorage.getItem('ash_run_5')||localStorage.getItem('ash_run_4'))}catch{return null}}
function quote(who,line,t=5){dialog={who,line,t,max:t}}
function popup(msg,t=3){$('notice').innerText=msg;titleTime=t}
function unlocked(i){return i<=level||i===0||powerEarned&&i===level+1&&i!==5}
function ground(x,z){return [x,floorY(z,x),z]}
function setLevel(n,isForge=false,fromSave=false){
 bookOpen=false;valeHome=null;$('reader').hidden=true;$('loreKey').textContent='Read the lore    [ L ]';autoBook(true);
 vale=n===7&&explore;level=vale?2:n;forge=isForge;powerEarned=forge;stage=forge?3:0;waitBoss=0;
 if(!fromSave){available=challenge||explore?4:level===0&&!forge?0:grant[level];gun=challenge||explore?grant[level]:available}
 if(fromSave&&level>0){available=max(available,grant[level])}gun=cl(gun,0,available);
 resetDuel();swap=queuedStrike=stroke=null;brass=[];heavy=false;brisk=cycle=0;
 seen|=1<<level;player={p:ground(0,forge?10:14.85),yaw:0,pitch:.025,walk:0,moving:0,sway:0,kick:0,vy:0,vel:O,hp:healthCap(),str:100,inv:0,dash:0,pull:0,cinder:0,heal:0,hang:0,dodge:0,attack:0,landing:0};
 godFall=null;resetArms();foes=[];bolts=[];drops=[];rings=[];particles=[];waves=[];shots=[];sceneTime=0;attackTime=freeze=hurt=impact=skillAnim=flashTime=shake=combat=warp=shock=0;lash=null;dialog=null;titleTime=0;fade=.93;prompt='';flash=[0,0,0,0];finished=false;
 if(!fromSave||world.count===0||isForge||level!==0||memSpot[2]!==5)place();else if(variantLast!==0)place();
 variantLast=vale?8:forge?7:level;
 resetArena();resetFlow();
 if(vale){player.p=ground(pathX(16),16);player.pitch=.105;player.yaw=.153;gun=0}
 if(challenge){
  restock();player.p=ground(0,-2.1);player.pitch=.025;callLord()
 }
 else if(explore){stage=5;dialog=null;restock();player.str=100}else if(!forge){
 sortie();
 quote('The Unnamed',calls[level],5.6)
 }else{quote('Nyra',whispers[level],7);player.hp=healthCap()}
 if(!forge&&!explore&&!challenge&&!fromSave){if(level===0)beginFilm('trial');else if(level===4||level===6)announceGun(available,'Equipped')}
 save();if(challenge){$('chapter').style.opacity=0;sceneTime=4}else showChapter();updateHud()
}
let variantLast=0;
function spawn(x,z,boss=false,ranged=false,sub=0){
 const k=boss?[1.64,1.76,1.32,1.63,1.2,1.33,1.36][level]:ranged?.92:1;
 let hp=boss?[995,1670,1910,2430,955,3440,1450][level]:90+level*15+(waveNo>1?12:0);
 let start=resolve(ground(x,z),k*(boss?.435:.367));start[1]=walkingFloor(start);
 foes.push({serial:++stamp,p:start,vel:O,hp,max:hp,k,boss,ranged,holy:level>=4,phase:boss?sub*1.57:rnd()*T,move:0,yaw:PI,hit:0,slash:0,wind:0,tell:1,cool:(boss?.38:1)+sub*.46,alive:true,stun:0,balance:0,buckle:0,flinch:0,exposed:0,steady:0,kind:0,angle:0,turn:sub,awake:boss,sub,recover:0,arrive:0,cast:null,fury:false,breakTime:0,round:0,dying:0})
}
function victory(){
 if(level<6){
  flow.guard=0;
  let line=challenge?'Duel won':awards[level];
  medal('Victory    ·    '+ranks[flow.peak]+'   /   '+flow.score.toLocaleString('en-US')+' pts',line,challenge?lords[level]:['Q   Pull enemies close','F   Ignite a group','C   Dash through enemies','Hold Space to glide','Plate forged   +20 max health','G   Heal'][level],challenge?1.65:4.3);
 }
 if(challenge&&level<6){stage=6;bolts=[];waves=[];marks=[];waitBoss=1.67;dialog=null;titleTime=0;return}
 stage=3;powerEarned=true;bolts=[];waves=[];player.hp=min(healthCap(),player.hp+40);
 if(level===4)player.hp=min(healthCap(),player.hp+20);
 if(level===5)announceGun(4);if(level===3)announceGun(3);
 if(level<6){titleTime=0;quote('The Unnamed',['The broken chain obeys me now.','Fire moves beneath my skin.','Her last step left a trail of embers.','These wings cast no light.','The plate remembers every blow.','My light. My blade. Both are mine again.'][level],4.8)}
 else{quote('The Unnamed','You made a law of fear. There will be no one left to obey it.',6);stage=4;waitBoss=0}
}
function center(e){return add(e.p,U,e.k*1.27)}
function lightAt(p,s=9,c=[1,.25,.04],dur=.084){flash=[...p,s];flashTime=dur;tint=c}
function targetFoe(range=40,spread=.05,many=false){
 let a=[],r=cam.eye,d=cam.b[2];for(let e of foes){if(!e.alive||e.arrive>0||e.delayed>0||e.rise>0)continue;let q=center(e),delta=sub(q,r),l=len(delta),z=dot(delta,d);if(l>range||z<0)continue;
 let y=cl(r[1]+z*d[1],e.p[1]+.23*e.k,e.p[1]+1.87*e.k);q[1]=y;let off=len(sub(q,add(r,d,dot(sub(q,r),d))));
 if(off<.44*e.k+l*spread&&clear(r,q))a.push({e,q,l,off,head:y>e.p[1]+1.62*e.k})}
 a.sort((a,b)=>a.off+.047*a.l-b.off-.047*b.l);return many?a:a[0]
}
function wound(e,d,pos,force=1,kind='strike'){
 if(!e.alive||e.arrive>0||e.delayed>0||e.rise>0)return;
 if(overdrive)d*=2;
 if(e.boss){
  if(e.recover>0&&!e.travel)d*=1.41;
  else d*=e.cast?.58:.76;
  if(e.breakTime>0)d*=.28;
  if(!e.fury&&e.hp-d<=e.max*.5){e.phaseDue=true;d=max(0,e.hp-e.max*.5)}
 }
 const winding=e.wind>0||!!e.charge,shielded=e.shield>0;
 if(!e.boss)d=hunterHit(e,d,force,kind);
 e.hp-=d;enemyPain(e,d,force);e.hit=.144;impact=.13;combat=4;spatter(pos,e.holy,force,d>=45?13:6);
 e.vel=mul(norm(flat(sub(e.p,player.p))),e.boss?force*.31:force);
 contact(e,d,pos,force,kind,winding,shielded);
 if(!e.boss&&force>2.6&&!e.shield&&e.steady<=0){e.stun=max(e.stun,.29);e.wind=0;e.helping=null}
 if(!e.boss&&e.hp<=0)e.fell=kind;
 if(e.hp<=0){if(!e.boss&&level>=5&&stage===0)squad.fallen.unshift({p:e.p.slice()});if(level===6&&e.boss)godFall=center(e);breakApart(e,pos,force);e.alive=false;e.cast=null;freeze=max(freeze,e.boss?.114:.055);
 drops.push({p:at(e.p,0,.81),n:e.boss?3:1,age:0});shake=max(shake,.13)}
}
function hurtPlayer(n,from){
 if(mode!=='play')return;
 if(player.inv>0){if(player.dash>.085)evadeBonus();return}
 player.inv=.6-level*.023;player.hp=max(0,player.hp-absorbDamage(Math.ceil(n*(.88+level*.074))));shake=.29;hurt=1;combat=4;player.vel=add(player.vel,norm(flat(sub(player.p,from))),3.5);
 sample('body',null,n>=20?1.15:.87,.85,{tag:'self'});
 if(n>=16||!player.hp)sample('voice',null,.74,.84,{tag:'playerPain',gap:1.31,take:0});
 if(player.hp<=0){mode='dead';unlock();panel('dead')}
}
function strike(alt=false,held=false){
 if(forge||cinema||selector||stage===4||stage===6||mode!=='play')return;
 if(bookOpen)return;
 if(flow?.flourish){
  if(!held&&flow.flourish.t>.295)queuedStrike={alt,ttl:.31};
  return
 }
 if(loadJob){
  if(!held&&stores[gun].clip>=(alt?(gun===1?3:2):1))loadJob=null;
  else {if(!held)queuedStrike={alt,ttl:.24,loading:true};return}
 }
 if(swap||player.attack>0||freeze>.001){
  if(!held&&(swap||freeze>0||player.attack<.175))queuedStrike={alt,ttl:swap?.49:.19};
  return
 }
 if(alt&&player.str<23){if(!held)popup('Recover strength for a heavy strike',1);return}
 if(held&&queuedStrike)return;
 let cost=alt?(gun===1?3:2):1;
 if(firearmHeld()){
  let a=stores[gun];
  if(a.clip<cost){
   if(a.spare&&a.clip+a.spare>=cost)reload();
   else if(!held||!a.dry){popup(a.clip?'Use primary fire':'Empty  ·  Change weapons or find a blue well',1.66);a.dry=true;}
   return
  }
  a.dry=false;a.clip-=cost
 }
 if(gun===3&&rings.length)return;
 heavy=alt;cycle++;noteShot();lash=null;let pos=cam.eye,f=cam.b[2],power=alt?1.6:1;
 if(alt)player.str-=23;
 if(gun===4){bladeBeat=alt?3:bladeWindow>0?bladeBeat%3+1:1;bladeWindow=1.06}
 attackLen=attackTime=player.attack=[.403,.098,.63,.56,bladeBeat===3?.56:.371][gun]*(alt?1.14:1);
 shake=max(shake,[.065,.042,.18,.051,.08][gun]);player.kick=[.042,.116,.275,.08,.047][gun];
 if(gun===0||gun===4){
 const hit=targetFoe(gun===0?5.65:4.88,alt?.68:.48);
 lash=hit?hit.q:add(pos,f,2.46);
 if(gun===4){
   power*=bladeBeat===3?1.67:bladeBeat===2?1.19:1;
   if(hit&&hit.l>2.33)player.vel=add(player.vel,flat(f),bladeBeat===3?7:4.5);
   // Swing audio follows the wind-up in weaponTick.
  }
  stroke={timer:attackLen*(gun===4?.349:.314),weapon:gun,alt,power};

 }else if(gun===3){rings.push({p:weaponPose().F(0,.184,.027),d:f,t:-.159,hits:new Set(),damage:83*power})}
 else{
 player.kick*=1-sight*.52;
 if(alt&&gun===1){attackLen=attackTime=player.attack=.38;player.kick=.254;shake=.12;power=3.14}
 let {F,b}=weaponPose(),a=F(0,.119,gun===1?.675:.498);
 brass.push({p:F(.055,.126,.038),v:local(b,[1.31,1.22,-.41]),age:0});
 let entries=targetFoe(gun==1?46:alt?10:13,gun==1?alt?.046:.029:alt?.527:.32-.139*sight,true);
 let end=entries[0]?.q||traceEnd(pos,add(pos,f,45));
 if(!entries.length&&len(sub(end,pos))<44.98)burst(end,lumen,6,1.2,.21);
 if(alt&&gun===1){let q=traceEnd(pos,add(pos,f,45));shots.push({a,b:q,life:.14,pierce:true});burst(q,ice,15);}
 if(alt&&gun===2){player.vel=add(player.vel,flat(f),-10.3);burst(add(pos,f,1.86),hot,33,3,.3);waves.push({p:ground(pos[0],pos[2]),r:.25,max:6.25,hit:true})}
 for(let i=0;i<(gun===1?1:9);i++)shots.push({a,b:i?traceEnd(pos,at(end,rr(-1,1),rr(-1,1),rr(-1,1))):end,life:.059});
 for(let {e,q,l,head} of entries.slice(0,gun===1&&!alt?1:6))wound(e,power*(gun==1?34:253/(1+.106*l))*(head?1.62:1),q,gun==1?alt?4:.9:alt?12:7,gun===2?'maw':alt?'pierce':head?'head':'bullet');
 burst(a,alt&&gun===1?ice:amber,alt?14:8,2,.13);lightAt(a,alt?12:7,alt&&gun===1?[.23,.6,1]:[1,.25,.04]);sound('gun',null,alt?1.14:.96,'muzzle')
 }
}
function pull(inSwing=false){
 if(!unlocked(1)||player.pull>0||forge||swap)return;
 let hit=targetFoe(22,.175);if(!hit)return;
 let {e,q}=hit;player.pull=2.48;lash=q;skillAnim=skillSpan=.41;if(gun===0&&!inSwing){attackTime=attackLen=.334;player.attack=.334}shake=.1;
 if(e.boss){
  wound(e,e.recover>0?46:19,q,0);sound('chain');return
 }
 wound(e,19,q,0,'pull');e.stun=.53;e.wind=0;e.charge=null;e.helping=null;e.cool=.7;
 e.vel=mul(norm(flat(sub(player.p,e.p))),min(56,max(1,(dist(player.p,e.p)-1.68)*6.3)));sound('chain')
}
function fireShot(){
 if(!unlocked(2)||player.cinder>0||forge)return;
 let hit=targetFoe(38,.115),p=hit?.q||traceEnd(cam.eye,add(cam.eye,cam.b[2],8));skillAnim=skillSpan=.47;player.cinder=4;shake=.2;sample('thunder',p,.71,1.41);
 shots.push({a:point(cam.eye,cam.b,-.17,-.114,.61),b:p,life:.158});
 lightAt(p,42,glow,.29);burst(p,amber,65,5);for(let e of foes)if(len(sub(p,center(e)))<4.3&&clear(p,center(e)))wound(e,89,center(e),6,'ignite');
 
}
function heal(){
 if(!unlocked(6)||player.heal>0)return;
 player.hp=min(healthCap(),player.hp+45);player.heal=12;skillAnim=skillSpan=.5;lightAt(cam.eye,10,ice,.38);burst(player.p,ice,54);
}
function dodge(){
 if(player.str<24||player.dodge>0)return;
 let d=moveDir();if(len(d)<.1)d=dir(player.yaw);player.vel=mul(d,unlocked(3)?31:19);player.dash=.26;player.inv=.37;player.dodge=.7;player.str-=24;readDodge();sample('wing',null,.51,1.35);shake=.09
}
function moveDir(){let b=axes(player.yaw,0),z=+!!keys.KeyW-+!!keys.KeyS-(touchMove?.y||0),x=+!!keys.KeyD-+!!keys.KeyA+(touchMove?.x||0);return mul(add(mul(b[2],z),b[0],x),1/max(1,hypot(x,z)))}
function jump(){if(player.p[1]<=walkingFloor(player.p)+.092){player.vy=5.38;player.hang=vale?3.2:1.45}}
function advancePlayer(dt){
 let p=player;
 for(let k of ['inv','dash','dodge','cinder','pull','attack','heal','landing'])p[k]=max(0,p[k]-dt);
 let dx=(+!!keys.ArrowRight-+!!keys.ArrowLeft),dy=(+!!keys.ArrowUp-+!!keys.ArrowDown);look(dx*dt*820,-dy*dt*605);
 weaponTick(dt);
 if(selector||bookOpen){}else if(mouse.left||keys.KeyZ)strike(false,true);else if(keys.KeyX)strike(true,true);
 p.kick*=exp(-13*dt);p.sway*=exp(-9*dt);p.str=min(100,p.str+dt*(explore?72:15+1.5*petalCount()));let d=moveDir(),sprint=(keys.ShiftLeft||keys.ShiftRight)&&p.str>2&&len(d)>.1;
 let speed=(sprint?9.2:5.84)*(1-.43*sight);if(sprint)p.str-=dt*22;
 let v=add(mul(d,speed),p.vel);p.vel=mul(p.vel,exp(-6.7*dt));
 let old=p.p,cur=walkTo(old,add(old,v,dt),.386),groundY=walkingFloor(cur,.386),onGround=old[1]<=walkingFloor(old,.386)+.12;
 if((vale||unlocked(4))&&keys.Space&&p.hang>0&&p.vy<1.2&&p.p[1]<groundY+3.15){p.vy=1.18;p.hang-=dt;player.str=max(0,p.str-4*dt)}
 else p.vy-=14.8*dt;
 cur[1]=onGround&&p.vy<=0&&abs(old[1]-groundY)<.35?groundY:max(groundY,old[1]+p.vy*dt);if(cur[1]===groundY){if(p.vy< -5){shake=.104;p.landing=.175;footContact(cur,false,-p.vy)}p.vy=0}
 let move=dist(old,cur);p.p=cur;p.moving=mix(p.moving,onGround?cl(move/(dt*4)):0,cl(dt*10));
 let a=floor(p.walk/PI);p.walk+=min(.49,move*2.38);if(floor(p.walk/PI)>a&&onGround&&!p.vy&&!p.landing){
  footContact(cur,sprint);
  if(vale&&cur[1]<.02&&contactType(cur)==='water')disturbRiver(cur,sprint?1.17:.83)
 }else if(vale&&cur[1]<.02&&old[1]>=.02)disturbRiver(cur,1.34);
 if(p.dash>0&&unlocked(3)){burst(add(old,U,.3),glow,4,1,.3);for(let e of foes)if(dist(e.p,p.p)<1.64&&e.hit<=0)wound(e,37,center(e),7,"dash")}
}
function step(dt){
 if(cinema){advanceFilm(dt);return}
 if(freeze>0){let used=min(dt,freeze);freeze-=used;dt-=used;if(dt<.000001)return}
 sceneTime+=dt;journey+=dt;fade=max(0,fade-dt*1.72);hurt=max(0,hurt-dt*1.9);attackTime=max(0,attackTime-dt);impact=max(0,impact-dt);shake*=exp(-dt*8);skillAnim=max(0,skillAnim-dt);titleTime=max(0,titleTime-dt);combat-=dt;flashTime-=dt;
 if(dialog)dialog.t-=dt;if(flashTime<=0)flash=[0,0,0,0];
 fxStep(dt);breakTick(dt);updateFlow(dt);advancePlayer(dt);readPlayer(dt);let p=player.p;
 duelTick(dt);
 for(let e of foes)if(e.alive)enemyStep(e,dt);if(mode!=='play')return;
 foes=foes.filter(e=>e.alive);if(foes.length)separate();
 fieldTick(dt);if(cinema)return;
 if(stage===6&&(waitBoss-=dt)<0){mode='pause';unlock();panel('won');return}
 if(stage===4){waitBoss-=dt;if(waitBoss<0){startEnd();return}}
 for(let q of drops){q.age+=dt;let d=dist(p,q.p);if(d<(hasGift(4)?14:6.6)||q.age>4||flow.rest>0)q.p=lerp(q.p,add(p,U,1.08),cl(dt*(2.1+9/(d+1))));
 if(d<.69){q.dead=true;essence+=q.n;sample('steel',null,.23,1.8,{tag:'pickup',gap:.41});
 if(available<grant[level]){announceGun(available+1);lightAt(add(p,U,1.35),6,amber,.16)}
 restock(q.n);player.hp=min(healthCap(),player.hp+q.n*(16-level+(hasGift(4)?4:0)));player.str=min(100,player.str+35);burst(q.p,amber,9,1)}}
 drops=drops.filter(q=>!q.dead);
 for(let b of bolts){let q=add(b.p,b.v,dt);b.life-=dt;if(!clear(b.p,q)||q[1]<floorY(q[2],q[0]))b.life=0;
 b.p=q;if(b.turned&&b.life>0&&b.owner?.alive&&len(sub(q,center(b.owner)))<.76){
  wound(b.owner,67,q,4,'reflect');b.life=0
 }
 if(!b.turned&&b.life>0&&dist(p,q)<.51&&q[1]>p[1]&&q[1]<p[1]+1.91){hurtPlayer(b.damage||13,q);b.life=0}if(b.life<=0)burst(q,glow,12)}
 bolts=bolts.filter(b=>b.life>0);
 for(let w of waves){w.r+=dt*6.61;if(!w.hit&&abs(dist(w.p,p)-w.r)<.46&&player.p[1]-floorY(p[2],p[0])<.53&&clear(add(w.p,U,1),add(p,U,1))){hurtPlayer(16,w.p);w.hit=true}}
 waves=waves.filter(w=>w.r<w.max);
 for(let r of rings){
  r.t+=dt;if(r.t>=0&&!r.released){r.released=true;sample('blade',null,.85,1.22)}
  if(r.t<0){if(gun===3)r.p=weaponPose().F(0,.184,.027);continue}
  if(r.t<.52){let q=add(r.p,r.d,dt*25);if(clear(r.p,q))r.p=q;else r.t=.52}
  else {
   let dest=gun===3&&!swap?weaponPose().F(0,.184,.027):point(cam.eye,cam.b,.28,-.38,.48);
   r.p=lerp(r.p,dest,cl(dt*max(7,1/max(.01,1-r.t))));
  }
  for(let e of foes){let key=e.serial+':'+(r.t<.52);if(len(sub(center(e),r.p))<1.56&&clear(center(e),r.p)&&!r.hits.has(key)){wound(e,r.damage,center(e),3,r.t<.52?'halo':'return');r.hits.add(key);sound('blade',e,.79)}}}
 rings=rings.filter(r=>r.t<1.01);
 shots=shots.filter(s=>(s.life-=dt)>0);
 if(vale)bookTick(dt);prompt=actionText();updateHud()
}
function actionText(){
 if(vale)return valePrompt();
 if(!stroke&&!swap&&!finishHook&&finishPick())return 'Finish';
 if(byFlower())return 'Gather ember lily';
 if(challenge)return "";
 if(explore&&dist(player.p,exitSpot)<3.2)return "Visit "+chapters[(level+1)%7];
 if(forge&&dist(player.p,altarSpot)<2.7)return archive>armor/10?'Temper armour   ·   +10 health':'Rest at the Forge';
 if(!forge&&dist(player.p,memSpot)<2.46&&!(memoryMask()&1<<level))return 'Remember Nyra';
 if(stage===3&&dist(player.p,exitSpot)<3.28)return forge?'Enter '+chapters[level+1]:'Enter the Ashen Forge';
 return ''
}
let mask=0;
function memoryMask(){return mask}
function interact(){
 if(mode!=='play')return;
 if(vale){recall();return}
 if(executeNear()||gatherFlower())return;
 let act=actionText();if(!act)return;
 if(explore&&act.startsWith("Visit")){transition((level+1)%7,false);return}
 if(act.startsWith('Enter')){transition(forge?level+1:level,!forge);return}
 if(forge){
 if(archive>armor/10){armor+=10;popup('Armour tempered  ·  +10 health');}
 else quote('Nyra',whispers[level],7);
 player.hp=healthCap();restock();player.str=100;burst(add(altarSpot,U,1.68),amber,59)
 }else{mask|=1<<level;archive++;quote('Memory  ·  '+roman[level],memories[level],7);popup('Memory restored  ·  Forge unlocked',3.7);burst(add(memSpot,U,1.5),amber,45);}
 save()
}
function equip(i){if(i>available&&i<=4){popup(armory[i]+'  ·  '+lockText(i),1.9);return}switchTo(i)}

