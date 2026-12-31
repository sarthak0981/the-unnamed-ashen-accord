
// Capture the actual contact pose, then fracture that pose in world space.
// Severed limbs retain the orientation, size and equipment of their owner.
let debris=[],dropsOfBlood=[],stains=[],rupture=0,finishHook=null,lightBursts=[];
function resetBreak(){debris=[];dropsOfBlood=[];stains=[];rupture=0;finishHook=null;lightBursts=[]}
function spatter(p,holy,force,n){
 if(holy){burst(p,[5,7.8,12],n*2,2.9,.77);return}
 for(let i=0;i<n&&dropsOfBlood.length<360;i++){
  let v=add(mul(towards(player.p,p),rr(.31,1.78)*min(4,force)),[rr(-2.98,2.98),rr(-1.62,4.26),rr(-2.98,2.98)]);
  dropsOfBlood.push({p:[...p],v,r:rr(.012,.058),color:pick([[.49,.002,.003],[.29,.003,.007],[.18,.001,.002]])})
 }
}
function bloodPool(p,r){
 if(stains.length>=107)stains.shift();
 stains.push({p:at(ground(p[0],p[2]),0,.025+rr(0,.008)),r,l:26,spin:rr(0,T)})
}
function breakApart(e,pos,force){
 const old=partBatch,n=used,before=blobs.length;
 partBatch=[];monster(e);
 const pose=partBatch;partBatch=old;used=n;blobs.length=before;
 let c=center(e),d=towards(player.p,e.p),right=axes(e.yaw,0)[0],s=finishHook?.target===e;
 let groups=new Map();
 for(let item of pose){
  let m=item.mat,p=[m[12],m[13],m[14]],side=dot(sub(p,c),right)>0?1:-1;
  let name=item.id.match(/^[a-zA-Z]+/)[0];
  let key=['shin','knee','boot'].includes(name)?'leg'+side:name==='thigh'?'thigh'+side:
   ['bracer','fist'].includes(name)?'arm'+side:['upper','shoulder'].includes(name)?'shoulder'+side:
   name==='head'||name==='tool'?name:name==='pinion'?'wing'+Math.sign(m[0]||1):'body';
  if(!groups.has(key))groups.set(key,[]);
  m[3]=m[7]=0;groups.get(key).push({item,p})
 }
 // A light round knocks a figure off balance before the armour comes apart.
 const topple=!e.boss&&!e.holy&&!s&&force<2.5&&e.fell!=='finish';
 let j=0;
 for(let [key,pieces] of groups){
  let mid=mul(pieces.reduce((a,b)=>add(a,b.p),O),1/pieces.length);
  let ray=norm(at(sub(mid,c),rr(-.24,.24),rr(-.24,.24),rr(-.5,.5)));
  let k=e.k*(key==='body'?.31:key==='head'?.168:.103);
  let v=add(mul(ray,rr(2.24,4.89)),d,s&&key==='head'?-5.7:cl(force*.57,1.2,4.3));
  v[1]=rr(1.01,4.99)+(e.holy?1.05:0)+(key==='head'?1.7:0);
  let delay=(e.boss?.19:.032)+((j++*7)%13)*(e.boss?.046:.009);
  if(key==='head'||key==='body')delay=e.boss?.716:s?.26:.128;
  if(s&&key==='arm1')delay=.015;
  if(topple){
   const height=dot(sub(mid,e.p),U);
   delay=.015;v=add(mul(d,.82+height*1.82),right,(e.twist||1)*.46);
   v[1]=.43-.24*height;
  }else if(!e.boss&&force>=5){
   v=add(v,d,cl((force-3)*.36,1.2,4.3));
   v[1]+=max(0,1.3-len(sub(pos,mid)))*1.41
  }
  debris.push({pieces,mid,p:mid,v,k,age:-delay,hold:delay,spin:topple?[d[2]*3.1,.52,-d[0]*3.1]:[rr(-6,6),rr(-8,8),rr(-8,8)],angle:[0,0,0],
   life:e.holy?rr(.83,1.76):rr(3.2,5.3),holy:e.holy,boss:e.boss,bounce:0,cut:false,key})
 }
 if(debris.length>80)debris.splice(0,debris.length-80);
 chainCount++;comboLife=4.1;pressure=1;
 if(e.boss||s)rupture=e.boss?.65:.31;
 lightBursts.push({p:c,holy:e.holy,age:0,boss:e.boss});
 spatter(pos,e.holy,2,e.boss?81:38);
 if(!e.holy)bloodPool(e.p,e.k*rr(.53,.9));
 lightAt(c,e.holy?13:6,e.holy?[.65,.84,1]:[1,.058,.014],.135);
 
}
function breakTick(dt){
 rupture=max(0,rupture-dt);pressure=max(0,pressure-dt*.52);
 if(finishHook){
  let h=finishHook;h.age+=dt;
  if(h.age>.19&&!h.rip){h.rip=true;shake=.175;player.kick=.16;sound('chain');spatter(h.p,h.holy,3,33)}
  if(h.age>.61)finishHook=null
 }
 for(let f of debris){
  f.age+=dt;if(f.age<=0)continue;
  if(!f.cut){
   f.cut=true;
   if(f.key==='body'){spatter(f.p,f.holy,2.1,26);if(f.boss){shake=.28}}
   else spatter(f.p,f.holy,1.2,3)
  }
  if(f.holy&&f.age>f.life-.4&&windRand()<.53)burst(f.p,ice,1,1,.58);
  if(f.bounce>=3)continue;
  f.v[1]+=dt*(f.holy?-5:-15.8);
  let next=add(f.p,f.v,dt);
  let bounded=resolve([...next],min(f.k,.146));
  for(let axis of [0,2])if(abs(bounded[axis]-next[axis])>.0001){
   next[axis]=bounded[axis];f.v[axis]*=-.32;f.spin=mul(f.spin,.79)
  }
  let g=walkingFloor(f.p,.08)+f.k;
  if(next[1]<g){
   next[1]=g;f.v=mul(f.v,.59);f.v[1]=abs(f.v[1])*.59;f.spin=mul(f.spin,.42);
   if(f.bounce++===0&&!f.holy)bloodPool(next,f.k*1.48)
  }
  f.p=next;f.angle=add(f.angle,f.spin,dt)
 }
 debris=debris.filter(f=>f.age<f.life);
 for(let s of dropsOfBlood){
  s.v[1]-=15*dt;s.p=add(s.p,s.v,dt);
  if(s.p[1]<floorY(s.p[2],s.p[0])+.029){if(s.r>.044)bloodPool(s.p,s.r*rr(1,2.9));s.dead=true}
 }
 dropsOfBlood=dropsOfBlood.filter(s=>!s.dead);
 stains=stains.filter(s=>(s.l-=dt)>0);
 lightBursts=lightBursts.filter(q=>(q.age+=dt)<(q.boss?1.37:.79))
}
function showBreak(){
 for(let f of debris){
  let b=turn(...f.angle),scale=1-eased((f.age-f.life+.47)/.47);
  if(scale<.014)continue;
  let p=f.age<0?at(f.p,0,-.34*eased(1+f.age/f.hold)*f.hold):f.p;
  for(let {item,p:root} of f.pieces){
   let m=new Float32Array(item.mat);
   for(let i=0;i<3;i++)m.set(mul(local(b,[m[i*4],m[i*4+1],m[i*4+2]]),scale),i*4);
   m.set(add(p,local(b,sub(root,f.mid)),scale),12);
   bodyParts.push({obj:item.obj,mat:m})
  }
  if(f.age>0&&!f.holy&&f.key!=='tool')ball(p,f.k*.79*scale,f.k*.81*scale,f.k*.83*scale,[.32,.003,.006],23,7,b,.28);
  if(f.age>0&&f.holy)ball(p,f.k*scale,f.k*scale,f.k*scale,ice,3,6)
 }
 for(let q of dropsOfBlood)tube(q.p,add(q.p,q.v,-.043),q.r,.002,q.color,23,5);
 for(let q of stains){
  let r=q.r*cl(q.l)*(.26+.74*eased((26-q.l)/.38));
  let P=a=>at(q.p,r*cos(a)*(.89+.12*sin(5*a+q.spin)),0,.69*r*sin(a)*(.96+.13*cos(7*a+q.spin)));
  for(let i=0;i<13;i++)tri(q.p,P((i+1)*T/13),P(i*T/13),[.204,.002,.004],23,U)
 }
 for(let s of lightBursts)if(s.holy){
  let a=s.age,r=a*(s.boss?6:4);
  for(let i=0;i<27;i++){
   let v=dir(i*2.4,Math.asin((i+.5)/13.5-1));
   tube(add(s.p,v,r*.37),add(s.p,v,r*(.74+.24*sin(i*1.3))),.038*cl(1-a),.001,i%3?ice:lumen,3,5)
  }
 }
}
function flareDeaths(){
 for(let q of lightBursts){
  let u=cl(1-q.age/(q.boss?1.37:.79));
  if(q.holy){sprite(q.p,2.91*u,3.4*u,mul(ice,u),8);sprite(q.p,.25*u,6.1*u,mul(ice,u),8)}
  else sprite(q.p,.98*u,.98*u,[.87*u,.016,.013],8)
 }
}
function hookCurve(a,tip,k,arc){
 let n=cl(Math.ceil(len(sub(a,tip))/.072)+3,4,68),last=a,b=cam.b;
 for(let i=1;i<=n;i++){
  let t=i/n,w=sin(t*PI);
  let v=add(add(lerp(a,tip,t),b[0],w*arc*sin(6*k-t*2.5)),b[1],w*(arc*.56*cos(7*k-t*3)-.032));
  let axis=facing(sub(v,last),b[0]);
  piece('link',lerp(v,last,.5),compose(axis,turn(0,0,.51+1.571*i+k*1.21)),[1.08,1.08,cl(len(sub(v,last))/.074,.43,1.62)],forgedLink);
  last=v
 }
}

