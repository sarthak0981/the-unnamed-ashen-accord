
// Broad outer lanes with two sanctums, alternating relief vents and return gates.
// A visibility graph is built only when the architecture changes.
let waveNo=0,waveWait=0,shrines=[],vents=[],nav=[],links=[],overdrive=0,pressure=0;
let chainCount=0,comboLife=0,acquired=0,prizeTime=0,previousGun=0,selector=null,stamp=0;
const armText=['Wide sweep  ·  Finish wounded foes','Full auto  ·  X pierces armour','Scatter blast  ·  X widens the blast','Pierces twice  ·  Returns to hand','Chain three strikes to crush the ground'];
const etchings=[
'M7 25l5-3 2 3-4 3-4-1-2-4 6-6 4 1m0 3 8-8m-4 0-1-4 6-6 5 1 2 5-7 7-4-1m6-7 7-4 3 1q6 5 1 11l-3 1 1-4',
'M2 12h5l4-4h16l3 3h10v4H28l-3 3H15l-4 7H6l2-9H2zm16-2-2 5m7-5-2 5m6-4-2 4m4-1h10M11 18h8v3h-5',
'M2 13l9-4h11l3 2h13l2 2v6H22l-4-2h-4l-4 7H5l2-8H2zm22 1h15m-28-2 2 4m3-4 2 4m3-4 2 5m8-6v8m4-8v8',
'M10 23C-1 13 23-2 32 6S23 33 12 26l-3-1-6 3 3-6-1-4m9 2C8 14 24 4 29 10s-10 16-15 10M31 5l7-2-3 6',
'M6 27 16 17M9 13l11 10m-6-8L32 4l7-1-4 6-16 11m-2-3L36 5M4 24l5 5'];
const emblem=i=>'<svg viewBox="0 0 42 32"><path d="'+etchings[i]+'"/></svg>';
function buildCourt(){
 for(let s of sides){
  // Raised galleries frame the playable floor. Only the perimeter is walled in.
  let x=(width-1.12)*s;
  for(let z of [-16,-8,8,16]){
   pillar(x,z,z===8||z===-16?4.2:6.75,.79,z===8);
   if(!garden)pennant([x-s*.82,floorY(z)+4.75,z],1.84,3.34,Z)
  }
  let q=ground(x,0),c=s<0?[.15,2.1,3.8]:[4.1,.53,.043];
  arch(q,Z,3.42,3.22,.78,.83,marble);
  for(let j of sides){
   pillar(x,j*3.43,3.06,.69,1);
   let a=ground(s*(width*.63),j*(level===2?9.9:8.25));
   if(level===2){tree(a,.55,4);block(a[0],a[2],.61,.61,6)}
   else {pillar(a[0],a[2],j===1?1.22:2.54,.82,1);seal(at(a,0,j===1?2.8:4.2),.63,high?ice:lumen)}
   if(level===4)continue;
   for(let i=0;i<3;i++){
    let pos=at(a,-s*.21,0,j*(1.12+i*.66));
    slab(pos[0],.83-i*.19,pos[2],1.27,.697,marble,0,1,.055);
    block(pos[0],pos[2],.63,.345,.83-i*.19,true)
   }
  }
  let b=ground(s*(width-3.95),0);
  for(let r of [1.73,1.47,.71])hoop(at(b,0,.063),X,Z,r,r,.024,r<1?c:trim,r<1?3:2,48);
  for(let i=0;i<14;i++){
   let a=T*i/14,w=dir(a);
   rod(at(add(b,w,.85),0,.061),at(add(b,w,1.37),0,.061),.016,c,3,4)
  }
  for(let i=0;i<5;i++)slab(s*(width-2.75-i*2.04),.06,-18.92,2,1.15,marble);
  for(let z of [-4,5.9]){
   let v=ground(s*(width*.47),z);
   for(let r of [1.35,1.19])hoop(at(v,0,.032),X,Z,r,r,.024,trim,2,36);
   for(let i=-4;i<=4;i++){let t=i*.25,u=sqrt(1.32-t*t);rod(at(v,t,.033,-u),at(v,t,.033,u),.034,iron)}
  }
 }
 if(level!==4)for(let r of [4.6,4.76,5.24])hoop([0,.047,0],X,Z,r,r,.022,trim,2,72)
}
function passage(a,b,margin=.49){
 const x=b[0]-a[0]||.00001,z=b[2]-a[2]||.00001;
 for(let i=0;i<solid.length;i++){
  const [u,v,w,h]=solid[i],l=(u-w-margin-a[0])/x,r=(u+w+margin-a[0])/x,t=(v-h-margin-a[2])/z,d=(v+h+margin-a[2])/z;
  if(max(min(l,r),min(t,d),0)<min(max(l,r),max(t,d),1))return false
 }
 return true
}
function resetArena(){
 closeWheel(false);previousGun=gun===0?min(1,available):0;waveNo=1;waveWait=overdrive=pressure=chainCount=comboLife=prizeTime=0;
 shrines=[];vents=[];nav=[];links=[];resetBreak();resetFilm();resetSquad();
 if(vale||forge||explore)return;
 for(let s of sides){
  shrines.push({p:ground((width-3.95)*s,0),side:s,wait:0});
  for(let z of [-4,5.9])vents.push({p:ground(s*(width*.47),z),time:7+vents.length*2.4})
 }
 for(let x=-floor(width-1.4);x<width-.92;x+=3)for(let z=-16.4;z<17;z+=3){
  let a=ground(x,z);if(passage(a,a,.91))nav.push(a)
 }
 links=nav.map((a,i)=>{let edges=[];nav.forEach((b,j)=>{let d=dist(a,b);if(i!==j&&d<7.7&&passage(a,b,.715))edges.push([j,d])});return edges})
}
function pursuit(e,goal){
 let a=e.p,m=e.boss?.61:.37;
 if(passage(a,goal,m))return towards(a,goal);
 if(!e.route||sceneTime>=e.replan||dist(a,e.route)<.4){
  let costs=nav.map(()=>Infinity),first=[],closed=new Set(),best=Infinity;
  e.replan=sceneTime+.41;e.route=null;
  for(let i=0;i<nav.length;i++){
   let d=dist(nav[i],a);
   if(d<9&&passage(a,nav[i],m-.06)){costs[i]=d;first[i]=i}
  }
  while(closed.size<nav.length){
   let u=-1,c=Infinity;
   for(let j=0;j<nav.length;j++)if(!closed.has(j)&&costs[j]<c){u=j;c=costs[j]}
   if(u===-1||c>best)break;
   closed.add(u);
   let total=c+dist(nav[u],goal);
   if(total<best&&(passage(nav[u],goal,.27)||dist(nav[u],goal)<3)){
    e.route=nav[first[u]];best=total
   }
   for(let [j,d] of links[u])if(costs[j]>c+d){costs[j]=c+d;first[j]=c<.45?j:first[u]}
  }
 }
 return towards(a,e.route||goal)
}
function sortie(next=false,adds=false){
 const n=adds?2+floor(level/3):next?4+level:3+level;
 const left=player.p[0]>0?-1:1;
 const spots=next?[[left*.84,3],[-left*.84,-3],[.15,-14],[-.11,14],[left*.84,-7],[-left*.86,7],[.12,-10]]:[[.035,7.36],[-.5,2.5],[.53,1],[.16,-6],[-.69,-6],[.75,9]];
 spots.push([.46,14],[-.42,-10],[.25,3],[-.48,6]);
 for(let i=0;i<n;i++){
  let [x,z]=spots[i],q=ground(x*width,z);
  if(dist(q,player.p)<6)q=ground(-x*width,-z);
  resolve(q,.43);if(foes.some(e=>dist(q,e.p)<1.42)||dist(q,player.p)<4)q=nav.find(p=>dist(p,player.p)>7&&foes.every(e=>dist(p,e.p)>2))||q;spawn(q[0],q[2],false,(i+waveNo)%3===0||i===2&&level>0);
  const e=foes[foes.length-1];roleFor(e,i,adds);e.awake=next;e.rise=next?.76+i*.083:0;
  e.yaw=atan2(player.p[0]-q[0],q[2]-player.p[2]);e.cool=.85+.22*i;
  if(adds){e.hp=e.max=74+level*4;e.retainer=true}
 }
}
function announceGun(i,verb='Weapon acquired'){
 available=max(available,i);acquired=i;prizeTime=4.4;
 by('prize','<div>'+emblem(i)+'</div><section><small>'+verb+' &nbsp; / &nbsp; '+(i+1)+'</small><strong>'+armory[i]+'</strong><span>'+armText[i]+'</span></section>');
 $('prize').getAnimations?.().forEach(a=>a.cancel());$('prize').animate?.([{transform:'translateX(26px)',opacity:0},{transform:'translateX(0)',opacity:1}],{duration:310});
 equip(i)
}
function fieldTick(dt){
 overdrive=max(0,overdrive-dt);prizeTime=max(0,prizeTime-dt);comboLife=max(0,comboLife-dt);if(!comboLife)chainCount=0;
 if(forge||explore||stage>2)return;
 if(nextFight(dt))return;
 if(stage===2&&level===6&&foes.filter(e=>e.boss).length===1){
  const last=foes.find(e=>e.boss);
  if(!last.lastGod){last.lastGod=true;last.cool=min(.35,last.cool);phaseBanner=1.6;popup('The last god   ·   Unbound',2);burst(center(last),ice,45);beginFilm('ascend');last.cast=null;last.travel=null;last.cool=1.04;last.round=0;last.follow=null;castLock=.81}
 }
 if(stage===2&&!foes.some(e=>e.boss)){
  for(let e of foes)if(e.alive){e.hp=1;wound(e,5,center(e),5)}
  foes=[];victory();return
 }
 if(stage===1)return;
 for(let e of foes)if(!e.boss&&e.rise>0){
  e.rise=max(0,e.rise-dt);if(!e.rise)burst(e.p,e.holy?ice:hot,16)
 }
 for(let a of shrines){
  a.wait=max(0,a.wait-dt);
  if(!a.wait&&dist(a.p,player.p)<1.59){
   a.wait=18;let blue=a.side<0;
   if(blue){restock();player.hp=min(player.hp+39,healthCap());player.str=100}
   else overdrive=9;
   popup(blue?'Well of ash  ·  Health and marrow restored':'Wrath  ·  Double damage for 9 seconds',2.36);
   burst(a.p,blue?ice:hot,52);
  }
 }
 for(let v of vents){
  v.time-=dt;
  if(v.time<0){
   burst(v.p,level>=4?ice:hot,42,4.7,1.2);v.time=10;v.hit=false;
   for(let e of foes)if(dist(e.p,v.p)<1.52)wound(e,86,center(e),6,'vent')
  }
  if(v.time>9.42&&v.hit===false&&sceneTime>6.9&&v.time<10&&dist(v.p,player.p)<1.37&&player.p[1]<v.p[1]+.92){
   v.hit=true;hurtPlayer(12,v.p)
  }
 }
}
function drawField(){
 if(stage>2||raw)return;
 for(let a of shrines)if(!a.wait){
  let q=at(a.p,0,1.25+.11*sin(3*clock)),c=a.side<0?ice:hot;
  for(let i=0;i<2;i++){
   let d=dir(clock*1.9+i*PI/2);hoop(q,d,U,.36,.53,.023,i?gold:c,i?2:3,24);
   tube(q,add(q,U,i?.34:-.34),.147,0,c,3)
  }
  for(let i=0;i<12;i++){
   let t=i*.524+clock,d=dir(t),p=add(a.p,d,1.55);
   rod(at(p,0,.03),at(p,0,.35+.1*sin(t*6)),.012,c,3,4)
  }
 }
 for(let v of vents)if(v.time<1.6||v.time>9.42&&v.hit!==undefined){
  let live=v.time>2,c=level>=4?ice:hot;
  hoop(at(v.p,0,.08),X,Z,1.39,1.39,.031,c,3,36);
  if(!live)hoop(at(v.p,0,.1),X,Z,v.time*.81,v.time*.81,.021,lumen,3,32);
  for(let i=0;i<11;i++){
   let q=add(v.p,dir(i*2.4),.1+i*.109);
   tube(q,at(q,0,live?(v.time-9.4)*(3+1.5*sin(clock*23+i)):.16),live?.113:.023,0,c,3,5)
  }
 }
}
function closeWheel(commit){
 if(!selector)return;
 let i=selector.i;selector=null;$('wheel').hidden=true;
 if(commit)equip(i)
}
function openWheel(){
 if(forge||stage>=4&&!explore||cinema||selector)return;
 selector={i:gun,x:0,y:0};$('wheel').hidden=false;showWheel()
}
function showWheel(){
 let i=selector.i,s='<div class="dial">';
 for(let j=0;j<5;j++){
  let a=j*T/5;s+='<div class="slot '+(j>available?'locked ':'')+(j===i?'lit':'')+'" style="left:'+(50+38*sin(a))+'%;top:'+(50-38*cos(a))+'%">'+emblem(j)+'<b>'+(j+1)+'</b></div>'
 }
 s+='<div class="chosen"><small>'+(i>available?'Sealed':i===1||i===2?countText(i):'Unlimited')+'</small>'+armory[i]+'<span>'+(i>available?lockText(i):armText[i])+'</span></div></div><small>Move to select &nbsp; · &nbsp; Release Tab to equip</small>';by('wheel',s)
}
function lockText(i){return ['','Take the first soul','Take a second soul','Defeat Malkor','Defeat Auriel'][i]}
function sweepWheel(x,y){
 selector.x+=x;selector.y+=y;let r=hypot(selector.x,selector.y);
 if(r<11)return;
 let i=(Math.round(atan2(selector.x,-selector.y)*5/T)+5)%5;
 if(r>62){selector.x*=62/r;selector.y*=62/r}
 if(selector.i!==i){selector.i=i;showWheel()}
}
function arenaUI(show){
 let active=show&&!forge&&!selector;
 for(let id of ['rack','stash','compass','combo'])$(id).hidden=!active;
 $('prize').hidden=!show||!prizeTime||!!selector;$('prize').style.opacity=cl(prizeTime*2.3);
 laurelUI(active&&!explore);
 if(!active)return;
 let s='',i=swap?.next??swap?.to??gun;
 for(let j=0;j<5;j++)s+='<div class="'+(j===i?'lit':j>available?'locked':'')+'">'+emblem(j)+'<b>'+(j+1)+'</b></div>';
 by('rack',s);
 const a=targetFoe(5.62,.29);
 let threat=foes.find(e=>!e.boss&&e.wind>0&&(e.kind===3||e.kind===4||e.kind===1&&e.role==='sniper'));
 let cue=threat?(threat.kind===3?'Charge · Sidestep':threat.kind===4?(threat.role==='healer'?'Healing · Interrupt':'Resurrection · Interrupt'):'Sniper · Take cover'):a?.e.shield>0&&a.e.wind<=0?'Shield · Use the chain':'';
 by('stash',prompt||flow.award?'':gun===0&&a&&a.e.boss&&a.e.fury&&a.e.hp/a.e.max<.145?'STRIKE &nbsp; / &nbsp; EXECUTE':cue);
 // Offscreen threats sit on a screen-space bearing dial, including behind the player.
 let pointers='';
 function edge(p,cls,label=''){
  let delta=sub(p,player.p),t=atan2(delta[0],-delta[2])-player.yaw;
  if(!label&&cos(t)>.71)return;
  let x=sin(t),y=-cos(t),h=max(.001,abs(x),abs(y));x/=h;y/=h;
  pointers+='<div class="'+cls+'" style="left:'+(50+42*x).toFixed(1)+'%;top:'+(50+32*y).toFixed(1)+'%"><b style="transform:rotate('+t.toFixed(2)+'rad)"></b>'+label+'</div>'
 }
 for(let e of foes)if(!e.delayed&&e.alive)edge(e.p,e.cast||e.wind?'danger':e.boss?'royal':'');
 if(stage===3&&!forge)edge(exitSpot,'royal','Gate '+Math.ceil(dist(player.p,exitSpot))+' m');
 if(stage<=2)for(let a of shrines)if(!a.wait&&(a.side<0?player.hp<67||stores[1].spare<24||stores[2].spare<6:prizeTime===0&&waveNo>1&&stage===0))edge(a.p,a.side<0?'blue':'royal',a.side<0?'Restore':'Wrath');
 if(vale&&!bookOpen){
  let q=nearestSeed(),v=q?.p||ground(pathX(6),6);
  if(dist(v,player.p)>2.3)edge(v,'royal',(q?.name||'Nyra')+' · '+Math.ceil(dist(player.p,v))+' m')
 }
 by('compass',pointers)
}

