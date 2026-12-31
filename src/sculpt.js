
// Rigid segments share static GPU meshes. All detail is modelled in local metres.
// Only attachment matrices and the small deforming meshes change during play.
const stock=new Map(),bodyParts=[],viewParts=[],noPose=new Float32Array(16);
let partBatch=bodyParts;
const steel=[.325,.313,.29],skin=[.244,.203,.185],hide=[.066,.041,.033],
 gunmetal=[.105,.12,.151],blued=[.045,.055,.077],inlay=[.541,.269,.087],
 silver=[.469,.488,.52],ox=[.088,.042,.023],ebony=[.021,.015,.014],vellum=[.515,.367,.205],
 hot=[4.8,.54,.042],lumen=[6.6,2.21,.275],frost=[1.65,4.9,8],I=[X,U,Z];
const local=(b,d)=>point(O,b,...d),compose=(a,b)=>b.map(d=>local(a,d));
function turn(y=0,p=0,r=0){
 const f=[sin(y)*cos(p),sin(p),cos(y)*cos(p)],x=[cos(y),0,-sin(y)],u=cross(f,x);
 return [add(mul(x,cos(r)),u,sin(r)),add(mul(u,cos(r)),x,-sin(r)),f]
}
function facing(t,up=U){
 let f=norm(t),x=norm(cross(abs(dot(up,f))>.985?X:up,f));return [x,cross(f,x),f]
}
function rising(t,front=Z){
 let y=norm(t),x=norm(cross(y,abs(dot(y,front))>.99?X:front));return [x,y,cross(x,y)]
}
function piece(id,p,b,k,build){
 let obj=stock.get(id);
 if(!obj){
  let previous=vertices,offset=used;used=0;vertices=new Float32Array(98304);
  try{
   build();obj=mesh();upload(obj,gl.STATIC_DRAW);
   if(!obj.count)throw Error('Empty mesh '+id);
   stock.set(id,obj)
  }finally{vertices=previous;used=offset}
 }
 let mat=new Float32Array(16);
 for(let i=0;i<3;i++){let axis=b[i],s=typeof k==='number'?k:k[i];for(let j=0;j<3;j++)mat[i*4+j]=axis[j]*s}
 mat.set(p,12);mat[15]=1;partBatch.push({obj,mat,id})
}
function renderParts(prog,list){if(!list.length)return;for(let a of list){prog.pose(a.mat);draw(a.obj)}prog.pose(noPose)}
// Continuous normals from the derivatives across and along each ring.
function skinMesh(rows,c,m,loop=true){
 let n=rows[0].length,L=rows.length-1;
 const cells=rows.map((row,j)=>row.map((p,i)=>{
  let edge=sub(row[loop?(i+1)%n:min(i+1,n-1)],row[loop?(i+n-1)%n:max(i-1,0)]);
  let tangent=sub(rows[min(j+1,L)][i],rows[max(0,j-1)][i]),v=norm(cross(edge,tangent));
  return [p,v,typeof c==='function'?c(j,i,p):c,m]
 }));
 for(let j=0;j<L;j++)for(let i=0;i<(loop?n:n-1);i++){
  let l=(i+1)%n,a=cells[j][i],b=cells[j][l],d=cells[j+1][i],e=cells[j+1][l];
  vtx(...a);vtx(...b);vtx(...e);vtx(...e);vtx(...d);vtx(...a)
 }
}
const spow=(x,k)=>Math.sign(x)*pow(abs(x),k);
function shell(sections,c,m=17,n=20,power=1,b=I,p=O){
 const rings=sections.map(([y,w,h,x=0,z=0])=>Array.from({length:n},(_,i)=>{
  let a=i*T/n;return point(p,b,x+w*spow(cos(a),power),y,z+h*spow(sin(a),power))
 }));
 skinMesh(rings,c,m)
}
function barrel(p,z,rings,c,m=17,n=24,squash=1,power=1){
 const b=rising(z,abs(norm(z)[1])<.982?U:Z);
 shell(rings.map(([h,r])=>[h,r,r*squash]),c,m,n,power,b,p)
}
function collar(a,d,r,w,c=inlay,m=18,n=24){
 const z=min(.0034,w*.22,r*.21);
 barrel(a,d,[[-w*.5,r*.89],[-w*.5,r-z],[z-w*.5,r],[w*.5-z,r],[w*.5,r-z],[w*.5,r*.89]],c,m,n)
}
function rivet(p,r=.004,c=inlay,m=18,b=I){ball(p,r,r,r,c,m,10,b)}
function line3(points,r,c,m=18,n=9,taper=1,steps=3){
 let path=[],w=[];
 for(let i=0;i<points.length-1;i++){
  let a=points[max(i-1,0)],b=points[i],d=points[i+1],e=points[min(i+2,points.length-1)];
  for(let j=0;j<steps;j++){
   let t=j/steps,u=t*t,v=u*t;
   path.push(add(add(lerp(b,d,3*u-2*v),sub(d,a),.5*(t-2*u+v)),sub(e,b),.5*(v-u)));
   w.push(Array.isArray(r)?mix(r[i],r[i+1],t):r*mix(1,taper,(i+t)/(points.length-1)))
  }
 }
 path.push(points[points.length-1]);w.push(Array.isArray(r)?r[r.length-1]:r*taper);
 let side=null;
 skinMesh(path.map((p,i)=>{
  let t=norm(sub(path[min(i+1,path.length-1)],path[max(i-1,0)]));
  side=side?norm(add(side,t,-dot(t,side))):frame(t)[0];
  let u=cross(t,side);
  return Array.from({length:n},(_,k)=>add(add(p,side,cos(k*T/n)*w[i]),u,sin(k*T/n)*w[i]))
 }),c,m)
}
function loop3(center,x,y,rx,ry,t,c,m=17,n=34,S=9){
 let rows=[];let z=norm(cross(x,y));
 for(let i=0;i<=n;i++){
  let a=i*T/n,q=add(add(center,x,rx*cos(a)),y,ry*sin(a)),r=norm(add(mul(x,cos(a)*ry),y,sin(a)*rx));
  rows.push(Array.from({length:S},(_,k)=>add(add(q,r,cos(k*T/S)*t),z,sin(k*T/S)*t)))
 }
 skinMesh(rows,c,m)
}
function jewel(p,b,r,c=hot){
 const [x,y,z]=b;
 loop3(p,x,y,r,r,.23*r,inlay,18,20);
 ball(add(p,z,.13*r),r*.72,r*.72,r*.44,c,3,12,b)
}
function knurl(p,b,r,l,n=14){
 const [x,y,z]=b;
 for(let j=0;j<n;j++){
  let a=T*j/n,q=add(add(p,x,r*cos(a)),y,r*sin(a));
  tube(q,add(q,z,l),.062*r,.062*r,gunmetal,17,6,1,1)
 }
}
function ellipsoid(p,w,h,d,c,m,b=I,n=16){ball(p,w,h,d,c,m,n,b)}
function wireArc(p,x,y,r,a,b,t,c,m=18){
 line3(Array.from({length:13},(_,j)=>add(add(p,x,cos(mix(a,b,j/12))*r),y,sin(mix(a,b,j/12))*r)),t,c,m,6,1,1)
}

