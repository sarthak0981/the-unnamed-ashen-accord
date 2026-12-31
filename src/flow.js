
// Encounter state is disposable. Only acquired gifts and flowers cross checkpoints.
const boons=[
 ['Siphon','Finishers restore 12 guard'],
 ['Quickdraw','After a kill, swap guns to load rounds from reserve'],
 ['Emberstep','Perfect dodges stagger nearby hunters'],
 ['Reprisal','Interrupting a hunter staggers a second one'],
 ['Undertow','Draw in distant souls and restore 4 extra health'],
 ['Reflection','Perfect dodges turn bolts back on their caster'],
 ['Last Light','Survive one fatal blow in the Court']
];
const ranks=['D','C','B','A','S','S+'], thresholds=[0,160,400,790,1240,1890];
let gifts=0,petals=0,flow,flowerSpot;
function hasGift(i){return !!(gifts&(1<<i))&&!challenge&&!explore}
const petalCount=()=>petals.toString(2).split('1').length-1;
function resetFlow(){
 flow={score:0,heat:0,count:0,style:0,peak:0,age:0,last:'',move:'',repeat:0,lastV:-1,
  rest:0,paid:0,award:null,guard:0,spent:false,rounds:0,slip:0,thrust:0,
  kick:0,lean:0,shine:0,flourish:null,ready:null,evade:false,bursts:[],rewardNo:0,finishes:0,place:0};
 flowerSpot=null;
 if(!explore&&!challenge&&!forge&&!(petals&(1<<level))){
  // Keep the secret on a walkable side lane, away from the gate and the wells.
  let side=[1,-1,1,-1,1,1,-1][level],z=[-12,12,10,-14,10,-12,13][level];
  const target=ground((width-2.35)*side,z);
  let list=nav.filter(q=>dist(q,memSpot)>5&&abs(q[0])>width*.48&&abs(q[2])>6&&passage(q,q,.94));
  flowerSpot=list.sort((a,b)=>dist(a,target)-dist(b,target))[0]||null
 }
}
function style(name,points,tool='other'){
 if(!flow||explore||forge||stage>2||cinema||flow.rest>0)return;
 let a=flow;
 const fresh=tool!==a.move&&a.count>0;
 a.repeat=fresh?0:a.repeat+1;
 const value=Math.round(points*(fresh?1.32:1)*max(.26,1-.16*max(0,a.repeat-2))*(1+a.style*.12));
 a.count++;a.age=4.15;a.heat+=value;a.score+=value;a.move=tool;
 a.style=thresholds.reduce((v,t,i)=>a.heat>=t?i:v,0);a.peak=max(a.style,a.peak);
 a.last=name+'  +'+value;a.shine=.26;
}
function dropStreak(full=false){
 const a=flow;
 a.count=a.repeat=0;a.heat=full?0:a.heat*.35;a.style=thresholds.filter(n=>a.heat>=n).length-1;
 a.age=0;a.last='';a.move='';a.shine=0
}
function medal(label,name,detail,life=3.1){
 flow.award={label,name,detail,life,max:life,serial:++flow.rewardNo};
 if(ctx)sample('steel',null,.46,1.47,{tag:'award'});
 pulseAt(add(player.p,U,.12),ice,1.95);
}
function pulseAt(p,c,r){if(flow){flow.bursts.push({p,c,r,t:0});if(flow.bursts.length>8)flow.bursts.shift()}}
function clearRound(){
 let a=flow;
 if(a.rest>0||a.paid===waveNo)return;
 a.paid=waveNo;a.rest=waveNo===1?3.6:3.32;
 const label='Wave '+roman[waveNo-1]+' cleared   ·   '+ranks[a.peak]+'   /   '+a.score.toLocaleString('en-US')+' pts';
 bolts=[];waves=[];restock(1);player.str=100;
 if(waveNo===1){
  let had=hasGift(level);gifts|=1<<level;
  medal(label+(had?'':'   ·   Gift gained'),...boons[level],3.36);save()
 }else{
  a.guard=12+2*a.peak;
  medal(label,'Ash guard','Absorbs '+a.guard+' damage in the next fight',3.07)
 }
}
function nextFight(dt){
 if(foes.length||stage!==0||challenge||explore||forge)return false;
 clearRound();
 flow.rest=max(0,flow.rest-dt);
 if(!flow.rest){
  flow.peak=flow.score=flow.finishes=0;dropStreak(true);flow.award=null;
  if(waveNo===1){waveNo=2;sortie(true)}else callLord()
 }
 return true
}
function updateFlow(dt){
 const a=flow;
 for(let k of ['age','rounds','slip','shine','kick','thrust'])a[k]=max(0,a[k]-dt);
 if(!a.age&&(a.count||a.heat))dropStreak(true);
 if(a.award&&(a.award.life-=dt)<=0)a.award=null;
 a.bursts=a.bursts.filter(v=>(v.t+=dt)<.49);
 if(a.flourish){
  const h=a.flourish;
  h.t+=dt;
  if(!h.struck){
   const e=h.enemy;h.end=add(center(e),U,.26);
   if(!e.alive||dist(e.p,player.p)>4.98||!clear(add(player.p,U,1.45),h.end)){a.flourish=null;player.attack=min(.08,player.attack);return}
   if(h.t>=.175){
    h.struck=true;
    if(ctx)sample('chain',e,1.08,.78,{tag:'sever'});
    wound(e,e.hp+300,h.end,12,'finish');
    if(!e.alive)finisherReward(e,h.end)
   }
  }
  if(h.t>.49){a.flourish=null;if(h.next!=null)equip(h.next)}
 }
}
function canFinish(e){
 return e.alive&&!e.boss&&!e.rise&&!e.shield&&!e.charge&&(e.exposed>0||e.hp<=e.max*.38)
}
function finishPick(){
 if(explore||forge||cinema||stage>2||selector||flow.flourish||!cam)return;
 return targetFoe(4.32,.275,true).find(v=>canFinish(v.e))?.e
}
function executeNear(){
 let e=finishPick();
 if(!e||swap||stroke||finishHook||flow.flourish)return false;
 loadJob=queuedStrike=null;
 e.stun=.37;e.vel=O;e.helping=null;e.wind=0;
 flow.flourish={enemy:e,t:0,end:add(center(e),U,.26),struck:false};
 player.inv=max(player.inv,.48);player.attack=skillAnim=skillSpan=.53;
 player.vel=add(player.vel,towards(player.p,e.p),cl((dist(e.p,player.p)-1.95)*3,0,6.4));
 if(ctx)sample('chain',null,.73,1.19,{tag:'hook'});
 return true
}
function finisherReward(e,p){
 player.hp=min(healthCap(),player.hp+7);player.str=min(100,player.str+28);player.dodge=0;
 flow.finishes++;if(hasGift(0))flow.guard=max(flow.guard,12);
 flow.thrust=.36;flow.kick=.165;rupture=max(rupture,.14);freeze=max(freeze,.078);
 pulseAt(e.p,e.holy?ice:hot,2.22);burst(p,e.holy?ice:amber,21,4,.24);
 lightAt(p,10,e.holy?ice:amber,.12)
}
function drawRounds(){
 if(!flow.rounds||!hasGift(1)||!firearmHeld())return;
 const a=stores[gun],n=min(a.size-a.clip,a.spare,gun===1?6:2);
 if(n>0){
  a.clip+=n;a.spare-=n;flow.rounds=0;flow.last='Quickdraw  +'+n+' rounds';flow.shine=.25;
  sample('chain',null,.55,1.49,{tag:'draw'})
 }
}
function breakGuard(e,t=.52){
 e.wind=0;e.again=0;e.helping=null;e.charge=null;e.slash=0;
 e.stun=max(e.stun,t);e.cool=max(e.cool,t+.33);e.buckle=t;e.exposed=max(e.exposed||0,.98);
 e.balance=0;e.steady=1.32
}
function contact(e,d,q,force,kind,wind,shielded){
 const a=flow,dead=e.hp<=0,finish=kind==='finish',ranged=kind==='bullet'||kind==='head',
 heavyHit=force>=5||kind==='pierce',hard=!ranged&&(heavyHit||kind==='hook');
 let broke=false,interrupted=false,guardBreak=shielded&&!e.shield;
 if(!dead&&!e.boss&&!e.shield){
  e.balance=(e.balance||0)+min(1,d/max(1,e.max))+(heavyHit?.39:kind==='head'?.29:force>=2.6?.21:0);
  if(guardBreak||e.steady<=0&&(e.balance>=.71||wind&&(hard||force>2.5||kind==='head')||e.charge&&heavyHit)){
   broke=true;interrupted=wind&&!guardBreak;breakGuard(e);
   if(interrupted&&hasGift(3)){
    let link=foes.find(f=>f!==e&&f.alive&&!f.boss&&!f.shield&&!f.rise&&dist(e.p,f.p)<6&&clear(center(e),center(f)));
    if(link){breakGuard(link,.44);shots.push({a:center(e),b:center(link),life:.194,pierce:true});burst(center(link),ice,11,2)}
   }
  }
 }
 if(!e.boss){
  e.flinch=max(e.flinch||0,dead?.3:broke?.37:ranged?.14:.23);
  e.twist=dot(sub(q,center(e)),axes(e.yaw,0)[0])>=0?1:-1;
  if(!dead&&!e.shield&&force>0)e.vel=mul(norm(flat(sub(e.p,player.p))),min(15,force*(broke?1.55:1.17)));
 }
 if(d<=0||explore||forge||flow.rest>0)return;
 if(dead||hard||broke||kind==='head'){
  a.lean=dot(sub(q,cam.eye),cam.b[0])<0?-1:1;
  a.kick=max(a.kick,finish?.162:dead||broke?.113:.074);
  freeze=max(freeze,finish?.082:dead?.048:broke?.048:ranged?.012:.029);
  if(broke)burst(add(center(e),U,.26),guardBreak?lumen:ice,13,2,.25)
 }
 if(dead&&hasGift(1))a.rounds=3.15;
 let tool=['bullet','pierce','head'].includes(kind)?'spine':kind;
 let pair=dead&&sceneTime-a.lastV<.44;
 let what=finish?'Execution':interrupted?'Interrupted':guardBreak?'Shield broken':broke?'Stagger':kind==='head'?'Headshot':
  kind==='vent'?'Vent kill':pair?'Double kill':kind==='return'?'On the return':kind==='reflect'?'Reflected':
  kind==='pull'?'Hooked':kind==='slam'?'Cleave':dead&&a.move!==tool&&a.count?'Weapon switch':dead?'Slain':kind==='dash'?'Ember dash':kind==='pierce'?'Pierced':kind==='ignite'?'Ignited':'Strike';
 if(dead)a.lastV=sceneTime;
 if(!dead&&!finish&&!broke&&ranged&&kind!=='head'&&sceneTime<(e.nextStyle||0))return;
 e.nextStyle=sceneTime+.20;
 let value=(dead?95:0)+(finish?165:interrupted?112:guardBreak?78:broke?55:kind==='head'?53:hard?37:18)+(pair?58:0);
 style(what,value,tool)
}
function evadeBonus(){
 let a=flow;if(a.evade||forge||explore||cinema)return;
 a.evade=true;a.slip=.35;style('Perfect dodge',115,'evade');
 player.str=min(100,player.str+14);pulseAt(player.p,ice,3.3);
 if(ctx)sample('wing',null,.68,.78,{tag:'evade'});
 if(hasGift(2))for(let e of foes){
  if(!e.boss&&e.alive&&!e.rise&&!e.shield&&dist(e.p,player.p)<3.4&&clear(center(e),add(player.p,U,1))){
   breakGuard(e,.39);e.vel=mul(towards(player.p,e.p),7);burst(center(e),amber,11,3)
  }
 }
}
function readDodge(){
 flow.evade=false;
 // Test a committed strike against the position the player just vacated.
 for(let e of foes)if(!e.boss&&e.wind>0&&e.wind<.19&&e.kind===0&&dist(e.p,player.p)<2.62&&
   dot(towards(e.p,player.p),axes(e.yaw,0)[2])>.45&&clear(center(e),add(player.p,U,1.2)))evadeBonus();
 for(let b of bolts){
  if(b.life<=0||b.turned)continue;
  let t=dot(sub(add(player.p,U,1),b.p),b.v)/max(.01,dot(b.v,b.v)),end=add(b.p,b.v,t);
  if(t<=0||t>.22||dist(player.p,end)>.57||abs(end[1]-player.p[1]-1)>.93||!clear(b.p,end))continue;
  evadeBonus();
  if(hasGift(5)&&b.owner?.alive){b.turned=true;b.v=mul(norm(sub(center(b.owner),b.p)),21);b.life=2}
 }
}
function absorbDamage(n){
 const ward=min(n,flow.guard);flow.guard-=ward;
 if(ward){pulseAt(player.p,ice,2);sample('steel',null,.79,.91,{tag:'guard'});burst(add(cam.eye,cam.b[2],.82),ice,6,.71,.14)}
 n-=ward;
 if(n>0){dropStreak(true)}
 if(player.hp<=n&&hasGift(6)&&!flow.spent){
  flow.spent=true;player.inv=1.6;medal('The Court','Last Light','Breathe. You have one more chance.');return player.hp-1
 }
 return n
}
function byFlower(){
 return flowerSpot&&dist(flowerSpot,player.p)<2.15&&clear(add(player.p,U,1.32),add(flowerSpot,U,.88))
}
function gatherFlower(){
 if(!byFlower())return false;
 petals|=1<<level;
 burst(add(flowerSpot,U,.85),amber,38,2,.83);flowerSpot=null;
 medal('Secret   ·   '+petalCount()+' / 7','Nyra’s ember lily','Strength recovers '+(petalCount()*10)+'% faster');
 save();return true
}

