
// A seamless, precomputed density field. Channels hold multiple scales of correlated
// value noise and a finer erosion pattern. All cloud transport is live.
function cloudVolume(){
 const size=64,voxels=size**3,grid=new Float32Array(voxels),samples=new Uint8Array(voxels*2);
 let state=24143;
 for(let j=0;j<voxels;j++){state=(Math.imul(state,1664525)+1013904223)>>>0;grid[j]=state/4294967296}
 function noise(x,y,z,n){
  let u=x|0,v=y|0,w=z|0,a=smooth(x-u),b=smooth(y-v),c=smooth(z-w);
  let l=n-1,index=(w&l)*4096+(v&l)*64+(u&l),next=((u+1)&l)-(u&l),dy=(((v+1)&l)-(v&l))*64,dz=(((w+1)&l)-(w&l))*4096;
  let j=index+dz;
  return mix(mix(mix(grid[index],grid[index+next],a),mix(grid[index+dy],grid[index+dy+next],a),b),
  mix(mix(grid[j],grid[j+next],a),mix(grid[j+dy],grid[j+dy+next],a),b),c)
 }
 for(let i=0;i<voxels;i++){
  let x=(i&63)/64,y=(i>>6&63)/64,z=(i>>12)/64;
  let a=noise(x*4,y*4,z*4,4),b=noise(x*8+12,y*8,z*8,8),c=noise(x*16+5,y*16+3,z*16,16),d=noise(x*32,y*32,z*32+3,32);
  samples[i*2]=255*cl(.55*a+.259*b+.133*c+.058*d);
  samples[i*2+1]=255*(.48*c+.32*d+.2*grid[i])
 }
 const g=gl.TEXTURE_3D;tex(8,g);params(gl.LINEAR,g,gl.REPEAT);gl.texImage3D(g,0,gl.RG8,size,size,size,0,gl.RG,gl.UNSIGNED_BYTE,samples);
 gl.generateMipmap(g);gl.texParameteri(g,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
const weatherShared=`
uniform sampler3D vapor;
uniform float cover,valeMode;
vec3 starDir(){return normalize(mix(vec3(.032,.274,-1.),vec3(.143,.319,-1.),valeMode));}
vec3 weatherCoord(vec3 p){
 vec3 q=p*vec3(.012,.013,.012);
 q.x-=tm*.0049;q.z+=tm*.00193;q.y+=.037*sin(q.x*7.1+q.z*3.7);
 return q+vec3(.061,.182,.382);
}
float density(vec3 p){
 float h=(p.y-18.)/26.;
 vec3 q=weatherCoord(p);vec2 base=textureLod(vapor,q,0.).rg;
 float profile=smoothstep(.0,.207,h)*(1.-smoothstep(.49,1.,h));
 float d=base.r+(cover-.56)*.593-.483-(1.-profile)*.229;
 if(d<-.098)return 0.;
 vec2 detail=textureLod(vapor,q*3.8+vec3(tm*.004,.35,.08),0.).rg;
 float nibble=.236*(detail.r-.47)+.135*(base.g-.47)+.117*(detail.g-.5);
 float billow=(.48-abs(detail.r-.51)*2.)*.106;
 return profile*smoothstep(-.014,.119,d+nibble+billow);
}
`;
const cloudShader=common=>common+weatherShared+`
in vec2 uv;
void main(){
 vec2 xy=(uv*2.-1.)*vec2(aspect,1.)/foc;
 vec3 d=normalize(F+R*xy.x+A*xy.y);d.y*=1.-2.*mirror;
 vec3 start=eye; start.y*=1.-2.*mirror;
 if(d.y<.066||cover<=.001){result=vec4(0,0,0,1);return;}
 float low=(18.-start.y)/d.y,hi=min(220.,(44.-start.y)/d.y);
 if(hi<=low){result=vec4(0,0,0,1);return;}
 int count=grade<.5?9:grade<1.5?15:grade<2.5?22:32;
 if(mirror>.5)count=max(8,count/2);
 float stepLen=(hi-low)/float(count);
 float phase=.38+.24*rand(gl_FragCoord.xy);
 vec3 sunbeam=starDir(),illum=normalize(sunbeam+vec3(-.06,.37,0));
 float align=sat(dot(sunbeam,d)),halo=pow(align,8.);
 vec3 rim=mix(vec3(1.,.355,.108),vec3(1.,.811,.538),max(step(4.5,lvl),valeMode));
 vec3 lightWind=mix(max(mist,vec3(.035)),sky,.33);
 vec3 col=vec3(0.);float tr=1.;
 for(int j=0;j<32;j++){
  if(j>=count||tr<.008)break;
  vec3 p=start+d*(low+stepLen*(float(j)+phase));
  float rho=density(p);if(rho<.004)continue;
  float sunPath=density(p+illum*3.6)*1.25+density(p+illum*10.)*1.52;
  if(grade>1.5&&mirror<.5)sunPath+=density(p+illum*17.)*1.04;
  float lightPass=exp(-1.77*sunPath);
  float optical=exp(-stepLen*.248*rho);
  float powder=(1.-exp(-2.96*rho));
  float silver=.52*pow(align,52.)+halo*.863;
  vec3 radiance=lightWind*(.093+.49*smoothstep(17.,40.,p.y))+
    rim*(.637+silver*1.987)*lightPass*(.6+powder*.67)+haze*(.022+.029*halo);
  col+=tr*(1.-optical)*radiance;tr*=optical;
 }
 float amount=smoothstep(.095,.221,d.y)*(1.-.93*smoothstep(.97,.997,align));
 result=vec4(col*amount,mix(1.,tr,amount));
}`;
// Resolve the solar disc at full resolution after the lower-resolution integral.
const skyShader=common=>common+weatherShared+`
in vec2 uv;uniform sampler2D skyBuffer;
void main(){
 vec2 xy=(uv*2.-1.)*vec2(aspect,1.)/foc;
 vec3 v=normalize(F+R*xy.x+A*xy.y);v.y*=1.-2.*mirror;
 float h=max(v.y,0.),df=length(v-starDir());
 float daylight=max(step(4.5,lvl),valeMode);
 vec3 zenith=mix(mist*.45,vec3(.034,.119,.248),valeMode);
 vec3 bg=mix(haze*1.68,zenith,1.-exp(-h*3.96));
 bg+=sky*.11;
 vec3 rim=mix(vec3(1.,.22,.033),vec3(1.,.79,.462),daylight);
 float radius=mix(.133,.092,daylight);
 float ring=abs(df-radius);
 float outer=1.-smoothstep(radius-.001,radius+.001,df);
 float detail=cloud(v.xy*3.1+vec2(tm*.002,0.));
 vec3 col=bg+rim*(.53*exp(-df*4.16)+.14*exp(-df*1.91));
 col=mix(col,vec3(.004,.002,.001)+mist*.016,outer);
 col+=rim*(.047/(.0035+ring)*(.53+detail)*exp(-ring*(13.+outer*34.))+6.*exp(-ring*590.));
 if(daylight>.5)col+=outer*rim*6.65;
 col=mix(col,haze*1.26,1.-smoothstep(-.06,.071,v.y));
 vec4 sc=texture(skyBuffer,uv);
 col=col*sc.a+sc.rgb;
 result=vec4(col,1.);
}`;
// View-ray integration uses scene depth for the endpoint and the directional shadow
// map for visibility. A second, radial integral follows the visible eclipse.
const shaftShader=common=>common+weatherShared+`
uniform sampler2D zmap,skyBuffer;in vec2 uv;
float viewDepth(vec2 p){return .0325/max(.00016,1.0002-texture(zmap,p).r);}
void main(){
 vec2 xy=(uv*2.-1.)*vec2(aspect,1.)/foc;
 vec3 v=normalize(F+R*xy.x+A*xy.y);
 float z=viewDepth(uv);
 if(z<.22){result=vec4(0.,0.,0.,0.);return;}
 float jitter=rand(gl_FragCoord.xy);
 float dist=min(39.,z*length(vec3(xy,1.))),total=0.;
 int steps=grade<.5?6:grade<1.5?11:grade<2.5?16:24;
 float stride=dist/float(steps),trans=1.;
 for(int i=0;i<24;i++){
  if(i>=steps)break;
  float travel=(float(i)+jitter)*stride;
  vec3 p=eye+v*travel;
  vec3 map=vec3(dot(p,side)/50.,dot(p,top)/58.,-dot(p,light)/124.)+.5;
  float lit=texture(depthMap,map);
  lit*=1.-smoothstep(.45,.51,max(abs(map.x-.5),abs(map.y-.5)));
  vec3 cloudP=p+light*((24.-p.y)/max(.01,light.y));
  float veil=textureLod(vapor,weatherCoord(cloudP),1.).r;
  lit*=1.-.84*smoothstep(.375,.636,veil+.4*(cover-.5))*min(1.,cover*5.);
  float fog=textureLod(vapor,p*.028+tm*vec3(.004,-.002,.001),1.).g;
  float scatter=(.014+.021*fog)*exp(-max(0.,p.y)*.117);
  total+=trans*lit*scatter*stride;trans*=exp(-stride*scatter);
 }
 vec3 sunDir=starDir();float facing=dot(F,sunDir),solar=0.;
 if(facing>.12){
  vec2 origin=vec2(dot(sunDir,R)/aspect,dot(sunDir,A))*foc*.5/facing+.5;
  float reach=length(origin-uv);
  vec2 ray=origin-uv;
  int samples=grade<.5?10:grade<1.5?16:grade<2.5?26:38;
  for(int i=0;i<38;i++){
   if(i>=samples)break;
   float s=(float(i)+jitter)/float(samples);
   vec2 st=uv+ray*(s*.887);
   if(min(st.x,st.y)<0.||max(st.x,st.y)>1.)break;
   float open=step(145.,viewDepth(st))*texture(skyBuffer,st).a;
   solar+=open*(1.-.49*s);
  }
  solar/=float(samples);
  solar*=smoothstep(.018,.15,reach)*(1.-smoothstep(.27,.827,reach))*smoothstep(.6,10.,dist);
 }
 vec3 tone=mix(vec3(1.,.394,.124),vec3(1.,.724,.426),max(step(4.5,lvl),valeMode));
 vec3 rays=key*total*(.032+.269*pow(sat(dot(v,light)),8.))+
  tone*solar*(.029+.48*pow(sat(dot(v,sunDir)),5.));
 result=vec4(rays,sat(z/35.));
}`;
// Two elongated convolutions spread only very bright HDR pixels along the optical axis.

