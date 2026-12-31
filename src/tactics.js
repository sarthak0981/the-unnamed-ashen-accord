
// Shared decisions run on the simulation clock. Forecast only at commitment.
// Once the telegraph starts, neither charge lanes nor projectile aim track the player.
let squad;
const formations=[
 'hunter flanker archer hunter',
 'shield flanker archer hunter shield',
 'hunter healer shield archer flanker hunter',
 'charger shield archer healer flanker hunter charger',
 'shield charger sniper hunter archer healer flanker sniper',
 'charger reviver sniper shield hunter healer flanker archer charger',
 'warden shield charger reviver sniper healer flanker hunter archer warden'
].map(s=>s.split(' '));
function resetSquad(){
 squad={v:O,last:player.p.slice(),still:0,repeat:0,fire:-9,weapon:-1,next:0,help:0,fallen:[],raised:false,evade:0}
}
function roleFor(e,i,escort){
 let roster=formations[level];
 e.role=escort?['hunter',level>=3?'charger':'archer',level>=4?'sniper':'flanker','archer'][i]:roster[i%roster.length];
 e.ranged=['healer','sniper','reviver','archer','warden'].includes(e.role);
 e.shield=e.role==='shield'?3:0;e.flank=i%2===0?1:-1;e.rank=i;
 e.rest=0;e.usedCover=false;e.special=0;e.sidetime=0;e.again=0;e.skirt=0;
}
function noteShot(){
 if(!squad)return;
 squad.repeat=squad.weapon===gun&&sceneTime-squad.fire<2.25?min(10,squad.repeat+1):1;
 squad.fire=sceneTime;squad.weapon=gun
}
function readPlayer(dt){
 const s=squad,q=flat(sub(player.p,s.last)),v=mul(q,1/max(.001,dt));
 s.v=lerp(s.v,mul(v,min(1,7/max(.001,len(v)))),1-exp(-7*dt));s.last=player.p.slice();
 s.still=len(s.v)<.62?min(5,s.still+dt):max(0,s.still-3*dt);
 if(sceneTime-s.fire>2.25)s.repeat=0
}
function hunterHit(e,d,force,kind){
 if(e.wind>0&&e.helping){e.wind=0;e.helping=null;e.cool=.94;e.special=sceneTime+3.2}
 if(e.shield>0&&e.wind<=0&&e.stun<=0&&e.slash<=0&&dot(axes(e.yaw,0)[2],towards(e.p,player.p))>.56){
  const broken=kind==='hook'||kind==='pull'||kind==='pierce'||force>2.6||d>89;
  e.shield=broken?0:e.shield-1;burst(center(e),amber,7,1.9,.18);
  if(!e.shield)e.stun=.47;else d*=.39
 }
 return d
}
function shelter(e){
 let best=Infinity,out=null;
 for(let q of nav){
  let d=dist(e.p,q),l=dist(q,player.p);
  if(l<5||d>8.8||d<1||d>best||!passage(e.p,q,.39))continue;
  let score=d+abs(l-(e.ranged?10:7))*.22;
  if(score<best&&!clear(add(q,U,1.21),add(player.p,U,1.23))){best=score;out=q}
 }
 return out
}
function tend(e){
 if(sceneTime<squad.help||sceneTime<e.special)return false;
 const can=q=>dist(q.p,e.p)<12&&clear(center(e),add(q.p,U,.86));
 let q;
 if(e.role==='healer')q=foes.find(j=>j.alive&&j!==e&&!j.boss&&!j.rise&&j.hp<j.max*.66&&can(j));
 if(e.role==='reviver'&&!squad.raised)q=squad.fallen.find(j=>can(j)&&dist(j.p,player.p)>3.6);
 if(!q)return false;
 e.helping=q;e.wind=e.tell=e.role==='healer'?1.18:1.75;e.kind=4;e.yaw=atan2(q.p[0]-e.p[0],e.p[2]-q.p[2]);
 squad.help=sceneTime+3.5;e.special=sceneTime+7;return true
}
function commitHunter(e,d){
 let s=squad,p=player.p;
 let far=e.ranged&&d>2.09,charge=e.role==='charger'&&d>3.2&&d<9.8;
 if(!charge&&d>(far?(e.role==='sniper'?20:15):2.3))return;
 let twin=e.again===1;
 e.kind=charge?3:far?1:0;e.again=0;e.turn++;
 const speed=e.role==='sniper'?17:6.23+.54*level;
 let lead=min(.61,d/speed)*(.36+.054*level+.019*s.repeat);
 if(twin)lead*=.23;
 const aim=add(p,s.v,far?lead:charge?.24:0);
 e.aim=norm(sub(add(aim,U,1.21),center(e)));e.angle=e.yaw=atan2(e.aim[0],-e.aim[2]);
 e.tell=e.wind=charge?1.09:far&&e.role==='sniper'?1.24:twin?.67:.99-.048*level;
 e.lock=aim.slice();e.speed=speed;e.helping=null;
 if(charge){
  let last=e.p,vector=towards(e.p,aim);
  for(let j=.17;j<d+1.75;j+=.17){
   let q=add(e.p,vector,j);
   if(!passage(last,q,.4)||abs(q[0])>=width-.7||abs(q[2])>18.6)break;
   last=q
  }
  e.lock=last
 }
 if(!twin&&far&&e.role==='warden')e.again=1;
 if(ctx&&sceneTime>(e.spoke||0)){
  e.spoke=sceneTime+4.6;
  sample(e.holy?'voice':charge||e.role==='charger'?'growl':'wound',e,charge?1.4:.87,e.holy?.92:.86,{priority:charge})
 }
 s.next=sceneTime+e.wind+(charge?.51:.37-.042*level);
 castLock=max(castLock,e.wind+.15)
}
function releaseHunter(e,dir,d,vis){
 let o=center(e),q=e.helping;
 e.wind=0;e.cool=2.08-.116*level+.09*(e.rank%3);e.slash=.25;
 if(q){
  if(clear(o,add(q.p,U,.86))&&dist(e.p,q.p)<13){
   if(e.role==='healer'&&q.alive)q.hp=min(q.max,q.hp+.28*q.max);
   if(e.role==='reviver'&&!squad.raised&&dist(q.p,player.p)>2.9&&foes.every(j=>dist(j.p,q.p)>1)){
    squad.raised=true;spawn(q.p[0],q.p[2]);
    const j=foes.at(-1);roleFor(j,0,true);j.hp*=.45;j.rise=1.1;j.awake=true;j.cool=1.33
   }
   burst(q.p,ice,16,3,.34)
  }
  e.helping=null;return
 }
 if(e.kind===3){
  e.charge={start:e.p.slice(),end:e.lock,t:0,duration:max(.34,dist(e.p,e.lock)/15)};e.cool=2.45;return
 }
 if(e.kind===1){
  sample(e.holy?'wing':'blade',e,.69,1.27);bolts.push({owner:e,p:o,v:mul(e.aim,e.speed),life:4,damage:e.role==='sniper'?18:12});
  e.flank*=-1;if(e.again)e.cool=.31;
  if(e.turn%2===0&&!e.again&&d<12&&e.hp<e.max){
   e.cover=shelter(e);if(e.cover)e.rest=sceneTime+1.32
  }
 }else{
  e.vel=mul(axes(e.yaw,0)[2],4.6);
  if(d<2.65&&vis&&abs(player.p[1]-e.p[1])<1.38&&dot(dir,axes(e.yaw,0)[2])>.44)hurtPlayer(13,e.p);
  sound('blade',e,.51,'enemy')
 }
}
function allyInLane(e,d){
 let aim=towards(e.p,player.p);
 return foes.some(j=>{
  if(!j.alive||j.rise>0||j===e)return false;
  let z=dot(sub(j.p,e.p),aim);
  return z>.4&&z<d-.8&&dist(j.p,add(e.p,aim,z))<.45*j.k
 })
}
function readyAttacker(e,d){
 if(e.ranged&&d>2.09&&allyInLane(e,d))return false;
 // Reserve a brief opening for the opposite role if it can actually strike.
 if(squad.lastRange===e.ranged&&sceneTime-squad.at<1.61&&foes.some(j=>
   !j.boss&&j.ranged!==e.ranged&&j.alive&&j.awake&&!j.rise&&!j.stun&&!j.wind&&j.cool<.15&&
   dist(j.p,player.p)<(j.ranged?14:2.38)&&clear(center(j),add(player.p,U,1.23))))return false;
 return true
}
function hunterMove(e,d,dir,vis,dt){
 const t=sceneTime,s=squad,side=cross(dir,U),p=player.p;
 if(e.hp<e.max*.32&&!e.usedCover&&foes.length>1){
  e.usedCover=true;e.cover=shelter(e);e.rest=t+1.88;e.route=null
 }
 if(t<e.rest){
  if(e.cover)return dist(e.p,e.cover)<.42?O:pursuit(e,e.cover);
  return norm(add(mul(dir,-.89),side,.47*e.flank))
 }
 if(!vis)return pursuit(e,p);
 if(e.ranged&&d>4.1&&t>s.evade&&t>e.skirt&&(e.hit>.07||s.repeat>3&&t-s.fire<.27)&&dot(axes(player.yaw,0)[2],dir)<-.94){
  e.sidetime=t+.32;e.skirt=t+3.71;s.evade=t+1;e.flank*=-1
 }
 if(e.sidetime>t)return mul(side,1.57*e.flank);
 if(e.cool<=0){
  if(tend(e))return O;
  if(t>=s.next&&castLock<=0&&readyAttacker(e,d)){commitHunter(e,d);if(e.wind>0){s.lastRange=e.ranged;s.lastTurn=e.serial;s.at=t;return O}}
 }
 if(e.ranged){
  let range=(e.role==='sniper'?12.9:e.role==='healer'?9:7.8)-(foes.length===1?2.1:0);
  let sign=sin(t*.91+e.rank)>.68?-1:1;
  // Move out of a blocked line of fire, working around the melee screen.
  if(allyInLane(e,d))return add(mul(side,e.flank*1.06),dir,cl((d-range)*.2,-.37,.3));
  let offset=dot(axes(player.yaw,0)[2],dir)<-.76?.72:.41;
  let move=add(mul(dir,cl((d-range)*.46,-.74,1)),side,e.flank*sign*offset);
  if(!passage(e.p,add(e.p,move,1),.41)||abs(e.p[0]+move[0])>width-.9||abs(e.p[2]+move[2])>18.4){
   if(t>e.skirt){e.flank*=-1;e.skirt=t+.51}
   return towards(e.p,lerp(p,O,.24))
  }
  return move
 }
 if(d<7.5&&d>2.1){
  const lead=foes.find(j=>j!==e&&j.alive&&!j.ranged&&!j.rise&&!j.boss&&dist(j.p,p)<d-.35&&dot(dir,towards(j.p,p))>.62);
  if(lead){
   let sign=dot(side,sub(lead.p,e.p))>0?-1:1;
   let want=add(p,side,sign*2.14);
   if(passage(e.p,want,.41))return towards(e.p,want)
  }
 }
 let bias=e.role==='flanker'?1.23:e.role==='hunter'?.11:.53;
 if(s.still>1.3||s.repeat>4)bias*=1.29;
 let orbit=cl((d-2.02)*.38)*bias*e.flank;
 if(d<=1.95)return mul(side,e.flank*.36);
 let move=norm(add(dir,side,orbit));
 return passage(e.p,add(e.p,move,1),.4)?move:pursuit(e,p)
}
function enemyStep(e,dt){
 if(e.rise>0)return;
 if(e.boss){lordStep(e,dt);return}
 if(!e.role)roleFor(e,0,true);
 e.flinch=max(0,(e.flinch||0)-dt);e.buckle=max(0,(e.buckle||0)-dt);
 e.steady=max(0,(e.steady||0)-dt);e.exposed=max(0,(e.exposed||0)-dt);
 e.balance=max(0,(e.balance||0)-dt*.21);
 e.hit=max(0,e.hit-dt);e.slash=max(0,e.slash-dt);e.stun=max(0,e.stun-dt);e.cool-=dt;
 let p=player.p,d=dist(e.p,p),dir=towards(e.p,p),vis=clear(center(e),add(p,U,1.3));
 if(!e.awake&&(d<13.2||e.hit>0||sceneTime>7-e.p[2]*.56))e.awake=true;
 let speed=2.23+level*.296+(waveNo>1?.33:0),motion=O;
 if(e.charge){
  let c=e.charge;c.t+=dt;
  let next=lerp(c.start,c.end,cl(c.t/c.duration));
  e.p=walkTo(e.p,next,bodyRadius(e));e.p[1]=walkingFloor(e.p,bodyRadius(e));
  if(dist(e.p,next)>.29){c.duration=c.t;e.exposed=1.09;e.buckle=.51}
  if(!c.hit&&dist(e.p,p)<.99&&vis&&abs(e.p[1]-p[1])<1.46){c.hit=true;hurtPlayer(18,e.p)}
  e.phase+=16*dt;e.move=1;
  if(c.t>=c.duration){e.charge=null;e.stun=.51;if(!c.hit){e.exposed=.95;e.buckle=.51}}
  return
 }
 if(e.wind<=0)e.yaw=atan2(dir[0],-dir[2]);
 if(e.stun<=0&&e.awake&&sceneTime>1.6&&e.slash<=0){
  if(e.wind>0){e.wind-=dt;if(e.wind<=0)releaseHunter(e,dir,d,vis)}
  else motion=hunterMove(e,d,dir,vis,dt)
 }
 let nudge=O;
 for(let j of foes)if(e!==j){let l=dist(e.p,j.p);if(l<1.3)nudge=add(nudge,norm(flat(sub(e.p,j.p))),3*(1.3-l))}
 if(d<1.14)nudge=add(nudge,dir,-7);
 let next=walkTo(e.p,add(add(add(e.p,motion,speed*dt),e.vel,dt),nudge,dt),bodyRadius(e));
 e.vel=mul(e.vel,exp(-7*dt));next[1]=walkingFloor(next,bodyRadius(e));
 e.move=cl(dist(e.p,next)/dt*.45);const a=floor(e.phase/PI);e.phase+=dt*e.move*8;e.p=next;
 if(ctx&&a<floor(e.phase/PI)&&d<9&&e.move>.45)sample(e.holy?'metal':'stone',e,.78,.81,{tag:'mobsteps',gap:.17})
}
function hunterMark(e,p,b,k){
 if(!e.role)return;
 let q=point(p,b,.02,.076,.13),v=e.role==='healer'?[.29,3.4,1.61]:e.role==='reviver'?[1.81,.64,3.5]:e.holy?ice:hot;
 if(e.shield>0){
  ellipsoid(q,.347*k,.534*k,.087*k,blued,17,b,24);
  for(let r of [.98,.77,.35])loop3(q,b[0],b[1],.35*r*k,.53*r*k,.015*k,r===.77?v:inlay,r===.77?3:17,28);
  rivet(add(q,b[2],.082*k),.082*k,inlay,17)
 }else if(['healer','reviver','warden'].includes(e.role)){
  let m=add(q,U,.188+.046*sin(clock*2));rivet(m,.069,v,3);
  for(let a of [-1,1])loop3(m,dir(a*clock*1.4),U,.157,.19,.011,v,3,19)
 }else if(e.role==='charger'){
  for(let i=-1;i<=1;i++)tube(point(q,b,.066*i,0,0),point(q,b,.135*i,.19+.054*(1-abs(i)),.16),.044,.001,inlay,17,9)
 }else if(e.role==='sniper')loop3(q,b[0],b[1],.137,.137,.013,ice,3,24)
}
function hunterSigns(){
 for(let e of foes)if(!e.boss&&e.wind>0){
  let c=e.holy?ice:hot,o=center(e),w=.009+.015*(1-e.wind/e.tell);
  if(e.helping){
   let v=e.role==='healer'?[.29,3.4,1.61]:[1.81,.64,3.5],q=e.helping.p;
   rod(o,add(q,U,.94),w,v,3,7);groundArc(q,.73,0,T,v,w)
  }else if(e.kind===3){
   for(let m of sides){let v=mul(cross(towards(e.p,e.lock),U),m*.79);trail(add(e.p,v),add(e.lock,v),c,w)}
   groundArc(e.lock,.79,0,T,c,w)
  }else if(e.kind===1&&e.role==='sniper'){
   rod(o,add(o,e.aim,dist(e.p,e.lock)),w*.66,[4.2,.36,.07],3,7);groundArc(e.lock,.53,0,T,hot,w)
  }else if(e.kind===1){
   const t=cl(1-e.wind/e.tell),tip=traceEnd(o,add(o,e.aim,min(18,dist(e.p,e.lock)+1.8)));
   const col=mul(c,.36+.52*t);
   rod(o,tip,.006+t*.004,col,3,5);
   let m=lerp(o,tip,t*.95);
   tube(m,lerp(o,tip,max(0,t*.95-.079)),.034,.003,c,3,6)
  }else if(!e.kind){
   let t=cl(1-e.wind/e.tell);
   groundArc(e.p,2.65,e.angle-1.11,2.22,c,w);
   for(let s of sides)trail(e.p,add(e.p,dir(e.angle+1.11*s),2.65),mul(c,.55),.011);
   groundArc(e.p,.28+t*2.37,e.angle-1.11,2.22,mul(c,.68),.014)
  }
 }
}

