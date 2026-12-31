
"use strict";

function fault(s){overture.abort();$('loading').hidden=true;$('error').style.display='grid';$('error').textContent=s;throw Error(s)}

const hdr=!!gl.getExtension('EXT_color_buffer_float'),filter=!!gl.getExtension('OES_texture_float_linear'),aniso=gl.getExtension('EXT_texture_filter_anisotropic');
const {PI,abs,min,max,hypot,floor,sin,cos,pow,exp,sqrt,atan2}=Math,T=2*PI,U=[0,1,0],X=[1,0,0],Z=[0,0,1],O=[0,0,0],sides=[-1,1];
let seed=97;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[floor(a.length*rnd())],cl=(a,b=0,c=1)=>min(c,max(a,b)),mix=(a,b,v)=>a+(b-a)*v,smooth=t=>t*t*(3-2*t),add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t],mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t],sub=(a,b)=>add(a,b,-1),len=a=>hypot(...a),norm=a=>mul(a,1/(len(a)||1)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>add(a,sub(b,a),t),at=(a,x=0,y=0,z=0)=>[a[0]+x,a[1]+y,a[2]+z],dist=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]),flat=a=>[a[0],0,a[2]],dir=(t,p=0)=>[sin(t)*cos(p),sin(p),-cos(t)*cos(p)],axes=(t,p,r=0)=>{let f=dir(t,p),x=[cos(t),0,sin(t)],y=cross(x,f),h=add(mul(x,cos(r)),y,sin(r));return [h,cross(h,f),f]},basis=(a,b,c)=>[a,b,c],point=(a,b,x,y,z)=>add(add(add(a,b[0],x),b[1],y),b[2],z);
const opts={quality:2,fov:76,exposure:100,motion:60,sense:100,sound:60,gi:100,hud:1,clouds:59,rays:90,music:74,sfx:86};
try{Object.assign(opts,JSON.parse(localStorage.getItem('ash_opts_3')||'{}'))}catch{}
let level=0,clock=0,sceneTime=0,mode='menu',sun=[],mist=[],haze=[],sky=[],fire=[],lights=[],solid=[],burn=[],props=[],quality=-1,geo=[],vcount=0,rot=0;
const white=[1,1,1],rock=[.22,.205,.192],stone=[.34,.29,.25],ash=[.13,.118,.114],iron=[.13,.125,.12],gold=[.57,.30,.104],bone=[.57,.44,.31],coal=[.037,.027,.025],black=[.014,.012,.012],ruby=[.25,.018,.009],glow=[11,1.2,.075],amber=[16,5,.6],ice=[3,7,10];
// Vertex layout: position, normal, linear base colour and surface class.
let vertices=new Float32Array(6*1024*1024),used=0;
function vtx(p,n,c,m){
 if(used+10>vertices.length){let bigger=new Float32Array(vertices.length*2);bigger.set(vertices);vertices=bigger}
 let j=used;vertices[j]=p[0];vertices[j+1]=p[1];vertices[j+2]=p[2];vertices[j+3]=n[0];vertices[j+4]=n[1];vertices[j+5]=n[2];vertices[j+6]=c[0];vertices[j+7]=c[1];vertices[j+8]=c[2];vertices[j+9]=m;used=j+10
}
function tri(a,b,c,col,m=0,n=null){n=n||norm(cross(sub(b,a),sub(c,a)));vtx(a,n,col,m);vtx(b,n,col,m);vtx(c,n,col,m)}
function quad(a,b,c,d,col,m=0,n=null){n=n||norm(cross(sub(b,a),sub(d,a)));tri(a,b,c,col,m,n);tri(a,c,d,col,m,n)}
function box(p,w,h,d,c,m=0,b=[X,U,Z]){
 const a=[];for(let i=0;i<8;i++)a.push(point(p,b,i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2));
 for(let [i,j,k,l] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])quad(a[i],a[j],a[k],a[l],c,m)
}
function frame(n){const a=norm(cross(n,abs(n[1])<.92?U:Z));return [a,cross(n,a)]}
function tube(a,b,r,R,c,m=0,N=8,cap=1,sm=0){
 let z=norm(sub(b,a)),[x,y]=frame(z),i,u,v,p,q,s,t,n,o;
 for(i=0;i<=N;i++){let d=T*i/N;u=add(mul(x,cos(d)),y,sin(d));p=add(a,u,r);q=add(b,u,R);n=norm(add(u,z,(r-R)/(len(sub(b,a))||1)));
 if(i){if(sm){vtx(s,o,c,m);vtx(p,n,c,m);vtx(q,n,c,m);vtx(q,n,c,m);vtx(t,o,c,m);vtx(s,o,c,m)}else quad(s,p,q,t,c,m);
 if(cap){if(r)tri(a,p,s,c,m,mul(z,-1));if(R)tri(b,t,q,c,m,z)}}
 s=p;t=q;o=n}
}
function ball(p,w,h,d,c,m=0,N=9,b=[X,U,Z],rough=0){
 let rings=[],ns=[];
 for(let i=0;i<=Math.ceil(N*.61);i++){let f=PI*(i/Math.ceil(N*.61)-.5),row=[],nor=[];
 for(let j=0;j<N;j++){let a=j*T/N,x=cos(f)*cos(a),y=sin(f),z=cos(f)*sin(a),r=rough?rr(1-rough,1+rough):1;
 row.push(point(p,b,w*x*r,h*y*r,d*z*r));nor.push(norm(point(O,b,x/w,y/h,z/d)))}
 if(i)for(let j=0;j<N;j++){let k=(j+1)%N;if(rough)quad(rings[j],row[j],row[k],rings[k],c,m);else for(let t of [j,j+N,k+N,j,k+N,k])vtx(t>=N?row[t-N]:rings[t],t>=N?nor[t-N]:ns[t],c,m)}
 rings=row;ns=nor}
}
function rod(a,b,r,c,m=2,N=6){tube(a,b,r,r,c,m,N,0)}
function cable(points,r,c,m=2,N=5,end=r){for(let i=1;i<points.length;i++)tube(points[i-1],points[i],mix(r,end,(i-1)/(points.length-1)),mix(r,end,i/(points.length-1)),c,m,N,0)}
function hoop(p,x,y,a,b,r,c,m=2,N=16,S=5){let pts=[];for(let i=0;i<=N;i++){let t=T*i/N;pts.push(add(add(p,x,a*cos(t)),y,b*sin(t)))}cable(pts,r,c,m,S)}
function chain(a,b,r,c=iron,sag=0,detail=false){
 let v=norm(sub(b,a)),[x,y]=frame(v),n=Math.ceil((len(sub(b,a))+sag*.67)/(r*2.65));
 for(let i=0;i<n;i++){let t=(i+.5)/n,p=add(lerp(a,b,t),U,-4*sag*t*(1-t)),f=norm(add(sub(b,a),U,4*sag*(2*t-1))),ax=norm(cross(f,abs(f[1])>.9?Z:U)),w=add(mul(ax,cos(i*1.57+.45)),cross(f,ax),sin(i*1.57+.45));hoop(p,w,f,.89*r,1.63*r,.31*r,c,2,detail?12:7,detail?6:4)}
}
function mesh(){return {buffer:gl.createBuffer(),vao:gl.createVertexArray(),count:0}}
let world=mesh(),actors=mesh(),sparks=mesh(),hands=mesh();
function upload(obj,usage=gl.DYNAMIC_DRAW){gl.bindVertexArray(obj.vao);gl.bindBuffer(gl.ARRAY_BUFFER,obj.buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices.subarray(0,used),usage);for(let j=0;j<4;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j==3?1:3,gl.FLOAT,false,40,j*12)}obj.count=used/10;used=0}
function draw(obj){if(!obj.count)return;gl.bindVertexArray(obj.vao);gl.drawArrays(gl.TRIANGLES,0,obj.count)}
function tex(unit,kind=gl.TEXTURE_2D){gl.activeTexture(gl.TEXTURE0+unit);let t=gl.createTexture();gl.bindTexture(kind,t);return t}
function params(f,t=gl.TEXTURE_2D,wrap=gl.CLAMP_TO_EDGE){for(let i of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(t,i,f);for(let i of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(t,i,wrap)}
// Periodic multiscale scalar field. Store slope, mineral colour and macro value separately.
function mineral(){
 let n=1024,M=n*n,height=new Float32Array(M),b=new Uint8Array(M*4),field=new Float32Array(M),noise=new Float32Array(M);
 function layer(N,amount){let step=n/N;for(let i=0;i<N*N;i++)noise[i]=rnd()-.5;
 for(let y=0;y<n;y++){let v=y/step|0,t=smooth(y/step-v),l=v*N,h=((v+1)%N)*N;for(let x=0;x<n;x++){let u=x/step|0,k=(u+1)%N,s=smooth(x/step-u);field[y*n+x]+=amount*mix(mix(noise[l+u],noise[l+k],s),mix(noise[h+u],noise[h+k],s),t)}}}
 for(let i=0;i<9;i++){layer(4<<i,Math.pow(.646,i));if(i==3)for(let j=0;j<M;j++)b[j*4+3]=cl(.5+field[j]*.72)*255}
 for(let j=0;j<M;j++){let f=field[j],seam=exp(-abs(f+.135)*92),pit=rnd()**18;b[j*4+2]=255*cl(.53+f*.35-.29*seam-.24*pit+rr(-.09,.09));height[j]=f*2-.063*seam-.049*pit+rr(-.013,.013)}
 for(let j=0;j<M;j++){let dx=height[(j&~1023)|((j+1)&1023)]-height[(j&~1023)|((j-1)&1023)],dy=height[(j+n)%M]-height[(j+M-n)%M];b[j*4]=cl(.5-dx*1.55)*255;b[j*4+1]=cl(.5-dy*1.55)*255}
 tex(0);params(gl.LINEAR,gl.TEXTURE_2D,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)
}
const lightTex=tex(1,gl.TEXTURE_3D);
// 50 cm irradiance volume. Voxelize the occluding architecture, inject direct light
// into exposed surfaces, gather diffuse transport to the next hit along Fibonacci rays.
function bake(){
 const nx=88,ny=24,nz=88,sl=nx*ny,L=sl*nz,occ=new Uint8Array(L),energy=new Float32Array(L*3),out=new Uint8Array(4*L),bounce=new Float32Array(L*3);
 function fill(x,y,z,w,h,d,id){for(let k=cl(floor(z*2+44-d),0,nz);k<min(nz,z*2+44+d);k++)for(let j=cl(floor(y*2+2-h),0,ny);j<min(ny,y*2+2+h);j++)for(let i=cl(floor(x*2+44-w),0,nx);i<min(nx,x*2+44+w);i++)occ[k*sl+j*nx+i]=id}
 if(vale){
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
   let top=cl(Math.round(landY((x+.5)*.5-22,(z+.5)*.5-22)*2+2),1,ny-1);
   for(let y=0;y<top;y++)occ[z*sl+y*nx+x]=1
  }
 }else fill(0,-.5,0,43,.95,43,1);
 for(let [x,z,w,d,h] of solid)fill(x,h/2,z,w*2,h,d*2,2);
 let rays=[];for(let i=0;i<28;i++){let y=(i+.5)/14-1,r=sqrt(1-y*y),a=i*2.399963; rays.push([r*cos(a),y,r*sin(a)])}
 function cast(x,y,z,dx,dy,dz,n){for(let i=0;i<n;i++){x+=dx;y+=dy;z+=dz;if(x<0||x>=nx||y<0||y>=ny||z<0||z>=nz)return -1;let j=(x|0)+(y|0)*nx+(z|0)*sl;if(occ[j])return j}return -1}
 let sunV=keyDir(),al=level>=5?.58:.34;
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
 let i=z*sl+y*nx+x;if(!occ[i])continue;
 for(let [s,dx,dy,dz] of [[1,1,0,0],[-1,-1,0,0],[nx,0,1,0],[-nx,0,-1,0],[sl,0,0,1],[-sl,0,0,-1]]){
 if(occ[i+s])continue;let xx=x+.5+dx,yy=y+.5+dy,zz=z+.5+dz,nd=max(0,dx*sunV[0]+dy*sunV[1]+dz*sunV[2]),sunlit=nd>0&&cast(xx,yy,zz,...sunV,32)<0?nd:0,power=0;
 for(let j=0;j<lights.length;j++){let a=lights[j],u=a[0]*2+44-xx,v=a[1]*2+2-yy,w=a[2]*2+44-zz,q=u*u+v*v+w*w;if(q>400)continue;let r=sqrt(q)+.001,l=(u*dx+v*dy+w*dz+1)/r;
 if(l>0&&cast(xx,yy,zz,u/r,v/r,w/r,r-1)<0)power+=min(1,l)*a[3]*4/(q+4)}
 for(let c=0;c<3;c++)energy[3*i+c]+=al*(sun[c]*sunlit+power*fire[c]+sky[c]*.35);
 }}
 let hits=new Int32Array(L*rays.length);let weights=new Float32Array(rays.length);weights.fill(1/rays.length);
 for(let z=0;z<nz;z++)for(let y=2;y<ny;y++)for(let x=0;x<nx;x++){
 let i=z*sl+y*nx+x;if(occ[i])continue;let open=0;
 for(let k=0;k<rays.length;k++){let d=rays[k],j=cast(x+.5,y+.5,z+.5,d[0],d[1],d[2],22);hits[i*28+k]=j;if(j<0)open++;else for(let c=0;c<3;c++)bounce[3*i+c]+=energy[3*j+c]/28}
 out[4*i+3]=cl(open/14)*255}
 for(let i=sl;i<L-sl;i++)if(occ[i])for(let s of [1,-1,nx,-nx,sl,-sl])if(!occ[i+s])for(let k=0;k<3;k++)energy[3*i+k]+=al*bounce[3*(i+s)+k];
 for(let i=0;i<L;i++)if(!occ[i]){let a=0,b=0,c=0;for(let k=i*28;k<(i+1)*28;k++){let j=hits[k];if(j<0)continue;a+=energy[3*j];b+=energy[3*j+1];c+=energy[3*j+2]}
 out[i*4]=min(255,255*sqrt(a/112));out[i*4+1]=min(255,255*sqrt(b/112));out[i*4+2]=min(255,255*sqrt(c/112))}
 let t=gl.TEXTURE_3D;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(t,lightTex);params(gl.LINEAR,t);gl.texImage3D(t,0,gl.RGBA8,nx,ny,nz,0,gl.RGBA,gl.UNSIGNED_BYTE,out)
}


