
// Static obstacles store centre, horizontal half-extents, absolute top and
// whether the upper face can carry a body. Travel is subdivided even for pulls.
const deckY=1.31;
let bridges=[];
function onPlanks(x,z){return vale&&bridges.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d)}
function walkingFloor(p,r=.34){
 let [x,y,z]=p,h=floorY(z,x);
 if(onPlanks(x,z))h=max(h,deckY);
 for(let [u,v,w,d,top,walk] of solid)if(top<=y+(walk?.26:.001)&&hypot(max(0,abs(x-u)-w),max(0,abs(z-v)-d))<r-.0002)h=max(h,top);
 return h
}
function limits(p,r){
 p[0]=cl(p[0],-width+r,width-r);
 p[2]=cl(p[2],vale?-width+r:forge?-6.3+r:-18.07+r,vale?width-r:18.18-r);
 return p
}
function resolve(p,r=.36){
 limits(p,r);
 for(let i=0;i<6;i++){
  let touched=false;
  for(let [x,z,w,d,top,walk] of solid){
   let dx=p[0]-x,dz=p[2]-z;
   if(abs(dx)>=w+r||abs(dz)>=d+r||p[1]>=top-(walk?.255:0))continue;
   const nearX=cl(dx,-w,w),nearZ=cl(dz,-d,d);
   let u=dx-nearX,v=dz-nearZ,l=hypot(u,v);
   if(l>=r)continue;
   if(l>.00001){
    let force=(r+.0001-l)/l;p[0]+=u*force;p[2]+=v*force
   }else if(w-abs(dx)<d-abs(dz))p[0]=x+Math.sign(dx||1)*(w+r+.0001);
   else p[2]=z+Math.sign(dz||1)*(d+r+.0001);
   touched=true
  }
  if(!touched)break;limits(p,r)
 }
 return p
}
function walkTo(a,b,r=.36){
 let steps=max(1,Math.ceil(dist(a,b)/.115)),dx=(b[0]-a[0])/steps,dz=(b[2]-a[2])/steps;
 let p=a;
 for(let i=0;i<steps;i++){
  let next=resolve(at(p,dx,0,dz),r);
  if(dist(next,p)>.205){let safe=resolve([...p],r);if(dist(safe,p)>.012)p=safe;break}
  if(vale){
   let h=walkingFloor(next,r);
   if(h>p[1]+.325||h>p[1]+.158&&dist(next,p)<.075){
    let q=resolve(at(p,dx),r),k=resolve(at(p,0,0,dz),r);
    next=walkingFloor(q)<walkingFloor(k)?q:k;
    if(walkingFloor(next)>p[1]+.21)break
   }
  }
  p=next
 }
 return [...p]
}
function bodyRadius(e){return e===player?.386:e.k*(e.boss?.435:.367)}
function separate(){
 let group=[player,...foes.filter(e=>e.alive&&!e.rise&&!(e.delayed>0)&&!e.arrive)];
 for(let j=0;j<4;j++){
  let changed=false;
  for(let i=0;i<group.length;i++)for(let k=i+1;k<group.length;k++){
   const a=group[i],b=group[k],d=dist(a.p,b.p),r=bodyRadius(a),s=bodyRadius(b);
   if(d>=r+s-.001||abs(a.p[1]-b.p[1])>1.6)continue;
   let axis=d>.00001?towards(a.p,b.p):X,delta=r+s-d+.001,mass=b.travel?.88:a===player?.32:.5;
   let before=a.p;
   a.p=walkTo(a.p,add(a.p,axis,-mass*delta),r);
   b.p=walkTo(b.p,add(b.p,axis,delta-dist(before,a.p)),s);
   if(dist(a.p,b.p)<r+s-.001)a.p=walkTo(a.p,add(a.p,axis,dist(a.p,b.p)-r-s),r);
   for(const body of [a,b])body.p[1]=max(body.p[1],walkingFloor(body.p,bodyRadius(body)));
   changed=true
  }
  if(!changed)return
 }
}
function hitFraction(a,b){
 let t=1,dx=b[0]-a[0]||1e-8,dy=b[1]-a[1]||1e-8,dz=b[2]-a[2]||1e-8;
 for(let [x,z,w,d,h] of solid){
  if(min(a[1],b[1])>h)continue;
  let u=(x-w-a[0])/dx,v=(x+w-a[0])/dx,l=(z-d-a[2])/dz,r=(z+d-a[2])/dz;
  let enter=max(0,min(u,v),min(l,r)),exit=min(t,max(u,v),max(l,r));
  if(dy<0)enter=max(enter,(h-a[1])/dy);else exit=min(exit,(h-a[1])/dy);
  if(enter<exit)t=enter
 }
 return t
}
function clear(a,b){return hitFraction(a,b)>=1}
function traceEnd(a,b){
 let t=hitFraction(a,b),n=Math.ceil(dist(a,b)*t*(vale?4:1.25));
 for(let i=1;i<=n;i++){
  let q=lerp(a,b,t*i/n);
  if(q[1]<floorY(q[2],q[0])||onPlanks(q[0],q[2])&&q[1]<deckY){
   let lo=t*(i-1)/n,hi=t*i/n;
   for(let j=0;j<6;j++){let m=(lo+hi)*.5,p=lerp(a,b,m);if(p[1]<floorY(p[2],p[0])||onPlanks(p[0],p[2])&&p[1]<deckY)hi=m;else lo=m}
   t=lo;break
  }
 }
 return lerp(a,b,max(0,t-.0004))
}

