
const vs=`#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0)in vec3 P;
layout(location=1)in vec3 N;
layout(location=2)in vec3 C;
layout(location=3)in float M;
out vec3 wp,wn,base,localP;
out float gateClip;
uniform mat4 pose;
flat out int mat;
uniform vec3 eye,R,A,F,light,side,top;
uniform float aspect,foc,mirror,pass,tm,unmake;
uniform vec3 walker;
void main(){
 wp=P;wn=N;base=C;mat=int(M+.5);localP=P;
 if(pose[3].w>.5){
  wp=(pose*vec4(P,1.)).xyz;
  mat3 t=mat3(pose);
  wn=normalize(t*(N/vec3(dot(t[0],t[0]),dot(t[1],t[1]),dot(t[2],t[2]))));
 }
 if(mat==12||mat==15||mat==16){
  float flex=fract(M),wind=.23+.35*sin(P.x*.54+P.z*.29+tm*1.74)+.23*cos(P.z*1.29+tm*.92);
  float ripple=sin(P.z*3.87-P.x*1.3+tm*4.37);
  vec2 away=P.xz-walker.xz;float press=(1.-smoothstep(.1,.91,length(away)))*(1.-smoothstep(.6,1.3,abs(walker.y-P.y)));
  wp.xz+=flex*(vec2(.53*wind+.082*ripple,.26*wind+.063*ripple)+press*away*2.22);
  wp.y-=flex*(.13*abs(wind)+.54*press);
 }
 gateClip=pose[0].w==0.?20.:(wp.z-pose[0].w)*pose[1].w;
 if(pose[2].w>0.)gateClip=32.+pose[2].w;
 if(mat>=32){gateClip=32.+unmake;mat-=32;}
 if(pass<0.){gl_Position=vec4(dot(wp,side)/25.,dot(wp,top)/29.,-dot(wp,light)/62.,1.);return;}
 vec3 d=wp-eye;
 d.y=mix(d.y,-wp.y-eye.y,mirror);
 float z=dot(d,F);
 float f=pass>.5?1.376:foc;gl_Position=vec4(dot(d,R)*f/aspect,dot(d,A)*f,z*1.0004-.065,z);
}`;
const full=`#version 300 es
precision highp float;precision highp sampler2D;
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0,1);}`;
const common=`#version 300 es
precision highp float;precision highp sampler2D;
precision highp sampler3D;
precision highp sampler2DShadow;
out vec4 result;
uniform sampler2D mineralMap,refl,firMask;
uniform sampler3D irr;
uniform sampler2DShadow depthMap;
uniform vec3 eye,R,A,F,light,side,top,key,sky,haze,mist,fire,tint;
uniform vec4 lamps[16],flash,blobs[10],wakes[4];
uniform float foc,aspect,tm,mirror,pass,gi,lvl,grade,wetness;uniform vec4 decay;
uniform vec2 size;
float sat(float a){return clamp(a,0.,1.);}
float rand(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float cloud(vec2 p){return textureLod(mineralMap,p,1.).a;}
float shade(vec3 pos,float blur){
 vec3 s=vec3(dot(pos,side)/50.,dot(pos,top)/58.,-dot(pos,light)/124.)+.5;
 if(max(abs(s.x-.5),abs(s.y-.5))>.498)return 1.;
 s.z-=.00042;
 vec2 r=vec2(.00041,.00021)*blur;
 return .25*(texture(depthMap,s+vec3(r,0))+texture(depthMap,s-vec3(r,0))+texture(depthMap,s+vec3(r.y,-r.x,0))+texture(depthMap,s+vec3(-r.y,r.x,0)));
}
vec3 air(vec3 rgb,vec3 view,float d,vec3 pos) {
 float k=sat(dot(view,light)),depth=max(d-1.,0.);
 float low=exp(-max(0.,pos.y)*.17);
 float s=(1.-exp(-depth*(.015+low*.013)))*(.12+.88*smoothstep(1.,36.,depth));
 vec3 fog=mix(mist,haze,sat(.54+view.y*.19-view.z*.51));
 float g=pow(k,7.);
 float lit=.41;
 if(d>42.)s=mix(s,.85,smoothstep(42.,119.,d));
 vec3 scatter=(.021+g*.47)*key*lit;
 return mix(rgb,(.17+lit*.42)*fog*(.28+.75*low)+scatter,s);
}
`;
const skyFS=skyShader(common);
const fs=common+`
in vec3 wp,wn,base,localP;
in float gateClip;
flat in int mat;
uniform sampler3D vapor;
uniform float cover,valeMode;
const float PI=3.14159265;
vec3 fresnel(float x,vec3 f0){return f0+(1.-f0)*pow(1.-x,5.);}
// Isotropic GGX, height-correlated Smith visibility and Schlick Fresnel.
vec3 brdf(vec3 n,vec3 view,vec3 l,vec3 dif,vec3 spec,float rough){
 float nl=sat(dot(n,l)),nv=max(.015,dot(n,view));if(nl<=0.)return vec3(0.);
 vec3 h=normalize(l+view);
 float nh=sat(dot(n,h)),hv=sat(dot(h,view));
 float alpha=max(.0075,rough*rough),a2=alpha*alpha;
 float b=nh*nh*(a2-1.)+1.,D=a2/max(.00000012,PI*b*b);
 float vis=.5/max(.0001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 vec3 f=fresnel(hv,spec);
 vec3 diffuse=(1.-f)*dif/PI;
 return (PI*diffuse+min(vec3(24.),D*vis*f))*nl;
}
vec4 stoneSample(vec3 p,vec3 weight){
 return texture(mineralMap,p.zy)*weight.x+texture(mineralMap,p.xz)*weight.y+texture(mineralMap,p.xy)*weight.z;
}
void main(){
 if(gateClip<0.||mirror>.5&&wp.y<.025)discard;
 float edgeGlow=0.;
 if(gateClip>32.){
  vec2 q=wp.xy+vec2(.68,.52)*wp.z;
  float speck=cloud(q*.57)*.39+cloud(q*1.3)*.32+cloud(q*4.3)*.29;
  float threshold=(gateClip-32.)*.82+.097;
  if(speck<threshold)discard;
  edgeGlow=(1.-smoothstep(0.,.037,speck-threshold))*smoothstep(.15,.43,threshold);
 }
 vec3 o=eye;o.y*=1.-2.*mirror;
 vec3 v=o-wp;float dst=length(v);v/=dst;
 // The Climb. The portal plane is opaque so a real depth test reveals
 // each part of the armour as it crosses the threshold. base = y, radius, time.
 if(mat==31){
  vec2 q=vec2(wp.x,wp.y-base.x)/base.y;
  float r=length(q),time=base.z;
  if(r>1.0)discard;
  float a=1.92*r*r-.38*time;
  vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
  float n=cloud(p*.45+time*.033);
  n=n*.52+.31*cloud(p*1.21+n*.25-time*.018)+.17*cloud(p*4.2+time*.08);
  float mistBand=smoothstep(.31,.78,n);
  float filaments=abs(sin(24.*r-2.4*time+14.*n));
  float rim=exp(-max(0.,1.-r)*6.);
  float corona=exp(-abs(.949-r+.089*(n-.5))*71.);
  vec3 night=mix(vec3(.002,.006,.018),vec3(.108,.256,.45),mistBand);
  night+=vec3(.17,.54,.89)*mistBand*mistBand*(.26+.74*filaments)*(.34+1.5*rim);
  night+=vec3(.37,.79,1.5)*exp(-2.8*r)*(1.3+n);
  vec2 cell=p*51.;
  float speck=rand(floor(cell));
  night+=vec3(2.8,2.05,1.12)*smoothstep(.976,1.,speck)*(1.-smoothstep(.022,.17,length(fract(cell)-.5)));
  vec3 glow=vec3(1.63,.79,.203)*rim*(.28+2.55*mistBand)+vec3(3.8,2.25,.72)*corona;
  result=vec4(air(night+glow,-v,dst,wp),1.);return;
 }
 if(mat==3){result=vec4(air(base,-v,dst,wp),1.);return;}
 if(mat==4||mat==5||mat==8){
  vec2 st=wn.xy;
  float t=tm+wn.z;
  vec2 s=vec2(st.x*.34,st.y*.3-t*.34);
  float f=cloud(s)+cloud(2.6*s)*.33;
  float r=abs(st.x+.28*sin(t*4.+st.y*4.)*st.y+.56*st.y*(f-.5));
  float a=sat((1.-st.y)*1.6-r*1.7-(f-.45)*1.4);
  if(mat==5){float k=length(st);a=pow(max(0.,1.-k),3.);}
  if(mat==8){a=sat(1.-length(st));a=a*a*(.22+cloud(st*.37+t*.016));}
  result=vec4(base*a*(mat==4?.36+a*a*1.9:1.)*exp(-dst*.028),a);return;
 }
 vec3 nn=normalize(wn);
 float needles=1.;
 if(mat==16){
  vec2 twig=texture(firMask,wn.xy).rg;
  if(twig.r<.276)discard;
  float q=wn.z+(wn.x-.5)*1.72;
  nn=normalize(vec3(sin(q),.68+twig.g,cos(q)));
  needles=.46+.98*twig.g;
 }
 if(dot(nn,v)<0.)nn=-nn;
 vec3 an=abs(nn);
 vec2 uv;vec3 u,w;
 if(an.y>=max(an.x,an.z)){u=vec3(1,0,0);w=vec3(0,0,1);}
 else if(an.x>an.z){u=vec3(0,0,1);w=vec3(0,1,0);}
 else {u=vec3(1,0,0);w=vec3(0,1,0);}
 uv=vec2(dot(wp,u),dot(wp,w));
 vec4 a=texture(mineralMap,uv*.36),b=texture(mineralMap,uv*1.88+vec2(.1,.45)),e=texture(mineralMap,uv*.067);
 bool terrain=mat==10||mat==11;
 bool leaf=mat==12||mat==15||mat==16;bool water=mat==13;
 if(terrain){
  vec3 weights=pow(an,vec3(4.));weights/=max(.00001,dot(weights,vec3(1.)));
  a=stoneSample(wp*.25,weights);e=stoneSample(wp*.031,weights);
  if(dst<23.)b=stoneSample(wp*1.96,weights);
 }
 bool forged=mat>=17&&mat<=22;
 if(forged){
  vec3 rest=localP*vec3(3.2,3.2,2.2);
  vec2 st=rest.xy+rest.z*vec2(.61,.34);
  a=texture(mineralMap,st);
  b=texture(mineralMap,st*5.5);
  e=texture(mineralMap,vec2(st.x*.87,st.y*8.31));
 }
 float grain=.15+a.b*.91+b.b*.51+e.a*.457;
 float pits=smoothstep(.50,.81,1.-a.b*.65-b.b*.35);
 float edgeDirt=smoothstep(.39,.66,.62*e.a+.38*a.a);
 float metal=0.,rough=.81;
 float pool=mat==1?smoothstep(.404,.561,e.a*.78+.21*a.a+.07*b.b)*wetness:0.;
 vec3 color=base*(.13+grain*grain*.47)*(.34+.99*e.a);
 vec2 grad=(a.rg-.5)*1.03+(b.rg-.5)*.59+(e.rg-.5)*.46;
 float occlusion=1.-.62*pits;
 if(forged){
  float scuff=smoothstep(.56,.83,a.a*.38+b.b*.36+e.b*.26);
  float cut=(1.-smoothstep(.12,.34,e.b))*.7;
  float stipple=(a.a-.5)*.34+(b.b-.5)*.36;
  float wear=smoothstep(.48,.8,a.a*.62+b.a*.38);
  metal=mat==19||mat==20||mat==22?.03:mat==18?.91:.84;
  rough=(mat==19?.67:mat==20?.45:mat==22?.38:mat==18?.248:mat==21?.23:.316)+stipple*.53+.12*cut;
  color=base*(.82+stipple+scuff*.37-cut*.32);
  if(mat==17||mat==18||mat==21)color=mix(color,color*vec3(.73,.49,.34),wear*.65);
  color+=vec3(.21,.19,.17)*metal*scuff;
  if(mat==19)color*=.47+.89*b.b;
  if(mat==20||mat==22)color*=.52+.8*a.a+.19*e.b;
  grad=(a.xy-.5)*.082+(b.xy-.5)*(mat==19?.65:.114)+(e.xy-.5)*.074;
  occlusion=.93-.12*cut;
 }else if(mat==24){
  color=base*(.97+.073*b.b);grad*=.021;rough=.59;metal=.008;occlusion=.99;
 }else if(mat==23){color=base*(.58+.69*a.a);rough=.16+.16*b.b;grad*=.12;metal=.11;}else if(mat==2){
  vec2 grainUV=vec2(uv.x*.55,uv.y*9.7);
  vec4 score=texture(mineralMap,grainUV);
  float scratch=smoothstep(.66,.855,score.b);
  float oxide=smoothstep(.49,.76,a.a*.47+b.b*.29+e.a*.24)*.86;
  color=mix(clamp(base*1.45*(.8+.37*a.b),vec3(.024),vec3(.904)),vec3(.193,.061,.021)*(.48+a.b),oxide);
  color+=scratch*.115;
  metal=mix(.965,.09,oxide);rough=mix(.242,.721,oxide)+.111*(.58-b.b)+scratch*.124;
  grad=grad*(.104+.27*oxide)+vec2(0.,score.r-.5)*.13;
 }else if(mat==6){
  vec2 fold=sin(uv*517.);float weave=fold.x*fold.y*(1.-smoothstep(.22,1.42,dst));
  grad=grad*.33+fold*.033;color*=.83+.087*weave;rough=.84+weave*.06;
 }else if(mat==14){
  vec4 bark=texture(mineralMap,uv*vec2(1.96,.222));grad+=bark.xy-.5;rough=.91;color*=bark.a+.47;
 }else if(leaf){
  grad*=.15;rough=.57+.21*b.a;color=base*needles*(.67+.48*a.a);occlusion=1.;
 }else if(water){
  vec4 wave=texture(mineralMap,wp.xz*vec2(.172,.326)+tm*vec2(.013,.028));
  vec4 detail=texture(mineralMap,wp.xz*vec2(.617,.814)+tm*vec2(-.021,.052));
  grad=.104*(wave.rg-.5)+.063*(detail.rg-.5)+.039*vec2(sin(4.*wp.z+tm*1.44),cos(7.*wp.x+tm*.668));
  rough=.103+.061*a.b;pool=1.;color=base;occlusion=1.;
  for(int i=0;i<4;i++){
   vec4 e=wakes[i];float age=tm-e.z;
   if(e.w==0.||age>1.67)break;
   vec2 delta=wp.xz-e.xy;float r=length(delta);
   float t=r-.07-age*1.73;
   float wake=exp(-t*t*25.-age*1.62)*e.w;
   grad+=delta/max(.038,r)*sin(t*33.)*.294*wake;
   color+=vec3(.079,.103,.11)*wake;
  }
 }else{
  float damp=mat==1?.86:terrain?.17+.51*(1.-smoothstep(.05,1.1,wp.y)):.25;
  rough=clamp(.843-damp*.476+.435*(.51-a.b)+.142*(.46-b.b),.205,.94);
  if(terrain){grad*=.75;color*=1.08;}
  rough=mix(rough,.105,pool);color*=1.-.6*pool;
  grad=mix(grad,grad*.124+vec2(a.a-.47,b.a-.5)*.055,pool);
 }
 vec3 perturb=u*grad.x+w*grad.y;perturb-=nn*dot(nn,perturb);
 vec3 n=normalize(nn+perturb);
 // Fold unresolved normal variance into roughness to control specular crawl.
 float variance=min(.046,.17*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));
 rough=clamp(sqrt(rough*rough+variance),.087,.976);
 vec3 diff=clamp(color,0.,1.)*(1.-metal),spec=mix(vec3(water?.0204:.043),color,metal);
 vec3 pos=wp+nn*.32;
 vec4 vol=texture(irr,(pos+vec3(22.,1.,22.))/vec3(44.,12.,44.));
 float inside=1.-smoothstep(.8,1.,max(abs(pos.x)/22.,abs(pos.z)/22.));
 float ao=mix(.21,1.,mix(1.,vol.a,inside))*occlusion;
 vec3 indirect=vol.rgb*vol.rgb*4.*gi*inside;
 vec3 rgb=diff*(sky*(.19+.51*ao)*(.65+.4*n.y)+indirect)+spec*(.31*sky+indirect*.13);
 float sh=shade(wp+nn*.029,1.42);
 if(cover>.0&&grade>.5){
  vec3 cloudP=wp+light*((24.-wp.y)/light.y);
  vec3 cc=cloudP*vec3(.012,.013,.012);cc.x-=tm*.0049;cc.z+=tm*.00193;cc.y+=.037*sin(cc.x*7.1+cc.z*3.7);
  float vaporShadow=textureLod(vapor,cc+vec3(.061,.182,.382),1.).r;
  sh*=1.-.49*smoothstep(.401,.64,vaporShadow+(cover-.5)*.4)*min(1.,cover*5.);
 }
 if(leaf)rgb+=base*needles*(.4+.61*sh)*key*(.135+.44*sat(dot(-n,light)));
 if(mat==15)rgb+=base*.47;
 if(mat==6)rgb+=sqrt(base)*.25*pow(1.-sat(dot(n,v)),3.);
 rgb+=sh*key*brdf(n,v,light,diff,spec,rough);
 vec3 ref=reflect(-v,n);
 float edge=pow(1.-sat(dot(n,v)),4.);
 vec3 env=mix(haze,sky,sat(ref.y*1.2))*(.3+.65*ao);
 env+=key*pow(sat(dot(ref,light)),max(4.,2./(rough*rough+.011)))*.33;
 rgb+=fresnel(sat(dot(n,v)),spec)*env*(1.-rough)*(.48+.93*metal);
 if(forged){
  // Wide cool skylight, warm reflected fire and a thin polished edge on metal.
  vec3 worldUp=vec3(0.,1.,0.);
  vec3 fillDir=normalize(-R*.75+A*.87-F*.35);
  vec3 kickDir=normalize(R*.94+A*.11+F*.63);
  vec3 rimLight=mix(vec3(1.,.37,.115),vec3(.75,.83,1.),step(3.5,lvl));
  float strength=pass>.5?1.:.7;
  float strip=pow(sat(dot(ref,fillDir)),mix(95.,6.,rough));
  float warm=pow(sat(dot(ref,kickDir)),mix(63.,5.,rough));
  vec3 f0=fresnel(sat(dot(n,v)),spec);
  vec3 sheen=vec3(.62,.76,1.)*(strip*1.97+.17*sat(n.y+.4)) + rimLight*(warm*2.3+.3*edge);
  float roughFres=1.-rough*.73;
  rgb+=strength*(f0*sheen*roughFres+vec3(.32,.42,.57)*diff*(.28+.69*sat(dot(n,fillDir)))+rimLight*edge*.158);
  rgb+=vec3(.57,.72,.94)*brdf(n,v,fillDir,diff,spec,rough)*strength*.38;
  if(mat==19)rgb+=vec3(.047,.035,.023)*edge;
 }
 for(int i=0;i<16;i++){
  vec4 q=lamps[i];if(q.w<=0.)break;
  vec3 L=q.xyz-wp;float d=dot(L,L);
  if(d<132.){float power=pow(sat(1.-d/132.),2.)*q.w/(.31+d);
   rgb+=fire*power*brdf(n,v,L*inversesqrt(d+.0001),diff,spec,rough);}
 }
 vec3 L=flash.xyz-wp;float d=dot(L,L);
 rgb+=flash.w*tint/(.22+d)*brdf(n,v,normalize(L),diff,spec,rough);
 if(mat==24){
  vec3 bounce=normalize(.32*A-.77*R-.48*F);
  float form=.78+.28*dot(n,bounce);
  rgb=rgb*form/(1.+.205*max(0.,rgb.r-.66))+.055*diff*vec3(.71,.85,1.);
 }
 if(mat==1||water||mat==11){
 float shadow=1.;
 for(int i=0;i<10;i++){vec4 p=blobs[i];if(p.w<=0.)break;vec2 del=wp.xz-p.xz;shadow*=1.-.84*exp(-dot(del,del)*p.w);}
 rgb*=shadow;
 if(mirror<.5&&grade>.1&&mat!=11){
  vec2 screen=gl_FragCoord.xy/size;
  vec2 du=grad*vec2(.092,.22)*min(1.,dst*.21);
  vec2 coord=clamp(screen+du,vec2(.002),vec2(.998));
  vec3 reflection=textureLod(refl,coord,rough*4.).rgb;
  float fres=water?.27+.69*pow(1.-sat(dot(n,v)),3.):.085+.82*pow(1.-sat(dot(n,v)),3.);
  rgb=mix(rgb,reflection,fres*(.085+.73*pool)*shadow);
 }}
 if(mat==9){float f=cloud(uv*.16+tm*.009)+.35*cloud(uv*.5-tm*.018);rgb+=base*pow(sat(1.48-f*1.24),3.);}
 if(mat==7)rgb+=fire*1.2*pow(1.-sat(dot(v,n)),2.);
 if(gateClip<.075)rgb+=vec3(11.,2.1,.18)*pow(1.-gateClip/.075,3.);
 if(decay.w>0. && pass<.5){
   vec2 stone=wp.xz+vec2(.62,.73)*wp.y;
   float veins=cloud(stone*.066)+.42*cloud(stone*.213)+.16*cloud(stone*.78);
   float edge=decay.w-length(wp-decay.xyz)+4.*(veins-.7);
   float scorch=smoothstep(-.7,1.5,edge);
   float fissure=abs(veins-.738);
   float lava=1.-smoothstep(.002,.017,fissure);
   vec3 fireColor=vec3(3.68,.35,.026)*(1.1+.37*sin(tm*4.+wp.x*3.));
   rgb=mix(rgb,rgb*vec3(.26,.104,.081)+vec3(.057,.013,.006)*veins+fireColor*(lava+.047*exp(-fissure*12.)),scorch);
   rgb+=vec3(4.,.81,.137)*exp(-abs(edge)*3.);
 }
 result=vec4(air(rgb+vec3(3.7,1.21,.22)*edgeGlow,-v,dst,wp),1.);
}`;
const bloomFS=`#version 300 es
precision highp float;precision highp sampler2D;
out vec4 result;in vec2 uv;
uniform sampler2D src;uniform vec2 axis;
uniform float start;
void main(){vec3 b=vec3(0);for(int i=-5;i<=5;i++){float k=float(i);vec3 c=texture(src,uv+axis*k).rgb;
 if(start>0.)c=max(vec3(0.),min(c,vec3(15.))-vec3(.90));
 b+=c*exp(-k*k*.085);}
 result=vec4(b*.168,1);}`;
const endFS=`#version 300 es
precision highp float;precision highp sampler2D;
in vec2 uv;out vec4 result;
uniform sampler2D picture,glowMap,zmap,rayMap;
uniform float shafts;
uniform float aoOn;uniform vec2 stepUV;
float depth(vec2 p){return .0325/(1.0002-texture(zmap,p).r);}
float contact(vec2 uv){
 uv=(floor(uv/stepUV)+.5)*stepUV;
 float d=depth(uv);
 if(d>22.||d<.04||aoOn<.5)return 1.;
 float s=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
 vec2 v=vec2(cos(s),sin(s));
 float occ=0.;float maxr=min(.19,.43/d);
 for(int i=0;i<8;i++){
  float rad=.1+.121*float(i);
  vec2 o=v*vec2(stepUV.x/stepUV.y,1.)*maxr*rad*rad;
  o=round(o/stepUV)*stepUV;
  float m=d-depth(uv+o),n=d-depth(uv-o);
  float limit=rad*rad*.69+.017+d*.001;
  occ+=clamp((m+n)/limit,0.,1.)*max(0.,1.-abs(m-n)*.92)*step(max(abs(m),abs(n)),1.);
  v=mat2(-.7374,.6755,-.6755,-.7374)*v;}
 return mix(max(.31,1.-occ*.126),1.,smoothstep(7.,21.,d));
}
uniform float tm,gain,hurt,fade,night,erase,dream,focusAt,softness;uniform vec3 gradeTint;

vec3 film(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 p=uv-.5;float r=dot(p,p);
 vec2 q=uv;
 vec3 col=texture(picture,q).rgb;
 vec3 lo=texture(picture,q+stepUV.xy).rgb+texture(picture,q-stepUV.xy).rgb+texture(picture,q+stepUV*vec2(-1,1)).rgb+texture(picture,q+stepUV*vec2(1,-1)).rgb;
 col+=clamp(col-lo*.25,vec3(-.10),vec3(.12))*.23;
 col*=contact(q);
 if(softness>.0&&focusAt>.1){
  float z=depth(q);
  float defocus=softness*smoothstep(.14,1.24,abs(z-focusAt)/max(.18,focusAt));
  if(defocus>.04){
   vec3 sum=col;float norm=1.;
   for(int i=0;i<14;i++){
    float a=float(i)*2.39996;
    vec2 uv1=q+vec2(sin(a),cos(a))*stepUV*sqrt(float(i)+1.)*defocus*2.11;
    float keep=smoothstep(.02,.22,abs(depth(uv1)-focusAt)/focusAt);
    sum+=texture(picture,uv1).rgb*keep;norm+=keep;
   }
   col=mix(col,sum/norm,min(1.,defocus*1.52));
  }
 }
 if(night>0.){
  float blur=smoothstep(2.6,8.,depth(q))*night;
  if(blur>.05){vec3 soft=col;for(int i=0;i<10;i++){float a=float(i)*2.39996;vec2 tap=vec2(sin(a),cos(a))*sqrt(float(i)+1.)*1.74*stepUV; soft+=texture(picture,q+tap).rgb;}col=mix(col,soft/11.,blur);}
 }
 if(shafts>.0){
  vec4 rays=texture(rayMap,q);vec3 radiance=rays.rgb;
  float front=smoothstep(.28,1.52,depth(q));
  col+=shafts*front*radiance;
 }
 col+=texture(glowMap,q).rgb*.308;

 col=max(col*gradeTint*gain,vec3(0.));
 col=mix(vec3(dot(col,vec3(.226,.693,.081))),col,.91);
 col=pow(film(max(vec3(0.),col)),vec3(.4545));
 col=col*vec3(1.01,.989,.97)+vec3(.002,.012,.023)*(1.-col);
 col*=max(.2,1.-r*(.88+night*.6));
 col+=vec3(.78,.025,.002)*hurt*(r*2.4+.052);
 float n=fract(52.982*fract(dot(gl_FragCoord.xy+tm*37.,vec2(.06711056,.00583715))));
 if(erase>0.){
  vec2 st=(uv-.5)*vec2(stepUV.y/stepUV.x,1.);
  float rad=length(st);
  vec2 grid=floor(st*88.);
  float seed=fract(sin(dot(grid,vec2(12.9898,34.728)))*4218.);
  float rough=sin(27.*st.x+cos(33.*st.y))+sin(23.*st.y+cos(42.*st.x))+.38*sin(121.*st.y+31.*st.x);float dist=rad+.037*rough+.024*sin(22.*st.x+tm)+.054*sin(9.*st.y+.51*tm)+.008*seed;
  float burn=dist-(1.-erase)*max(1.22,.61*stepUV.y/stepUV.x)+.084*erase;
  float star=smoothstep(.89,1.,seed)*pow(max(0.,1.-length(fract(st*88.)-.5)*2.),4.);
  col=mix(col,vec3(star)*vec3(.97,.89,.8)*smoothstep(erase,erase+.1,seed*.88),smoothstep(-.04,.03,burn));
  col+=vec3(1.,.43,.12)*exp(-abs(burn)*99.)*.33;
 }
 col=mix(col,vec3(1.,.893,.704),smoothstep(.0,.95,dream*(1.17-r*.42)));
 result=vec4((col+(n-.5)*.016)*(1.-fade),1);
}`;
function program(v,f){
 let p=gl.createProgram();for(let [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))fault(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))fault(gl.getProgramInfoLog(p));let loc={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){let n=gl.getActiveUniform(p,i).name.replace('[0]','');loc[n]=gl.getUniformLocation(p,n)}
 let apply=(obj,ints={})=>{gl.useProgram(p);for(let k in obj){let u=loc[k];if(!u)continue;let v=obj[k];if(typeof v=='number')gl.uniform1f(u,v);else gl['uniform'+(v.length>3?4:v.length)+'fv'](u,v)}for(let k in ints)if(loc[k])gl.uniform1i(loc[k],ints[k])}
 apply.pose=value=>gl.uniformMatrix4fv(loc.pose,false,value);return apply
}
const volume=program(full,cloudShader(common)),beams=program(full,shaftShader(common));
const land=program(vs,fs),clouds=program(full,skyFS),blur=program(full,bloomFS),post=program(full,endFS),shadow=program(vs,'#version 300 es\nprecision highp float;precision highp sampler2D;in float gateClip;in vec3 wn;flat in int mat;uniform sampler2D firMask;void main(){if(gateClip<0.||gateClip>32.55)discard;if(mat==16&&texture(firMask,wn.xy).r<.322)discard;}');
function target(unit,w,h,depth=false,shadow=false){
 let fb=gl.createFramebuffer(),t=tex(unit),g=gl.TEXTURE_2D;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 params(shadow||!hdr||filter?gl.LINEAR:gl.NEAREST);
 if(shadow){gl.texImage2D(g,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.texParameteri(g,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,g,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
 else{gl.texImage2D(g,0,hdr?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,g,t,0)}
 let rb,depthTex;if(depth&&unit===4){depthTex=tex(7);params(gl.NEAREST);gl.texImage2D(g,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,g,depthTex,0)}else if(depth){rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb)}
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE)fault('Framebuffer unavailable. Try a desktop browser with hardware acceleration.');
 return {w,h,t,use(){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h)},free(){gl.deleteFramebuffer(fb);gl.deleteTexture(t);if(rb)gl.deleteRenderbuffer(rb);if(depthTex)gl.deleteTexture(depthTex)}}
}
let targets=[],W,H,windowW,windowH,scale=1;
function sizeUp(){
 let g=quality=opts.quality;windowW=innerWidth;windowH=innerHeight;
 let r=min(devicePixelRatio, [900,1440,2160,3200][g]/max(innerWidth,innerHeight))*scale;
 W=cv.width=max(4,floor(innerWidth*r/4)*4);H=cv.height=max(4,floor(innerHeight*r/4)*4);
 for(let a of targets)a.free();
 let S=[1024,2048,2048,4096][g];
 targets=[target(2,S,S,false,true),target(3,W/2,H/2,true),target(4,W,H,true),target(5,W/4,H/4),target(6,W/4,H/4),
 target(9,Math.ceil(W/(g>1?2:3)),Math.ceil(H/(g>1?2:3))),
 target(10,Math.ceil(W/(g>2?2:3)),Math.ceil(H/(g>2?2:3)))];
}
function keyDir(){return vale?norm([-.46,.63,-.81]):norm([-.39,.89,-.47])}
let cam,fade=0,hurt=0,flash=[0,0,0,0],tint=[1,.28,.05],blobs=[];
function paint(){
 if(windowW!=innerWidth||windowH!=innerHeight||quality!=opts.quality)sizeUp();
 const gate=screenGate();
 let [dep,ref,img,a,b,cloudFbo,rayTarget]=targets,[R,A,F]=cam.b,light=keyDir(),side=norm(cross(U,light)),top=cross(light,side),lp=new Float32Array(64),shadows=new Float32Array(40);
 lights.slice(0,16).forEach(([x,y,z,p],j)=>lp.set([x,y,z,p*(1+.071*sin(clock*14+j*6)+.044*sin(clock*23.4+j*4))],j*4));
 blobs.slice(0,10).forEach((x,i)=>shadows.set(x,i*4));
 let ruin=mode==='ending'&&!inGarden;let uni={unmake:inGarden?max(1-eased((memoryClock()-4.1)/1.18),eased((memoryClock()-13.91)/2.44)):0,decay:ruin?[...godFall,max(0,(ending-.87)*7.76)]:[0,0,0,0],eye:cam.eye,walker:player.p,cover:opts.clouds*.01,valeMode:+vale,R,A,F,light,side,top,key:sun,sky,haze,mist,fire,tint,foc:1/Math.tan(cam.fov*PI/360),aspect:gate.aspect,tm:clock,mirror:0,pass:-1,gi:opts.gi*.01,lvl:level,grade:quality,wetness:level==1?.48:.96,lamps:lp,flash,wakes,blobs:shadows,size:[W,H]};
 let sam={mineralMap:0,irr:1,depthMap:2,refl:3,vapor:8,skyBuffer:9,firMask:13};
 function screen(){gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}
 dep.use();gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.4,2);shadow(uni,{firMask:13});draw(world);draw(actors);renderParts(shadow,bodyParts);draw(plants);if(vale)draw(mountains);gl.disable(gl.POLYGON_OFFSET_FILL);
 for(let i=quality?1:0;i>=0;i--){
 uni.mirror=i;uni.pass=0;gl.disable(gl.DEPTH_TEST);
 cloudFbo.use();volume(uni,{vapor:8,mineralMap:0});screen();
 (i?ref:img).use();
 gl.clear(gl.DEPTH_BUFFER_BIT);clouds(uni,sam);screen();
 gl.enable(gl.DEPTH_TEST);land(uni,{...sam,refl:i?0:3});draw(world);draw(actors);renderParts(land,bodyParts);draw(mountains);draw(plants);if(!i)draw(shore);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);draw(sparks);gl.depthMask(true);gl.disable(gl.BLEND);
 if(i){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,ref.t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST_MIPMAP_NEAREST)}
 else if(hands.count||viewParts.length){gl.depthRange(0,.008);uni.pass=1;land(uni,sam);draw(hands);renderParts(land,viewParts);gl.depthRange(0,1)}
 }
 gl.disable(gl.DEPTH_TEST);
 if(opts.rays>0){
  rayTarget.use();beams(uni,{...sam,zmap:7});screen()
 }

 for(let i=0;i<4;i++){(i%2?b:a).use();let s=i<2?3:8;blur({axis:i%2?[0,s/H]:[s/W,0],start:i?0:1},{src:i?(i%2?5:6):4});screen()}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.viewport(gate.x,gate.y,gate.w,gate.h);
 post({gradeTint:shotColor,softness,focusAt,shafts:opts.rays*.01,tm:clock,gain:filmLight*opts.exposure*.01*(vale?.72:level>=5?.75:.86),hurt,fade,night:inGarden?eased((memoryClock()-4.33)/2.8)*(1-eased((memoryClock()-10.33)/2.18)):0,dream:mode==='ending'?max(1-eased(abs(ending-10.8)/1.06),.52*(1-eased(abs(ending-shockAt)/.26))):0,erase:inGarden?eased((memoryClock()-13.8)/7.25):0,aoOn:quality,stepUV:[1/W,1/H]},{picture:4,glowMap:6,zmap:7,rayMap:10});screen()
}

