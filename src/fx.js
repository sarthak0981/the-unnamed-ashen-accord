
// Bounded pools for impacts, airborne ash, petals, pollen and hot cinders.
// An independent generator keeps the campaign RNG independent of frame rate.
let particles=[],airborne=[],airClock=0,airCarry=0,weatherSeed=3842;
function windRand(){weatherSeed=(Math.imul(1664525,weatherSeed)+1013904223)>>>0;return weatherSeed/4294967296}
function firefly(q,first=false){
 let r=windRand(),t=windRand()*T,s=q.source,near=vale?30:width;
 if(s){
  let [p,k]=s;q.x=p[0]+cos(t)*r*.36*k;q.z=p[2]+sin(t)*r*.36*k;q.y=p[1]+.095;
  q.dx=.34*cos(t);q.dz=.34*sin(t);q.dy=(.43+windRand()*1.64)*k;q.life=.41+windRand()*1.4;
  q.r=.006+windRand()*.012;q.type=1;
  if(first)q.y+=q.life*windRand()*k
 }else{
  q.x=(windRand()*2-1)*near;q.z=(windRand()*2-1)*(vale?32:18.5);q.y=floorY(q.z,q.x)+(first?.08+windRand()*8.5:6+windRand()*6);
  q.dx=.06;q.dz=.07;q.dy=-.23-windRand()*.73;q.life=10+windRand()*11;
  q.type=garden&&r<.34?3:r<.76?2:4;q.r=q.type===3?.019+windRand()*.03:.006+windRand()*.021
 }
 q.phase=t;q.max=q.life;if(first)q.life*=.31+.69*windRand();return q
}
// Four travelling wave packets from recent footfalls. No persistent simulation texture.
const wakes=new Float32Array(16);
function disturbRiver(p,force){
 wakes.copyWithin(4,0,12);
 wakes.set([p[0],p[2],clock,force],0);
 burst([p[0],.03,p[2]],[.41,.61,.67],Math.round(11*force),1.22*force,.36)
}
function resetWeather(){
 wakes.fill(0);
 airCarry=0;airClock=clock;airborne=[];weatherSeed=731+level*109+(vale?431:0);
 for(let f of burn)for(let i=0;i<35;i++)airborne.push(firefly({source:f},true));
 for(let i=0;i<(vale?1550:657);i++)airborne.push(firefly({},true))
}
function burst(p,c,n,v=3,life=.6){
 for(let i=0;i<n&&particles.length<820;i++){
  let t=windRand()*T,d=windRand()*v,ttl=(.27+windRand()*.93)*life;
  particles.push({p:[...p],v:[sin(t)*d,(.33+windRand()*v)*1.17,cos(t)*d],c,l:ttl,max:ttl,r:.016+windRand()*.055,hits:0})
 }
}
function sprite(p,w,h,col,m=5,phase=0,velocity=null){
 let [x,y]=cam.b;if(m===4)y=U;
 if(velocity){let a=dot(velocity,x),b=dot(velocity,y),d=hypot(a,b);if(d>.001){let u=add(mul(x,a/d),y,b/d);x=add(mul(x,b/d),y,-a/d);y=u;h+=min(.14,d*.013)}}
 let a=add(p,x,-w),b=add(p,x,w),c=add(b,y,h),d=add(a,y,h),m1=m===4?0:-1;
 if(m!==4){a=add(a,y,-h);b=add(b,y,-h)}
 let l=[-1,m1,phase],r=[1,m1,phase],u=[1,1,phase],k=[-1,1,phase];vtx(a,l,col,m);vtx(b,r,col,m);vtx(c,u,col,m);vtx(c,u,col,m);vtx(d,k,col,m);vtx(a,l,col,m)
}
function atmosphere(){
 let t=clock;
 for(let [p,k] of burn){
  let i=p[2]*45+p[0]*3;
  for(let j=0;j<7;j++){let a=j*2.4,r=k*.22*sin(j);
   sprite(at(p,cos(a)*r,.054*k,sin(a)*r),k*(j?.22:.41),k*((j?.66:1.17)+.21*sin(i+j*7.2+t*10)),mul(fire,j?3.6:6.5),4,i+j*.105)}
  sprite(add(p,U,.34*k),1.75*k,1.83*k,mul(fire,.56),8,i);
 }
 let i=0;
 for(let q of airborne){
  if(!opts.quality&&(i++%2===0))continue;
  let p=[q.x,q.y,q.z],del=sub(p,cam.eye);if(dot(del,cam.b[2])<-.26||dot(del,del)>1500)continue;
  let a=cl(q.life/q.max*3)*cl((q.max-q.life)*6),r=q.r;
  if(q.type===1)sprite(p,r,r*1.2,mul(high?amber:glow,a*(.59+q.life*.67)),5,0,[q.dx,q.dy,q.dz]);
  else if(q.type===3)sprite(p,r*(.33+abs(sin(t*4+q.phase))),r*.68,mul([1.8,.248,.054],a),5,0,[q.dx,q.dy,q.dz]);
  else sprite(p,r,r*1.25,mul(q.type===2?[.88,.76,.59]:high||vale?amber:glow,a*(.16+.34*sin(t*1.57+q.phase)**2)));
 }
 for(let [x,y,z,u,v] of drifts)if(u>.947)sprite([x+sin(t*.19+y)*1.7,.14+.09*cos(t*.7+y),z],2.9,.52,mul(mist,.38),8,x);
 for(let s of particles)sprite(s.p,s.r*.73,s.r,mul(s.c,cl(s.l*5)),5,0,s.v)
}
function advect(dt){
 airCarry+=min(.085,dt);
 const h=1/60,body=player?.p||[0,0,15];
 while(airCarry>=h){
  airClock+=h;airCarry-=h;let t=airClock,wind=.37+.31*sin(t*.64);
  for(let q of airborne){
   let phase=q.phase+q.y,swirl=sin(q.z*.64+t*1.79+q.y*1.14),eddy=cos(q.x*.76-t*.81+phase);
   q.life-=h;
   q.dx+=h*(wind+swirl*.8-q.dx*(q.source?1.87:1.11));
   q.dz+=h*(eddy*.75-q.dz*1.34);
   q.dy+=h*(q.source?1.8*(q.life/q.max)-q.dy*.61:(q.type===4?.17:-.57)-q.dy*.81+.47*sin(phase+1.87*t));
   let x=q.x-body[0],z=q.z-body[2],d=x*x+z*z;
   if(!raw&&d<3&&q.y<body[1]+2.25){
    let f=(player.dash>0?18:4.6)*(1.-d*.333)*h;q.dx+=x*f;q.dz+=z*f;q.dy+=f*.55
   }
   q.x+=q.dx*h;q.y+=q.dy*h;q.z+=q.dz*h;
   if(q.life<0||q.y<floorY(q.z,q.x)+.014||abs(q.x)>width+5||abs(q.z)>(vale?33:21))firefly(q)
  }
 }
}
function fxStep(dt){
 advect(dt);
 let out=0;
 for(let q of particles){
  q.l-=dt;if(q.l<=0)continue;
  let v=q.v,p=q.p;v[1]-=9.81*dt;v[0]+=dt*(.48*sin(clock+p[2])-v[0]*.33);v[2]*=1-.36*dt;
  let next=add(p,v,dt),floorH=floorY(next[2],next[0])+.014;
  if(next[1]<floorH&&v[1]<0){
   if(++q.hits>2||abs(v[1])<.44)continue;
   next[1]=floorH;v[1]*=-.419;v[0]*=.69;v[2]*=.69;q.r*=.78
  }
  for(let j=0;j<solid.length;j++){
   let a=solid[j];if(next[1]>a[4]||abs(next[0]-a[0])>=a[2]||abs(next[2]-a[1])>=a[3])continue;
   let axis=abs(p[0]-a[0])>=a[2]?0:2;
   if(abs(p[axis]-a[axis?1:0])>=a[axis?3:2]){v[axis]*=-.53;next[axis]=p[axis]}break
  }
  q.p=next;particles[out++]=q
 }
 particles.length=out
}

