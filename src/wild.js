
// The submerged part of the terrain and the reflected water share a zero datum.
// Surface classes 10 through 16 are mountain, meadow, live leaf, lake, bark, petal and needles.
let vale=false, landSeed=491, meadowGrid=null;
const mountains=mesh(),plants=mesh(),shore=mesh(),terrainStep=.5,extent=54;
const ramp=(a,b,x)=>smooth(cl((x-a)/(b-a)));
function fieldHash(i,j){
 let k=Math.imul(i,374761393)+Math.imul(j,668265263)+landSeed|0;
 k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967296
}
function field(x,z){
 let i=floor(x),j=floor(z),a=smooth(x-i),b=smooth(z-j);
 return mix(mix(fieldHash(i,j),fieldHash(i+1,j),a),mix(fieldHash(i,j+1),fieldHash(i+1,j+1),a),b)
}
function ridged(x,z,n=6){
 let h=0,amplitude=.56,weight=1;
 for(let j=0;j<n;j++){
  let ridge=1-abs(field(x,z)*2-1);
  ridge=ridge*ridge*weight;
  h+=amplitude*ridge;weight=cl(ridge*2.24,.17,1);
  let a=x;x=(.825*x-.565*z)*2.063+6.5;z=(.565*a+.825*z)*2.063-7.9;amplitude*=.512
 }
 return h
}
function streamX(z){return 2.9+sin(z*.19-.54)*2.42+cos(z*.091)*1.52}
function pathX(z){return streamX(z)-5.63+.73*sin(z*.413)}
function hill(x,z){
 let rad=hypot(x,z),d=abs(x-streamX(z)),channel=2.78+field(x*.11,z*.082)*1.42;
 let shelf=.28+field(x*.12,z*.116)*.79+.27*field(x*.59,z*.64);
 let ground=mix(-.48,shelf,ramp(channel-1.6,channel+1.18,d));
 let k=ridged(x*.068+14,z*.06-8,4);
 ground+=ramp(5.42,19,d)*(.64+3.82*k)+ramp(17,36,d)*(1.67+5.7*field(x*.055,z*.07));
 ground+=.19*(field(x*.81,z*.81)-.5);
 ground=mix(ground,1.06+.19*sin(z*.55),.86*(1-ramp(.38,1.92,abs(x-pathX(z)))));
 for(let v of [21,-3,-24]){
  let dx=abs(x-streamX(v));ground=mix(ground,1.28,ramp(2.94,5.86,dx)*(1-ramp(6.24,8.45,dx))*(1-ramp(1.06,2.76,abs(z-v))))
 }
 for(let [u,v] of stations)if(u&&hypot(x-u,z-v)<5.6)ground=mix(ground,3.86+abs(u)*.086,1-ramp(2.94,5.6,hypot(x-u,z-v)));
 return ground
}
function heightAt(x,z){
 let r=hypot(x,z),u=x*.042+1.29*field(x*.029,z*.035),v=z*.037+.82*field(z*.047,x*.045);
 let outer=ridged(u,v),h=4.+outer*27.+17*field(x*.025+11.6,z*.029);
 h*=.48+.51*ramp(29,67,r)+.35*ramp(82,127,r);
 // Frame the eclipse with shoulders on both sides of the pass.
 h*=.23+.82*ramp(.045,.63,abs(x)/max(1,r)+.24*ramp(-39,13,z));
 if(vale){
  let pass=.21+.79*ramp(.01,.53,abs(x-streamX(z))/max(1,r));
  let crags=ridged(x*.076+3.7,z*.086-16.3,5);
  h+=5.8*crags;
  return mix(hill(x,z),h*mix(pass,1.,ramp(46,97,r)),ramp(72,102,r))
 }
 let inner=max(abs(x)-width,abs(z)-20);
 return mix(-5.8,h*(high?.91:1.11),ramp(-.2,18,inner))+.27*outer
}
function landY(x,z){
 if(!meadowGrid||abs(x)>=extent||abs(z)>=extent)return hill(x,z);
 let a=(x+extent)*2,b=(z+extent)*2,i=floor(a),j=floor(b),q=meadowGrid,size=extent*4+1,l=j*size+i;
 a-=i;b-=j;
 // Match the actual diagonal of each terrain triangle, even at a ridge.
 return a+b<=1?q[l]*(1-a-b)+q[l+1]*a+q[l+size]*b:
 q[l+size+1]*(a+b-1)+q[l+1]*(1-b)+q[l+size]*(1-a)
}
function makeTerrain(){
 const steps=[0];let r=0;
 while(r<140){r+=r<(vale?extent:36)?(vale?.5:1):r<63?1.25:r<94?2.04:3.57;steps.push(r)}
 const xs=steps.slice(1).reverse().map(x=>-x).concat(steps),n=xs.length;
 let table=new Float32Array(n*n);meadowGrid=vale?new Float32Array((4*extent+1)**2):null;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let x=xs[i],z=xs[j],h=heightAt(x,z);table[j*n+i]=h;
  if(vale&&abs(z)<=extent&&abs(x)<=extent)meadowGrid[(z+extent)*2*(4*extent+1)+(x+extent)*2]=h
 }
 let last;
 for(let j=1;j<n-1;j++){
  let row=new Array(n);
  for(let i=1;i<n-1;i++){
   let l=j*n+i,y=table[l],x=xs[i],z=xs[j],normal=norm([(table[l-1]-table[l+1])/(xs[i+1]-xs[i-1]),1,(table[l-n]-table[l+n])/(xs[j+1]-xs[j-1])]);
   let g=field(x*.21,z*.21),moss=ramp(.7,.94,normal[1])*ramp(.06,.68,y)*(1-ramp(5,9,y));
   let c=mul(high?[.39,.37,.357]:[.129,.12,.122],.54+g*.86);
   if(vale){
    c=lerp(c,[.137,.17,.081],moss*.91);
    c=lerp(c,[.27,.185,.108],(1-ramp(.61,1.24,abs(x-pathX(z))+.33*g))*moss);
    c=lerp(c,[.212,.175,.129],1-ramp(.16,.51,y));
   }
   let snow=ramp(.45,.71,normal[1]+.39*g-.27)*ramp(11,21,y+g*6.35);
   c=lerp(c,high||vale?[.78,.78,.75]:[.39,.347,.321],snow);
   row[i]=[[x,y,z],normal,c];
   if(i>1&&last&&(vale||abs(x)>width+.04||abs(z)>19.6)){
    let a=last[i-1],b=last[i],c1=row[i-1],d=row[i],m=vale&&max(abs(x),abs(z))<extent?11:10;
    vtx(...a,m);vtx(...c1,m);vtx(...b,m);vtx(...b,m);vtx(...c1,m);vtx(...d,m)
   }
  }
  last=row
 }
 upload(mountains,gl.STATIC_DRAW)
}
function blade(p,ax,w,h,bend,shade,flower=false){
 let lateral=cross(ax,U),q=add(add(p,U,h*.67),ax,bend*.33),end=add(add(p,U,h),ax,bend),n=norm(add(U,ax,-.73));
 let a=add(p,lateral,w),b=add(p,lateral,-w),l=add(q,lateral,w*.7),r=add(q,lateral,-w*.7);
 let s=mul(shade,.31),t=mul(shade,1.48);
 for(let [pt,color,flex] of [[a,s,0],[b,s,0],[r,shade,.13],[a,s,0],[r,shade,.13],[l,shade,.13],[l,shade,.13],[r,shade,.13],[end,t,.38]])vtx(pt,n,color,12+flex);
 if(flower){
  for(let j=0;j<6;j++){
   let a=j*1.0472,b=a+.92;
   vtx(end,n,[.9,.176,.043],15.38);
   for(let t of [a,b])vtx(at(end,w*1.71*cos(t),w*rr(1.54,2.31),w*1.71*sin(t)),U,[1.44,.184,.021],15.38)
  }
 }
}
// A branch map made from tapered stems, shoots and individual needles.
// Red is coverage, green is local brightness. The same mask clips the shadow pass.
function makeNeedles(){
 const old=seed;seed=241114;
 const n=256,data=new Uint8Array(n*n*2);
 function brush(x,y,u,v,w,value){
  let length=hypot(u-x,v-y),count=Math.ceil(length*1.65);
  for(let i=0;i<count;i++){
   let t=i/count,cx=mix(x,u,t),cy=mix(y,v,t),r=w*(1.-.68*t);
   for(let j=floor(cy-r);j<=cy+r+1;j++)for(let k=floor(cx-r);k<=cx+r+1;k++){
    if(j<0||j>=n||k<0||k>=n)continue;
    let a=cl(r+.57-hypot(k-cx,j-cy)),id=2*(j*n+k);
    data[id]=max(data[id],a*255);data[id+1]=max(data[id+1],a*value*255)
   }
  }
 }
 brush(128,0,128,253,4.3,.18);
 for(let s of sides)for(let i=0;i<22;i++){
  let t=i/22,y=2+t*238,span=rr(67,111)*pow(1-t,.62),x=128+s*span,b=y+rr(.34,.88)*span;
  let value=rr(.36,.83);
  brush(128,y,x,b,3.1,value*.54);
  for(let j=0;j<17;j++){
   let f=j/17,px=mix(128,x,f),py=mix(y,b,f),q=rr(9,38)*(1-t*.7)*(1.-f*.4);
   let tx=px+q*s*(j%2?.49:1.02),ty=py+q*(j%2?1.12:-.076);
   brush(px,py,tx,ty,2.8,value);
   for(let k=0;k<8;k++){
    let a=rnd(),bx=mix(px,tx,a),by=mix(py,ty,a);
    brush(bx,by,bx+s*rr(-1,9),by+rr(-3,10),rr(.78,1.9),value*rr(.73,1.25))
   }
  }
 }
 seed=old;
 const g=gl.TEXTURE_2D;tex(13);params(gl.LINEAR);gl.texImage2D(g,0,gl.RG8,n,n,0,gl.RG,gl.UNSIGNED_BYTE,data);
 gl.generateMipmap(g);gl.texParameteri(g,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
function spruce(x,z,h,detail){
 let p=[x,abs(x)<extent&&abs(z)<extent?landY(x,z):heightAt(x,z)-.78,z],a=rr(0,6.28),tilt=rr(-.065,.065),tip=at(p,h*tilt,h,.022*h);
 tube(at(p,0,-1.02),tip,h*.021,.007,[.09,.055,.03],14,detail?7:4,0);
 if(abs(x)<extent&&abs(z)<extent)block(x,z,h*.021,h*.021,p[1]+h*.75);
 const n=detail?17:11,branches=detail?7:5;
 const spread=rr(.172,.284),low=rr(.12,.31),pigment=mul([.028,.072,.048],rr(.48,1.08));
 for(let j=0;j<n;j++){
  let t=low+(.992-low)*j/n,b=lerp(p,tip,t),w=h*pow(1-t,.78)*spread;
  for(let i=0;i<branches;i++){
   let f=a+j*2.39+i*T/branches+rr(-.31,.31),v=[sin(f),0,cos(f)],s=cross(v,U),l=w*rr(.59,1.28);
   let c=mul(pigment,rr(.64,1.18)*(.62+t)),shadow=mul(c,.39);
   let end=add(add(b,v,l),U,rr(-.71,-.29)*l+.061*h*t*t);
   let hinge=at(b,0,rr(-.025,.014)*h);
   function frond(axis,w){
    const r=add(hinge,axis,w),k=add(hinge,axis,-w),m=add(end,axis,-w),e=add(end,axis,w);
    let u=[0,0,f],o=[1,0,f],v=[1,1,f],z=[0,1,f];
    vtx(r,u,shadow,16.012);vtx(k,o,shadow,16.012);vtx(m,v,c,16.19);
    vtx(r,u,shadow,16.012);vtx(m,v,c,16.19);vtx(e,z,c,16.19)
   }
   frond(add(s,U,rr(-.51,.51)),l*.49);
   frond(add(U,s,rr(-.53,.53)),l*.294)
  }
 }
}

function vegetation(){
 let leaf=vale?[.168,.234,.067]:high?[.38,.342,.145]:garden?[.177,.204,.082]:[.208,.077,.031];
 if(vale){
  for(let i=0;i<405;i++){
   let x=pick(sides)*rr(6,55),z=rr(-54,48);
   if(nearSite(x,z)||abs(x-pathX(z))<3.2||landY(x,z)<.4||abs(z+12)<2.7||abs(x)<10&&z<0)continue;
   spruce(x,z,rr(3,10.9),hypot(x,z-10)<25)
  }
 }
 let count=vale?12400:garden?920:high?450:330;
 if(forge||level===1)count=0;
 for(let i=0;i<count;i++){
  let x=vale?rr(-49,49):pick(sides)*rr(2.57,width),z=vale?rr(-49,49):rr(-18,18);
  if(vale&&i>9400){z=rr(-49,49);x=streamX(z)+pick(sides)*rr(2.54,8.1)}
  if(vale&&(landY(x,z)<-.045||abs(x-pathX(z))<.89+field(z*.47,x)*.31))continue;
  let patch=field(x*.51+5,z*.48);
  if((vale&&patch<.28)||(!vale&&(patch<.56||abs(x)<width*.61&&(!garden||patch<.73))))continue;
  let p=ground(x,z),k=rr(.3,1.27)*(.52+patch*.74),t=rnd()*T,s=mul(leaf,rr(.68,1.34));
  if(p[1]<-.03)continue;
  for(let j=0;j<(vale?5:7);j++){
   let v=[sin(t),0,cos(t)],q=add(p,v,rr(.03,.197)),h=rr(.16,.55)*k;
   q[1]=floorY(q[2],q[0])-.025;
   blade(q,v,rr(.011,.039)*k,h,rr(.049,.214)*k,s,rnd()<(garden?.095:vale?.039:.017));t+=2.39996
  }
 }
 upload(plants,gl.STATIC_DRAW)
}
function landscape(){
 let before=seed;landSeed=179+level*271+(vale?843:0);seed=landSeed*17;
 makeTerrain();vegetation();
 if(vale)quad([-48,0,-62],[48,0,-62],[48,0,62],[-48,0,62],[.028,.077,.082],13,U);
 upload(shore,gl.STATIC_DRAW);seed=before
}
// Weathered rock with shared vertex normals. Tessellate large outcrops more finely.
// The seed remains independent of the geometry resolution.
function outcrop(p,w,h,d,c){
 let cols=w>.68?19:8,rows=w>.68?10:5;
 let nodes=[],faces=[],s=p[0]*1.603,t=p[2]*1.17,angle=field(s,t)*T;
 const curve=n=>Math.sign(n)*pow(abs(n),.72);
 for(let j=0;j<=rows;j++){
  let b=PI*(j/rows-.5),eq=cos(b);
  for(let i=0;i<cols;i++){
   let a=T*i/cols,x=eq*cos(a),z=eq*sin(a),y=sin(b);
   let l=field(s+x*.83+y*.97,t+z*1.23),m=ridged(s+1.64*x-y*.71,t+z*1.97+y,3);
   let r=.773+.32*l+.195*m;
   let X=w*(curve(x)*r+.13*y),Y=h*(curve(y)*r+.112*x-.163*z),Z=d*curve(z)*r;
   let q=at(p,X*cos(angle)+Z*sin(angle),Y,Z*cos(angle)-X*sin(angle));
   nodes.push([q,[0,0,0],mul(c,(.8+.24*l+.32*m)*(.65+.35*ramp(-.04,.51,y)))])
  }
 }
 function link(a,b,c){
  let v=nodes[a][0],n=norm(cross(sub(nodes[b][0],v),sub(nodes[c][0],v)));
  if(dot(n,sub(v,p))<0)n=mul(n,-1);
  for(let i of [a,b,c])nodes[i][1]=add(nodes[i][1],n);
  faces.push([a,b,c,n])
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  let a=j?j*cols+i:0,b=j?j*cols+(i+1)%cols:0,e=(j+1)*cols,k=j+1<rows?e+i:e,f=j+1<rows?e+(i+1)%cols:e;
  if(j>0)link(a,k,b);if(j+1<rows)link(b,k,f)
 }
 for(let node of nodes)node[1]=norm(node[1]);
 for(let [a,b,c,n] of faces)for(let i of [a,b,c]){
  let [v,u,col]=nodes[i];vtx(v,lerp(u,n,.173),col,10)
 }
}

function buildVale(){
 width=51;sun=[2.79,2.22,1.49];sky=[.173,.236,.293];mist=[.097,.169,.242];haze=[.517,.318,.184];fire=[1,.232,.033];
 landscape();
 for(let i=0;i<530;i++){
  let x=rr(-50,50),z=rr(-51,51),d=abs(x-streamX(z)),k=rr(.05,.48);
  if(nearSite(x,z)||abs(x-pathX(z))<1.27||d<2.29)continue;
  if(d>9&&rnd()<.31)k=rr(.66,2.41);
  let p=ground(x,z);let h=k*rr(.56,1.09),wide=k*rr(.64,1.22);outcrop(p,k,h,wide,mul(rock,rr(.33,.96)));
  // Leave other seeded detail choices independent of the number of faces.
  for(let j=0;j<30;j++)rnd();
  if(h>.23)block(x,z,.89*max(k,wide),.89*max(k,wide),p[1]+h*1.07,true)
 }
 // Broken aqueduct crossing the head of the valley.
 for(let i=-3;i<=3;i++){
  let x=4.2+8.4*i,z=-16.4,y=landY(x,z),h=8.7-y;
  if(i!==2){pillar(x,z,max(2.5,h),.87,1);
   if(i<3&&i!==1)arch([x+4.2,8.7,z],X,4.2,0,.55,.77,marble,18);
   if(i===-1||i===1)pennant([x,8.8,z+.85],1.25,5,X)}
 }
 for(let i=0;i<46;i++){
  let x=rr(-32,-6.3),z=rr(-75,-57),y=heightAt(x,z);
  let p=[x,y-1,z],h=rr(3.5,9.8)+9*exp(-abs(x+18)*.235);
  tower(p,h,rr(.46,1.7))
 }
 for(let j=0;j<51;j++){let z=24-j*.79,x=pathX(z),y=landY(x,z);
  if(rnd()>.55)continue;
  for(let s of sides){let p=ground(x+s*rr(.06,.54),z);outcrop(at(p,0,-.018),rr(.25,.45),rr(.042,.094),rr(.19,.41),mul(stone,rr(.28,.81)))}
 }
 for(let z of [-10,-2,8,17]){
  let x=pathX(z);brazier(x-1.72,z,.83);if(z===8||z===-10)brazier(x+1.77,z,.83)
 }
 for(let s of sides){let x=pathX(6)+s*2.38;pillar(x,6,4.41,.58,1)}
 arch([pathX(6),5.42,6],X,2.38,0,.26,.38,marble,17);
 memSpot=ground(pathX(-9)+1.3,-9);exitSpot=ground(pathX(-19),-19);altarSpot=ground(0,3);
 for(let i=0;i<3;i++)slab(memSpot[0],memSpot[1]+.31*i+.29,-9,1.53-i*.31,1.53-i*.31,marble,0,.37);
 seal(add(memSpot,U,1.7),.67,glow);lights.push([...add(memSpot,U,1.9),6]);block(memSpot[0],-9,.54,.54,memSpot[1]+2);
 makeValeTrail();upload(world,gl.STATIC_DRAW);bake();resetWeather()
}
function tower(p,h,r){
 let q=add(p,U,h);tube(p,q,r,r*.77,ash,0,7);tube(q,add(q,U,3.25*r),r*.89,0,trim,2,7);
 for(let i=0;i<4;i++){let a=i*PI*.5,off=[cos(a),0,sin(a)];let b=add(q,off,.76*r);tube(b,add(b,U,1.54*r),.17*r,.004,ash,0,5);box(at(b,0,-1,.02),.098,.85,.1,glow,3)}
}


